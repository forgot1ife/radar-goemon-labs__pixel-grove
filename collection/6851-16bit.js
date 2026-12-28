window.pixelBatch("6851-16bit",[
function(){
const wooden_train_whistle_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function disc(cx, cy, r, fn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, r);
        const v = (j + 0.5 - cy) / Math.max(0.1, r);
        if (u * u + v * v <= 1) {
          const col = typeof fn === "function" ? fn(u, v) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function poly(pts, fn, grp = 1) {
    let minY = sz, maxY = 0, minX = sz, maxX = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          const col = typeof fn === "function" ? fn((x - minX) / w, (y - minY) / h, x, y) : fn;
          if (col) pset(x, y, col, grp);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + dx * t, y0 + dy * t, col, grp);
    }
  }
  function drawNote(x, y, col, hi, doubleNote) {
    // Crisp 16bit pixel musical note!
    pset(x, y, col, 8); pset(x + 1, y, hi, 8);
    pset(x, y + 1, col, 8); pset(x + 1, y + 1, col, 8);
    for (let k = 0; k < 5; k++) pset(x + 2, y - k, col, 8);
    if (doubleNote) {
      pset(x + 4, y - 1, col, 8); pset(x + 5, y - 1, hi, 8);
      pset(x + 4, y, col, 8); pset(x + 5, y, col, 8);
      for (let k = 0; k < 5; k++) pset(x + 6, y - 1 - k, col, 8);
      line(x + 2, y - 4, x + 6, y - 5, col, 8);
      line(x + 2, y - 3, x + 6, y - 4, hi, 8);
    } else {
      pset(x + 3, y - 4, col, 8);
      pset(x + 4, y - 3, col, 8);
      pset(x + 4, y - 2, hi, 8);
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#36201a");
  const STEAM_K = hex("#8fa3b5");
  const NOTE_K = hex("#4d1c22");
  const WOOD = [hex("#8f633e"), hex("#ba8c61"), hex("#deb485"), hex("#f2d5ae"), hex("#fff0d4")];
  const RED = [hex("#781726"), hex("#b52438"), hex("#e33b49"), hex("#ff7d7d")];
  const HOLE = [hex("#1f1210"), hex("#38221e")];
  const STEAM = [hex("#cfe0eb"), hex("#ebf4fa"), hex("#ffffff")];
  const NOTE_A = [hex("#e03843"), hex("#ff9e9e")];
  const NOTE_B = [hex("#d98d1c"), hex("#ffe47a")];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 40 + 40) % 40;
    const ph = t / 40 * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.45 ? -1 : 0; // playful tooting bob!

    // Isometric square-prism birch train whistle body
    // Runs from upper-left mouthpiece (near 16,32) to lower-right blocked cap (near 58,51)
    const ox = 0, oy = 3 + bob;
    const pTop = (s, w) => [17 + s * 36 + w * 11, 30 + s * 15 - w * 7 + oy];
    const pBot = (s, w) => [17 + s * 36 + w * 11, 41 + s * 15 - w * 7 + oy];

    // 1. Beveled wooden mouthpiece tip jutting up-left from the front corner
    poly([
      [11, 31 + oy], [22, 26 + oy], [28, 30 + oy], [17, 36 + oy]
    ], (u) => u < 0.45 ? WOOD[4] : WOOD[3], 1);
    poly([
      [11, 31 + oy], [17, 36 + oy], [17, 41 + oy], [11, 35 + oy]
    ], WOOD[1], 1);
    // Tiny dark oval air slot inside mouthpiece tip
    line(12.5, 32 + oy, 16.0, 34.5 + oy, HOLE[0], 1);

    // 2. Main top sunlit birch face (with 4 carved sound chamber slots & red stripe!)
    poly([pTop(0, 0), pTop(1, 0), pTop(1, 1), pTop(0, 1)], (u, v, x, y) => {
      const s = ((x - 17) * 36 + (y - 30 - oy) * 15) / (36 * 36 + 15 * 15);
      // Bold bright red painted band wrapping cleanly around the middle waist!
      if (s > 0.40 && s < 0.57) {
        if (s < 0.43 || s > 0.54) return RED[3];
        return RED[2];
      }
      // Subtle pale birch wood grain striations
      const grain = Math.sin((x * 0.25 - y * 0.6)) > 0.45;
      if (s < 0.08) return WOOD[4];
      return grain ? WOOD[4] : WOOD[3];
    }, 1);

    // 3. Long front-left wooden side face (darker warm shade + red stripe!)
    poly([pTop(0, 0), pTop(1, 0), pBot(1, 0), pBot(0, 0)], (u, v, x, y) => {
      const s = (x - 17) / 36;
      if (s > 0.40 && s < 0.57) {
        if (v < 0.14) return RED[2];
        if (v > 0.85) return RED[0];
        return RED[1];
      }
      const grain = Math.sin(y * 1.1 + x * 0.12) > 0.5;
      if (v < 0.12) return WOOD[3];
      return grain ? WOOD[2] : WOOD[1];
    }, 1);

    // 4. Right blocked end-cap square face with carved bevel & nail dots
    poly([pTop(1, 0), pTop(1, 1), pBot(1, 1), pBot(1, 0)], (u, v) => {
      if (u < 0.14 || v < 0.14) return WOOD[2];
      if (u > 0.84 || v > 0.84) return WOOD[0];
      return WOOD[1];
    }, 1);
    pset(59, 44 + oy, WOOD[0], 1);
    pset(55, 48 + oy, WOOD[0], 1);

    // 5. Four crisp carved rectangular windway sound holes (the 4 tones of a train whistle!)
    const holePairs = [
      [0.14, 0.20], [0.26, 0.32], [0.64, 0.70], [0.76, 0.82]
    ];
    for (const [s0, s1] of holePairs) {
      poly([
        pTop(s0, 0.22), pTop(s1, 0.22), pTop(s1, 0.78), pTop(s0, 0.78)
      ], (u, v) => v < 0.32 ? HOLE[1] : HOLE[0], 1);
      // Small bright wood bevel rim edge next to hole
      const hp = pTop(s0, 0.22);
      pset(hp[0] - 1, hp[1], WOOD[4], 1);
    }

    // Crisp dark edge line along front corner between top & side faces
    const c0 = pTop(0, 0), c1 = pTop(1, 0);
    line(c0[0], c0[1], c1[0], c1[1], WOOD[4], 1);
    line(c0[0], c0[1] + 1, c1[0], c1[1] + 1, WOOD[0], 1);

    // 6. Cute white train steam clouds puffing rhythmically upward-left ("po-ppo!")
    for (let k = 0; k < 2; k++) {
      const sp = (t / 40 + k * 0.5) % 1;
      const sx = 18 - sp * 4 + Math.sin(sp * Math.PI * 2 + k) * 2.5 + k * 5;
      const sy = 25 - sp * 14;
      const sr = sp < 0.3 ? 2.2 + sp * 7 : sp < 0.75 ? 4.3 + (sp - 0.3) * 1.4 : Math.max(1.2, 5.0 - (sp - 0.75) * 14);
      if (sr >= 1.2) {
        disc(sx, sy, sr, (u, v) => v < -0.1 ? STEAM[2] : v < 0.5 ? STEAM[1] : STEAM[0], 9);
        if (sr > 2.8) {
          disc(sx + sr * 0.55, sy + 0.8, sr * 0.62, (u, v) => v < 0.1 ? STEAM[2] : STEAM[1], 9);
          disc(sx - sr * 0.45, sy + 1.1, sr * 0.55, STEAM[1], 9);
        }
      }
    }

    // 7. Two bouncy colorful musical notes popping joyfully from the whistle holes!
    const np1 = (t / 40) % 1;
    const n1x = 34 + np1 * 6 + Math.sin(np1 * Math.PI * 2) * 2;
    const n1y = 26 - np1 * 14;
    if (np1 < 0.9) drawNote(n1x, n1y, NOTE_A[0], NOTE_A[1], false);

    const np2 = (t / 40 + 0.45) % 1;
    const n2x = 46 + np2 * 5 - Math.cos(np2 * Math.PI * 2) * 2;
    const n2y = 30 - np2 * 16;
    if (np2 < 0.88) drawNote(n2x, n2y, NOTE_B[0], NOTE_B[1], true);

    outline((_x, _y, _nc, ng) => {
      if (ng === 9) return STEAM_K;
      if (ng === 8) return NOTE_K;
      return K;
    });

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_train_whistle_16bit;
},
function(){
const brass_wall_sun_crest_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function star(cx, cy, r, col, core, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(cx + d, cy, col, grp);
      pset(cx, cy + d, col, grp);
    }
    if (core) pset(cx, cy, core, grp);
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#38210f");
  const SPARK_K = hex("#a67119");
  const BRASS = [
    hex("#5c3510"), // deep recessed bronze
    hex("#8f5818"), // dark antique gold
    hex("#bd7e20"), // warm mid brass
    hex("#e3ab3b"), // bright honey brass
    hex("#f7d565"), // gleaming sunlit gold
    hex("#fff7c2")  // crisp specular crest
  ];
  const CARVE = hex("#4f2b0d");

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 40 + 40) % 40;
    const gleamAng = (t / 40) * Math.PI * 2;
    const cx = 35.5, cy = 35.5;

    // 1. 16 alternating sculpted rays (8 straight dagger rays + 8 sinuous wavy flame rays!)
    for (let rIdx = 0; rIdx < 16; rIdx++) {
      const baseAng = rIdx * Math.PI / 8;
      const isStraight = (rIdx & 1) === 0;
      const rayLen = isStraight ? 29.0 : 27.5;
      // Cyclic golden sheen passing smoothly over each alternating ray!
      const dAng = Math.cos(baseAng - gleamAng);
      const boost = dAng > 0.65 ? 2 : dAng > 0.15 ? 1 : 0;

      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const rad = 11.5 + p * (rayLen - 11.5);
        const waveOff = isStraight ? 0 : Math.sin(p * Math.PI * 2.5) * (0.14 * (1 - p * 0.45));
        const ang = baseAng + waveOff;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const tx = -sa, ty = ca;
        const halfW = (1 - p) * (isStraight ? 3.5 : 3.2) + 0.45;
        for (let w = -halfW; w <= halfW; w += 0.55) {
          const px = cx + ca * rad + tx * w;
          const py = cy + sa * rad + ty * w;
          // Raised embossed center ridge lighting!
          const sideLit = w < -0.15 ? 1 : 0;
          const isEdge = Math.abs(w) > halfW - 0.85;
          let idx;
          if (isEdge) idx = sideLit ? 3 : 0;
          else if (sideLit) idx = Math.min(5, 3 + boost);
          else idx = Math.min(4, 1 + boost);
          if (p > 0.85 && sideLit) idx = Math.min(5, idx + 1);
          pset(px, py, BRASS[idx], 1);
        }
      }
    }

    // 2. Central domed antique hammered brass sun medallion disc!
    const R = 14.2;
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) {
          const d = Math.sqrt(d2);
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          const l = -0.45 * u - 0.52 * v + 0.72 * nz;
          // Beaded decorative border groove rim!
          let col;
          if (d > 0.89) col = (u + v < 0) ? BRASS[4] : BRASS[0];
          else if (d > 0.79) col = (((Math.round(Math.atan2(v, u) * 6)) & 1) === 0) ? BRASS[4] : BRASS[1];
          else if (l > 0.78) col = BRASS[5];
          else if (l > 0.55) col = BRASS[4];
          else if (l > 0.30) col = BRASS[3];
          else if (l > 0.08) col = BRASS[2];
          else col = BRASS[1];
          pset(x, y, col, 2);
        }
      }
    }

    // 3. Serene carved classical sun face relief!
    // Softly sculpted cheeks catching warm specular light
    for (let dx = -1; dx <= 1; dx++) {
      pset(cx - 5.5 + dx, cy + 2.2, BRASS[4], 2);
      pset(cx + 5.5 + dx, cy + 2.2, BRASS[3], 2);
    }
    // Gentle arched brow ridges
    for (let dx = -3; dx <= 3; dx++) {
      const by = cy - 4.0 + (dx * dx) * 0.14;
      pset(cx - 4.8 + dx, by, CARVE, 2);
      pset(cx + 4.8 + dx, by, CARVE, 2);
      pset(cx - 4.8 + dx, by - 1, BRASS[4], 2);
    }
    // Calm serene half-closed smiling eyes
    for (let dx = -2; dx <= 2; dx++) {
      const ey = cy - 1.2 + Math.abs(dx) * 0.3;
      pset(cx - 4.8 + dx, ey, CARVE, 2);
      pset(cx + 4.8 + dx, ey, CARVE, 2);
    }
    pset(cx - 4.8, cy - 0.1, BRASS[5], 2);
    pset(cx + 4.8, cy - 0.1, BRASS[4], 2);

    // Sculpted gentle classical nose bridge & tip glint
    for (let dy = -3; dy <= 2; dy++) {
      pset(cx, cy + dy, dy < 1 ? BRASS[5] : BRASS[4], 2);
      pset(cx + 1, cy + dy, BRASS[1], 2);
    }
    pset(cx - 1, cy + 2.2, BRASS[2], 2);
    pset(cx + 1, cy + 2.4, CARVE, 2);
    pset(cx, cy + 3.0, BRASS[1], 2);

    // Peaceful warm subtle smile
    for (let dx = -3; dx <= 3; dx++) {
      const my = cy + 6.4 - (dx * dx) * 0.13;
      pset(cx + dx, my, CARVE, 2);
      if (Math.abs(dx) <= 2) pset(cx + dx, my + 1, BRASS[4], 2);
    }

    // 4. Alternating crisp golden sparkles twinkling on straight & wavy ray tips!
    const sparkIdxA = Math.floor(t / 5) % 8;
    const angA = sparkIdxA * Math.PI / 4;
    star(cx + Math.cos(angA) * 26.5, cy + Math.sin(angA) * 26.5, (t % 5 < 3) ? 2 : 1, BRASS[4], BRASS[5], 9);

    const sparkIdxB = (sparkIdxA + 4) % 8;
    const angB = sparkIdxB * Math.PI / 4 + Math.PI / 8;
    star(cx + Math.cos(angB) * 25.0, cy + Math.sin(angB) * 25.0, ((t + 2) % 5 < 3) ? 2 : 1, BRASS[4], BRASS[5], 9);

    outline((_x, _y, _nc, ng) => ng === 9 ? SPARK_K : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_wall_sun_crest_16bit;
},
function(){
const wooden_bongo_drum_pair_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function ellipse(cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(r2)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function disc(cx, cy, r, fn, grp = 1) { ellipse(cx, cy, r, r, fn, grp); }
  function line(x0, y0, x1, y1, col, grp = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + dx * t, y0 + dy * t, col, grp);
    }
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#301d15");
  const POP_K = hex("#7a2d12");
  const WOOD = [hex("#66361b"), hex("#99582c"), hex("#c77e40"), hex("#e6a763"), hex("#f5ce93")];
  const HEAD = [hex("#c4b69b"), hex("#e6dac2"), hex("#f7f0e1"), hex("#ffffff")];
  const METAL = [hex("#4d5563"), hex("#8792a3"), hex("#cbd6e3"), hex("#ffffff")];
  const POP = [hex("#d9531e"), hex("#ff862e"), hex("#ffd166")];

  function drawDrum(cx, cyTop, rTop, rBot, h, hit, grpBody) {
    const sq = hit * 1.4; // cheerful membrane bounce!
    const topY = cyTop + sq * 0.55;
    const botY = cyTop + h;

    // 1. Tapered warm honey-oak curved wooden shell with vertical stave seams
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const p = (y - topY) / Math.max(1, botY - topY);
      const bulge = Math.sin(p * Math.PI) * 1.1;
      const hw = rTop + (rBot - rTop) * p + bulge;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        // Crisp wooden stave join seams running gently downward
        const stave = Math.abs(Math.sin(u * Math.PI * 3.0)) < 0.08;
        let col = WOOD[2];
        if (stave && p > 0.14 && p < 0.90) col = WOOD[0];
        else if (u < -0.58) col = WOOD[4];
        else if (u < -0.18) col = WOOD[3];
        else if (u > 0.62) col = WOOD[0];
        else if (u > 0.28) col = WOOD[1];
        if (p > 0.88) col = u < 0 ? WOOD[1] : WOOD[0];
        pset(x, y, col, grpBody);
      }
    }
    // Curved bottom wood base edge cap
    ellipse(cx, botY, rBot, 2.8, (u, v) => v > 0.2 ? WOOD[0] : WOOD[1], grpBody);

    // 2. Lower decorative brushed steel tension band + vertical tuning lug rods!
    for (let a = -0.82; a <= 0.82; a += 0.54) {
      const lxTop = cx + Math.sin(a) * (rTop + 0.6);
      const lxBot = cx + Math.sin(a) * (rBot + 1.0);
      line(lxTop, topY + 2, lxBot, botY - 4, METAL[1], grpBody);
      pset(lxTop - 0.3, topY + 4, METAL[3], grpBody);
      disc(lxBot, botY - 4, 1.3, (u, v) => u < 0 ? METAL[3] : METAL[0], grpBody);
    }

    // 3. Gleaming rounded chrome counter-hoop rim wrapping the drum top!
    ellipse(cx, topY + 1.8, rTop + 1.3, rTop * 0.42 + 1.0, (u, v) => {
      if (v < -0.2) return METAL[2];
      return u < -0.2 ? METAL[3] : u > 0.45 ? METAL[0] : METAL[1];
    }, grpBody + 2);
    ellipse(cx, topY, rTop + 1.0, rTop * 0.40, (u, v) => u + v < -0.1 ? METAL[3] : METAL[1], grpBody + 2);

    // 4. Taut natural ivory-white rawhide drumhead (bounces inward when struck!)
    const hitRing = hit > 0.15;
    ellipse(cx, topY - 0.2 + sq * 0.5, rTop - 1.2, rTop * 0.34, (u, v, d) => {
      if (hitRing && d < 0.72 && d > 0.45) return POP[2]; // subtle crisp bounce shimmer ring
      if (d > 0.84) return HEAD[0];
      if (u < -0.25 && v < 0.1) return HEAD[3];
      if (v > 0.35 || u > 0.55) return HEAD[1];
      return HEAD[2];
    }, grpBody + 4);
  }

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 32 + 32) % 32;
    // Left drum strikes at t = 0..7; Right drum strikes at t = 16..23!
    const leftHit = t < 8 ? Math.sin(t / 8 * Math.PI) : 0;
    const rightHit = (t >= 16 && t < 24) ? Math.sin((t - 16) / 8 * Math.PI) : 0;

    // 1. Central carved wooden connecting bridge block between the two drums
    for (let y = 39; y <= 49; y++) {
      for (let x = 27; x <= 41; x++) {
        const col = y < 42 ? WOOD[3] : y > 46 ? WOOD[0] : WOOD[1];
        pset(x, y, col, 1);
      }
    }
    disc(34, 44, 1.8, (u, v) => u < 0 ? METAL[3] : METAL[0], 1);

    // 2. Right drum (larger hembra, slightly lower-right for charming 3/4 depth)
    drawDrum(49.0, 32.0, 14.2, 11.4, 24.5, rightHit, 10);

    // 3. Left drum (smaller macho, cozy tucked on left)
    drawDrum(21.5, 34.5, 11.2, 8.8, 22.0, leftHit, 20);

    // 4. Lively warm orange sound pips ("pon! pon!") bursting cleanly with crisp spacing!
    if (t < 13) {
      const p = t / 12;
      const sx = 21.5;
      const sy = 27.0;
      for (let k = -1; k <= 1; k++) {
        const ang = -Math.PI * 0.5 + k * 0.72;
        const rad = 6.5 + p * 11.5;
        const bx = sx + Math.cos(ang) * rad;
        const by = sy + Math.sin(ang) * rad;
        disc(bx, by, p < 0.55 ? 1.5 : 1.0, k === 0 ? POP[2] : POP[1], 9);
      }
      if (t < 7) {
        pset(sx - 5 - p * 2, sy - 2 - p * 2, POP[0], 9);
        pset(sx + 5 + p * 2, sy - 2 - p * 2, POP[0], 9);
      }
    }
    if (t >= 16 && t < 29) {
      const p = (t - 16) / 12;
      const sx = 49.0;
      const sy = 24.5;
      for (let k = -1; k <= 1; k++) {
        const ang = -Math.PI * 0.5 + k * 0.72;
        const rad = 7.0 + p * 12.0;
        const bx = sx + Math.cos(ang) * rad;
        const by = sy + Math.sin(ang) * rad;
        disc(bx, by, p < 0.55 ? 1.6 : 1.1, k === 0 ? POP[2] : POP[1], 9);
      }
      if (t < 23) {
        pset(sx - 6 - p * 2, sy - 2 - p * 2, POP[0], 9);
        pset(sx + 6 + p * 2, sy - 2 - p * 2, POP[0], 9);
      }
    }

    crease(K, 20, 10);
    crease(K, 22, 12);

    outline((_x, _y, _nc, ng) => ng === 9 ? POP[0] : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bongo_drum_pair_16bit;
},
function(){
const woven_reed_mat_roll_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function star(cx, cy, r, col, core, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(cx + d, cy, col, grp);
      pset(cx, cy + d, col, grp);
    }
    if (core) pset(cx, cy, core, grp);
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#182e29");
  const SPARK_K = hex("#458c78");
  const REED = [
    hex("#1c594e"), // deep woven shadow
    hex("#2d8270"), // shade teal-green igusa
    hex("#46a88c"), // vibrant mid rush
    hex("#70ccac"), // sunlit fresh reed
    hex("#a8ebd0"), // bright sheen highlight
    hex("#e3fff2")  // crisp fresh luster
  ];
  const CORE = [hex("#8f7852"), hex("#c7b286"), hex("#e8d9b5")];
  const HERI = [hex("#6e1424"), hex("#a82234"), hex("#d93c4a"), hex("#ff7f82")];

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const sheenPos = -8 + (t / 35) * 78;
    const bounce = Math.sin(ph * 2) * 1.7;

    // 1. Short loosely unfurled mat flap resting on bottom-right, gently springing!
    for (let u = 0; u <= 27; u++) {
      const p = u / 27;
      const fx = 28 + u * 1.05;
      const fyBase = 50 + u * 0.28 - Math.sin(p * Math.PI) * 1.2 + p * p * bounce;
      for (let v = 0; v <= 12; v++) {
        const px = fx + v * 0.74;
        const py = fyBase - v * 0.68;
        // Bold crimson red border tape along both outer flap edges!
        const isBorder = v <= 2.2 || u >= 23.5;
        let col;
        if (isBorder) col = v === 0 ? HERI[3] : u >= 26 ? HERI[0] : (Math.round(u + v) % 4 === 0 ? HERI[1] : HERI[2]);
        else {
          const weave = ((Math.round(u) + Math.round(v) * 2) % 3 === 0);
          col = p < 0.2 ? REED[0] : (weave ? REED[3] : REED[2]);
          if (Math.abs((u + v) - sheenPos * 0.52) < 3.4) col = REED[4];
        }
        pset(px, py, col, 1);
        // Subtle thickness under front lip
        if (v === 0 || u === 27) pset(px, py + 1.6, isBorder ? HERI[0] : REED[0], 1);
      }
    }

    // 2. Diagonal rolled woven igusa rush cylinder running boldly from lower-left (17,46) to upper-right (55,22)
    const ax = 17.5, ay = 46.0;
    const bx = 54.5, by = 22.5;
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const R = 12.6;

    for (let s = 0; s <= len; s += 0.5) {
      const p = s / len;
      const isLeftHeri = p < 0.13;
      const isRightHeri = p > 0.87;
      const inSheen = Math.abs(s - sheenPos) < 5.0;
      const inSheenCore = Math.abs(s - sheenPos) < 2.0;
      for (let w = -R; w <= R; w += 0.5) {
        const px = ax + ux * s + nx * w;
        const py = ay + uy * s + ny * w;
        const nw = w / R; // -1 = top sunlit, +1 = bottom shadowed
        let col;
        if (isLeftHeri || isRightHeri) {
          if (Math.abs(s - len * 0.13) < 0.8 || Math.abs(s - len * 0.87) < 0.8) col = HERI[0];
          else if (nw < -0.45) col = HERI[3];
          else if (nw < 0.05) col = (((Math.round(w * 1.4)) & 3) === 0 ? HERI[1] : HERI[2]);
          else if (nw < 0.55) col = HERI[1];
          else col = HERI[0];
        } else {
          // Fine rhythmic woven igusa rush ribs running around circumference!
          const rib = Math.sin(w * 2.1);
          const weave = ((Math.round(s * 0.9) + Math.round(w * 1.1)) & 1) === 0;
          let idx;
          if (nw < -0.58) idx = rib > 0 ? 4 : 3;
          else if (nw < -0.15) idx = weave ? 3 : 2;
          else if (nw < 0.35) idx = rib > 0 ? 2 : 1;
          else idx = weave ? 1 : 0;
          if (inSheenCore && nw < 0.15) idx = 5;
          else if (inSheen && nw < 0.35) idx = Math.min(5, idx + 1);
          col = REED[idx];
        }
        pset(px, py, col, 2);
      }
    }

    // 3. Detailed concentric spiral cross-section on front-left open roll end!
    const ecx = 17.5, ecy = 46.0;
    for (let j = -14; j <= 14; j++) {
      for (let i = -12; i <= 12; i++) {
        const u = i / 10.4;
        const v = j / 12.6;
        const r = Math.hypot(u, v);
        if (r <= 1.0) {
          const ang = Math.atan2(v, u);
          const spiral = ((r * 4.6 + ang / (Math.PI * 2)) % 1 + 1) % 1;
          let col;
          if (r > 0.85) col = HERI[v < 0 ? 2 : 1];
          else if (r < 0.24) col = r < 0.11 ? K : CORE[0];
          else if (spiral < 0.26) col = REED[0];
          else if (spiral < 0.56) col = CORE[1];
          else col = v < 0 ? CORE[2] : REED[2];
          pset(ecx + i, ecy + j, col, 3);
        }
      }
    }

    // Crisp subtle fresh rush sheen sparkle near upper-right edge!
    if (t >= 18 && t <= 30) {
      const sr = (t >= 22 && t <= 26) ? 3 : 2;
      star(53, 14, sr, REED[4], REED[5], 9);
    }
    if (t >= 6 && t <= 16) {
      star(26, 22, 2, REED[4], REED[5], 9);
    }

    crease(K, 2, 1);

    outline((_x, _y, _nc, ng) => ng === 9 ? SPARK_K : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_reed_mat_roll_16bit;
},
function(){
const wooden_shoe_brush_tin_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const cBuf = new Uint32Array(sz * sz);
  const gBuf = new Uint8Array(sz * sz);
  function clearB() { cBuf.fill(0); gBuf.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3) return;
    const i = yi * sz + xi;
    cBuf[i] = col;
    gBuf[i] = grp;
  }
  function ellipse(cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const u = (i + 0.5 - cx) / Math.max(0.1, rx);
        const v = (j + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1.0) {
          const col = typeof fn === "function" ? fn(u, v, Math.sqrt(r2)) : fn;
          if (col) pset(i, j, col, grp);
        }
      }
    }
  }
  function star(cx, cy, r, col, core, grp = 9) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) {
      pset(cx + d, cy, col, grp);
      pset(cx, cy + d, col, grp);
    }
    if (core) pset(cx, cy, core, grp);
  }
  function crease(col, gA, gB) {
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) cBuf[i] = col;
      }
    }
  }
  function outline(fn) {
    const src = new Uint32Array(cBuf);
    const sg = new Uint8Array(gBuf);
    for (let y = 2; y < sz - 2; y++) {
      for (let x = 2; x < sz - 2; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        const ng = sg[i - 1] || sg[i + 1] || sg[i - sz] || sg[i + sz];
        if (nc) {
          cBuf[i] = fn(x, y, nc, ng);
          gBuf[i] = 255;
        }
      }
    }
  }

  const K = hex("#261c1d");
  const SPARK_K = hex("#596880");
  const WOOD = [hex("#63391e"), hex("#965b31"), hex("#c78349"), hex("#e8af72"), hex("#f7d5a8")];
  const HAIR = [hex("#241b1c"), hex("#3d2d2c"), hex("#5e4742"), hex("#82675d")];
  const TIN = [hex("#615338"), hex("#9c834c"), hex("#cfaf63"), hex("#f2db94"), hex("#fff5d4")];
  const LID_NAVY = [hex("#1f2e4a"), hex("#324a73"), hex("#5674a8")];
  const WAX = [hex("#0e0e14"), hex("#1c1d29"), hex("#363a4f"), hex("#808ea8"), hex("#e8f0fc")];
  const RED_BAND = hex("#c73842");

  return function(frame = 0) {
    clearB();
    const t = ((frame | 0) % 36 + 36) % 36;
    const ph = t / 36 * Math.PI * 2;
    const glide = Math.sin(ph) * 5.2; // cheerful brisk left-right brush stroke!

    // 1. Propped-open vintage round brass & navy shoe polish tin lid resting behind-left
    ellipse(22.5, 45.0, 12.2, 11.4, (u, v, d) => {
      if (d > 0.86) return (u + v < 0) ? TIN[3] : TIN[0];
      if (d > 0.72) return (u + v < 0) ? TIN[4] : TIN[1];
      if (Math.abs(v) < 0.24) return RED_BAND;
      if (d < 0.68 && v < 0) return LID_NAVY[1];
      return u < 0 ? LID_NAVY[2] : LID_NAVY[0];
    }, 1);
    // Tiny cream label emblem stripe on lid
    for (let x = 16; x <= 29; x++) {
      pset(x, 45, TIN[4], 1);
    }

    // 2. Round shallow brass polish tin base filled with mirror-glossy black wax!
    const tcx = 42.5, tcy = 50.0;
    for (let y = 50; y <= 57; y++) {
      const p = (y - 50) / 7;
      ellipse(tcx, y, 16.5, 7.6 - p * 0.4, (u) => {
        if (u < -0.5) return TIN[3];
        if (u < -0.1) return TIN[2];
        if (u > 0.55) return TIN[0];
        return TIN[1];
      }, 2);
    }
    // Crisp rolled brass rim lip around open top of tin
    ellipse(tcx, tcy, 16.8, 7.8, (u, v) => v < 0 ? TIN[4] : (u < 0 ? TIN[3] : TIN[1]), 2);
    // Mirror-glossy obsidian black shoe wax inside the tin!
    const glintPos = -1.0 + (t / 35) * 2.2;
    ellipse(tcx, tcy + 0.4, 14.0, 6.0, (u, v) => {
      const dSheen = Math.abs((u * 0.9 + v * 0.5) - glintPos);
      if (dSheen < 0.14) return WAX[4];
      if (dSheen < 0.28) return WAX[3];
      if (u < -0.25 && v < -0.15) return WAX[2];
      if (u > 0.45 && v > 0.25) return WAX[0];
      return WAX[1];
    }, 3);

    // 3. Ergonomic wooden horsehair shoe brush gliding rhythmically left & right above tin!
    const bx = 35.5 + glide;
    const by = 24.5 + Math.abs(Math.cos(ph)) * 1.1;

    // Dense neatly combed dark horsehair bristle tufts sweeping underneath the handle
    for (let i = -16; i <= 16; i++) {
      const p = i / 16;
      const tuftLen = 9.0 + Math.sin(p * Math.PI * 0.5) * 0.0;
      const wobble = Math.cos(ph) * (p * 0.6); // gentle trailing flex during brushing!
      for (let k = 0; k <= tuftLen; k++) {
        const px = bx + i + wobble * (k / tuftLen);
        const py = by + 7.5 + k;
        const stripe = ((i & 1) === 0);
        let col;
        if (k < 2) col = HAIR[0];
        else if (k > tuftLen - 2) col = stripe ? HAIR[3] : HAIR[1];
        else if (i < -8) col = stripe ? HAIR[3] : HAIR[2];
        else if (i > 9) col = HAIR[0];
        else col = stripe ? HAIR[2] : HAIR[1];
        pset(px, py, col, 4);
      }
    }

    // Contoured rounded beechwood brush back block (with waisted side grip groove!)
    for (let y = -7; y <= 7; y++) {
      const v = y / 7;
      const hw = 18.8 - Math.abs(v) * 1.4 - (y >= 0 && y <= 3 ? 1.2 : 0);
      for (let x = Math.round(-hw); x <= Math.round(hw); x++) {
        const u = x / hw;
        const grain = Math.sin(x * 0.35 + y * 0.9) > 0.45;
        let col;
        if (y >= 4) col = WOOD[0]; // lower ferrule wood base rim
        else if (y === 2 || y === 3) col = WOOD[1]; // ergonomic finger groove shadow!
        else if (y <= -4) col = u < 0.35 ? WOOD[4] : WOOD[3];
        else if (u < -0.45) col = WOOD[4];
        else if (u > 0.55) col = WOOD[1];
        else col = grain ? WOOD[3] : WOOD[2];
        pset(bx + x, by + y, col, 5);
      }
    }
    // Crisp top bevel specular highlight on wooden handle
    for (let x = -12; x <= 8; x++) {
      pset(bx + x, by - 5.5, WOOD[4], 5);
    }

    // 4. Tiny crisp sparkles flashing on mirror-black wax surface & brush swoosh!
    if (t >= 12 && t <= 24) {
      const sr = (t >= 16 && t <= 20) ? 3 : 2;
      star(tcx + 4, tcy + 0.5, sr, WAX[3], WAX[4], 9);
    }
    if (t >= 26 && t <= 34) {
      star(tcx - 5, tcy - 0.5, 2, WAX[3], WAX[4], 9);
    }
    // Subtle crisp polish sweep tick next to bristles
    const dir = Math.cos(ph) >= 0 ? -1 : 1;
    pset(bx + dir * 20, by + 13, TIN[4], 9);
    pset(bx + dir * 22, by + 12, TIN[3], 9);

    crease(K, 5, 4);
    crease(K, 2, 1);
    crease(K, 3, 2);

    outline((_x, _y, _nc, ng) => ng === 9 ? SPARK_K : K);

    data.set(cBuf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_shoe_brush_tin_16bit;
},
function(){
const emerald_wind_dash_fx_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);

  function clear() { b.fill(0); }
  function pset(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi < 4 || xi >= sz - 4 || yi < 4 || yi >= sz - 4 || !col) return;
    b[yi * sz + xi] = col;
  }
  function disc(cx, cy, r, col) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r2) pset(x, y, col);
      }
    }
  }
  function star(cx, cy, r, col, core) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(xi + d, yi, col);
      pset(xi, yi + d, col);
    }
    if (r >= 2) {
      pset(xi - 1, yi - 1, col);
      pset(xi + 1, yi - 1, col);
      pset(xi - 1, yi + 1, col);
      pset(xi + 1, yi + 1, col);
    }
    if (core) pset(xi, yi, core);
  }

  // Deep emerald -> jade -> seafoam -> mint -> crisp white
  const RAMP = [
    hex("#0e615c"),
    hex("#168c74"),
    hex("#22ba93"),
    hex("#57e6ba"),
    hex("#b0fce3"),
    hex("#f5fffb")
  ];
  const K_DEEP = hex("#0f3a40");
  const K_MID = hex("#18575a");
  const K_PALE = hex("#2a7570");

  function outCol(nc) {
    if (nc === RAMP[5] || nc === RAMP[4]) return K_PALE;
    if (nc === RAMP[3] || nc === RAMP[2]) return K_MID;
    return K_DEEP;
  }

  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const nc = src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz];
        if (nc) b[i] = outCol(nc);
      }
    }
  }

  function ribbon(pts, halfWFn, uShift, phase) {
    const steps = 76;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const m = 1 - u;
      const p0 = pts[0], p1 = pts[1], p2 = pts[2], p3 = pts[3];
      const x = m*m*m*p0[0] + 3*m*m*u*p1[0] + 3*m*u*u*p2[0] + u*u*u*p3[0];
      const y = m*m*m*p0[1] + 3*m*m*u*p1[1] + 3*m*u*u*p2[1] + u*u*u*p3[1];
      const dx = 3*m*m*(p1[0]-p0[0]) + 6*m*u*(p2[0]-p1[0]) + 3*u*u*(p3[0]-p2[0]);
      const dy = 3*m*m*(p1[1]-p0[1]) + 6*m*u*(p2[1]-p1[1]) + 3*u*u*(p3[1]-p2[1]);
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const hw = halfWFn(u);
      if (hw <= 0.35) continue;

      const rr = Math.ceil(hw + 0.5);
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          const xi = Math.round(x + ox), yi = Math.round(y + oy);
          if (xi < 5 || xi >= sz - 5 || yi < 5 || yi >= sz - 5) continue;
          const proj = ox * nx + oy * ny;
          const along = ox * (dx / len) + oy * (dy / len);
          if (Math.abs(along) > 1.2) continue;
          const dist = Math.abs(proj) / hw;
          if (dist > 1.0) continue;

          // Smooth silky luminous gradient flowing cleanly toward leading right tip!
          const wave = 0.5 + 0.5 * Math.sin((u * 6.5 - phase * 1.0 + uShift));
          let energy = u * 0.65 + (1 - dist) * 0.48 + wave * 0.14;
          if (proj < -0.2) energy += 0.08;

          let idx;
          if (energy > 1.04) idx = 5;
          else if (energy > 0.86) idx = 4;
          else if (energy > 0.68) idx = 3;
          else if (energy > 0.48) idx = 2;
          else if (energy > 0.30) idx = 1;
          else idx = 0;

          const cur = b[yi * sz + xi];
          if (cur === RAMP[5] && idx < 5) continue;
          if (cur === RAMP[4] && idx < 4) continue;
          if (cur === RAMP[3] && idx < 3) continue;
          pset(xi, yi, RAMP[idx]);
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 24) + 24) % 24;
    const t = f / 24;
    const ph = t * Math.PI * 2;
    const bob1 = Math.sin(ph) * 2.0;
    const bob2 = Math.sin(ph + 2.0) * 1.6;
    const bob3 = Math.sin(ph + 4.0) * 1.4;
    const surge = Math.sin(ph) * 2.0;

    // Upper sweeping sleek slipstream ribbon
    ribbon(
      [
        [10, 27 + bob2],
        [25, 16 + bob1],
        [43, 19 + bob3],
        [58 + surge * 0.45, 22 + bob2 * 0.5]
      ],
      (u) => Math.sin(Math.pow(u, 0.82) * Math.PI) * 3.1,
      0.4,
      ph
    );

    // Lower sleek curling emerald gust ribbon
    ribbon(
      [
        [12, 49 + bob3],
        [28, 55 + bob2],
        [45, 45 + bob1],
        [60 - surge * 0.35, 41 + bob3 * 0.5]
      ],
      (u) => Math.sin(Math.pow(u, 0.80) * Math.PI) * 3.5,
      1.8,
      ph
    );

    // Hero central broad sweeping wind blade
    ribbon(
      [
        [8, 39 + bob1 * 0.7],
        [24, 31 + bob2 * 0.8],
        [43, 37 - bob1 * 0.6],
        [63 + surge * 0.3, 29 + bob2 * 0.4]
      ],
      (u) => Math.sin(Math.pow(u, 0.75) * Math.PI) * 4.8,
      0.0,
      ph
    );

    // Crisp bright inner accent crest cutting upward-right
    ribbon(
      [
        [20, 44 - bob2 * 0.4],
        [33, 36 + bob3 * 0.5],
        [46, 26 - bob1 * 0.5],
        [61, 21 + bob2 * 0.3]
      ],
      (u) => Math.sin(u * Math.PI) * 2.2,
      2.6,
      ph
    );

    // Crisp trailing horizontal speed streaks gliding rightward
    const streaks = [
      { y: 18, len: 10, spd: 1, off: 0.0, c: RAMP[3] },
      { y: 26, len: 12, spd: 2, off: 0.35, c: RAMP[4] },
      { y: 35, len: 14, spd: 1, off: 0.62, c: RAMP[5] },
      { y: 45, len: 11, spd: 2, off: 0.18, c: RAMP[4] },
      { y: 52, len: 9, spd: 1, off: 0.78, c: RAMP[2] }
    ];
    for (const st of streaks) {
      const p = (t * st.spd + st.off) % 1;
      const sx = Math.round(9 + p * (sz - 18 - st.len));
      const sy = st.y + Math.round(Math.sin(ph + st.off * 6.28) * 1.0);
      for (let i = 0; i < st.len; i++) {
        const u = i / (st.len - 1);
        const col = u > 0.72 ? RAMP[5] : u > 0.35 ? st.c : RAMP[1];
        pset(sx + i, sy, col);
        if (u > 0.45 && u < 0.9 && st.len >= 12) pset(sx + i, sy - 1, RAMP[3]);
      }
    }

    // Crisp luminous wind sparkles gliding right
    const sparks = [
      { off: 0.1, y: 17, big: true },
      { off: 0.48, y: 24, big: false },
      { off: 0.27, y: 48, big: true },
      { off: 0.73, y: 54, big: false }
    ];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const p = (t + sp.off) % 1;
      const x = Math.round(12 + p * 48);
      const y = sp.y + Math.round(Math.sin(ph * 2 + i) * 1.5);
      if (sp.big && p > 0.16 && p < 0.86) {
        star(x, y, Math.sin(p * Math.PI) > 0.7 ? 2 : 1, RAMP[4], RAMP[5]);
      } else if (p > 0.1 && p < 0.9) {
        disc(x, y, 0.95, p > 0.5 ? RAMP[5] : RAMP[3]);
      }
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emerald_wind_dash_fx_16bit;
},
function(){
const mini_map_radar_frame_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const b = new Uint32Array(sz * sz);
  const K = hex("#1f1d2e");
  const S = [
    hex("#363e4f"),
    hex("#556278"),
    hex("#7e8ca6"),
    hex("#b4c1d6"),
    hex("#e8f0fc"),
    hex("#ffffff")
  ];
  const G_BG = [hex("#061710"), hex("#092419"), hex("#0e3424")];
  const G_GRID = hex("#1c5e3c");
  const G_SWEEP = [hex("#164d31"), hex("#227545"), hex("#3ab05f"), hex("#78ed95"), hex("#d8ffe0")];
  const G_BLIP = [hex("#248a4b"), hex("#5de888"), hex("#d9ffe1")];
  const R_BLIP = [hex("#7a1b24"), hex("#c72636"), hex("#ff5952"), hex("#ffcec7")];
  const LENS = hex("#9de8df");

  const cx = 34.5, cy = 36.5;
  const rOut = 24.8;
  const rMid = 22.0;
  const rIn = 19.9;

  const base = new Uint32Array(sz * sz);
  const maskIn = new Uint8Array(sz * sz);
  const dxArr = new Float32Array(sz * sz);
  const dyArr = new Float32Array(sz * sz);
  const drArr = new Float32Array(sz * sz);
  const angArr = new Float32Array(sz * sz);

  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      const i = y * sz + x;
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const r = Math.hypot(dx, dy);
      dxArr[i] = dx;
      dyArr[i] = dy;
      drArr[i] = r;
      let a = Math.atan2(dy, dx);
      if (a < 0) a += Math.PI * 2;
      angArr[i] = a;

      if (r <= rOut) {
        if (r > rIn) {
          const nx = dx / r, ny = dy / r;
          const sun = -0.58 * nx - 0.65 * ny;
          const lip = r > rMid ? 0.16 : -0.22;
          const bevel = (r > rOut - 1.2 ? -0.35 : r < rIn + 1.2 ? -0.45 : 0);
          const v = sun * 0.7 + lip + bevel;
          let ci = 1;
          if (v > 0.62) ci = 5;
          else if (v > 0.36) ci = 4;
          else if (v > 0.08) ci = 3;
          else if (v > -0.20) ci = 2;
          else if (v > -0.48) ci = 1;
          else ci = 0;
          if (Math.abs(r - rMid) < 0.52) ci = Math.max(0, ci - 2);
          base[i] = S[ci];
        } else {
          maskIn[i] = 1;
        }
      }
    }
  }

  // Compact top sensor lug / strap loop
  for (let y = 8; y <= 12; y++) {
    for (let x = 30; x <= 39; x++) {
      if (y === 8 && (x === 30 || x === 39)) continue;
      if (y === 10 && x >= 32 && x <= 37) continue;
      const shade = x < 34 ? S[4] : x < 37 ? S[2] : S[1];
      base[y * sz + x] = y === 8 ? S[4] : y === 12 ? S[0] : shade;
    }
  }
  // Tiny side compass knobs
  for (let y = 34; y <= 39; y++) {
    for (let x = 7; x <= 9; x++) {
      base[y * sz + x] = y < 36 ? S[3] : y < 38 ? S[2] : S[0];
    }
    for (let x = 60; x <= 62; x++) {
      base[y * sz + x] = y < 36 ? S[3] : y < 38 ? S[1] : S[0];
    }
  }

  // Cardinal bolts on silver bezel
  const rivets = [
    [34.5, 13.5],
    [34.5, 59.5],
    [11.5, 36.5],
    [57.5, 36.5]
  ];
  for (const [rx, ry] of rivets) {
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        const px = Math.round(rx + ox), py = Math.round(ry + oy);
        const d = Math.hypot(px + 0.5 - rx, py + 0.5 - ry);
        if (d <= 1.45) {
          base[py * sz + px] = d < 0.7 ? S[5] : (ox + oy < 0 ? S[3] : S[0]);
        }
      }
    }
  }

  const greenBlips = [
    { x: 26, y: 45 },
    { x: 45, y: 43 }
  ];
  const heroTarget = { x: 44, y: 28 };
  const heroAng = (() => {
    let a = Math.atan2(heroTarget.y + 0.5 - cy, heroTarget.x + 0.5 - cx);
    if (a < 0) a += Math.PI * 2;
    return a;
  })();

  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  function pset(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 0 || xi >= sz || yi < 0 || yi >= sz) return;
    if (!maskIn[yi * sz + xi]) return;
    b[yi * sz + xi] = c;
  }

  function normDiff(sweep, ang) {
    let d = sweep - ang;
    while (d < 0) d += Math.PI * 2;
    while (d >= Math.PI * 2) d -= Math.PI * 2;
    return d;
  }

  return function(frame = 0) {
    b.set(base);
    const f = ((frame % 36) + 36) % 36;
    const sweep = (f / 36) * Math.PI * 2 - Math.PI * 0.5;
    const tailLen = Math.PI * 0.62;

    for (let y = 15; y <= 57; y++) {
      const row = y * sz;
      for (let x = 13; x <= 56; x++) {
        const i = row + x;
        if (!maskIn[i]) continue;
        const r = drArr[i];
        const dx = dxArr[i], dy = dyArr[i];
        const dAng = normDiff(sweep, angArr[i]);
        const thr = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

        let col = r > 16.0 ? G_BG[0] : r > 8.2 ? G_BG[1] : G_BG[2];

        const onRing =
          Math.abs(r - 6.8) < 0.46 ||
          Math.abs(r - 13.2) < 0.46 ||
          Math.abs(dx) < 0.46 ||
          Math.abs(dy) < 0.46;
        if (onRing) col = G_GRID;

        if (r > 17.0 && r < 19.2) {
          if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.52) col = G_GRID;
        }

        if (dAng < tailLen && r < rIn - 0.25) {
          const k = 1 - dAng / tailLen;
          if (dAng < 0.06) col = r < 17.5 ? G_SWEEP[4] : G_SWEEP[3];
          else if (dAng < 0.15) col = G_SWEEP[3];
          else if (k * 1.15 > thr + 0.05) {
            if (k > 0.68) col = G_SWEEP[2];
            else if (k > 0.38) col = G_SWEEP[1];
            else col = G_SWEEP[0];
          }
        }

        if (r > 12.8 && r < 18.0 && dx < -2 && dy < -4) {
          if (Math.abs(r - 15.8) < 0.7 && dx + dy < -15 && ((x + y) & 1) === 0) {
            col = LENS;
          }
        }

        b[i] = col;
      }
    }

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 1) {
          pset(34 + ox, 36 + oy, (ox === 0 && oy === 0) ? G_SWEEP[4] : G_SWEEP[2]);
        }
      }
    }

    for (const bl of greenBlips) {
      let ba = Math.atan2(bl.y + 0.5 - cy, bl.x + 0.5 - cx);
      if (ba < 0) ba += Math.PI * 2;
      const bd = normDiff(sweep, ba);
      const hot = bd < 1.3 ? 1 - bd / 1.3 : 0;
      pset(bl.x, bl.y, hot > 0.6 ? G_BLIP[2] : hot > 0.2 ? G_BLIP[1] : G_BLIP[0]);
      if (hot > 0.25) {
        pset(bl.x + 1, bl.y, G_BLIP[1]);
        pset(bl.x, bl.y + 1, G_BLIP[0]);
      }
    }

    const tDiff = normDiff(sweep, heroAng);
    const tNorm = tDiff / (Math.PI * 2);
    const ping = tNorm < 0.42 ? 1 - tNorm / 0.42 : 0;
    if (ping > 0.08) {
      const ringR = 1.9 + (1 - ping) * 4.8;
      const ri = Math.ceil(ringR + 1);
      for (let oy = -ri; oy <= ri; oy++) {
        for (let ox = -ri; ox <= ri; ox++) {
          const d = Math.hypot(ox, oy);
          if (Math.abs(d - ringR) < 0.55) {
            if (ping > 0.32 || ((ox + oy + f) & 1) === 0) {
              pset(heroTarget.x + ox, heroTarget.y + oy, ping > 0.65 ? R_BLIP[2] : R_BLIP[1]);
            }
          }
        }
      }
    }
    const rCore = ping > 0.6 ? R_BLIP[3] : ping > 0.25 ? R_BLIP[2] : R_BLIP[1];
    const rRim = ping > 0.35 ? R_BLIP[2] : R_BLIP[0];
    pset(heroTarget.x, heroTarget.y, rCore);
    pset(heroTarget.x - 1, heroTarget.y, rRim);
    pset(heroTarget.x + 1, heroTarget.y, rRim);
    pset(heroTarget.x, heroTarget.y - 1, rRim);
    pset(heroTarget.x, heroTarget.y + 1, rRim);
    if (ping > 0.5) {
      pset(heroTarget.x - 1, heroTarget.y - 1, R_BLIP[2]);
      pset(heroTarget.x + 1, heroTarget.y - 1, R_BLIP[2]);
      pset(heroTarget.x - 1, heroTarget.y + 1, R_BLIP[2]);
      pset(heroTarget.x + 1, heroTarget.y + 1, R_BLIP[2]);
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_map_radar_frame_16bit;
},
function(){
const wooden_tandem_bicycle_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const g = new Uint8Array(sz * sz);
  const K = hex("#261521");

  const RED = [
    hex("#59101d"),
    hex("#941928"),
    hex("#cc2732"),
    hex("#ed534c"),
    hex("#ff9e85")
  ];
  const TIRE = [hex("#1f1e29"), hex("#343342"), hex("#525166")];
  const WALL = [hex("#bfb499"), hex("#e6dbc3"), hex("#fff9ea")];
  const STEEL = [hex("#495063"), hex("#7c879e"), hex("#bac5d9"), hex("#eef4ff")];
  const LEATHER = [hex("#4a2515"), hex("#7a3e21"), hex("#a85e32"), hex("#d48d53")];
  const BRASS = [hex("#825216"), hex("#c78a22"), hex("#f5c74c"), hex("#fff2a6")];
  const LAMP = [hex("#ffe169"), hex("#fff8c9")];
  const CHAIN = hex("#2f3342");

  function clear() { b.fill(0); g.fill(0); }
  function pset(x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi >= sz - 1 || yi < 1 || yi >= sz - 1 || !col) return;
    const i = yi * sz + xi;
    b[i] = col;
    g[i] = grp;
  }
  function disc(cx, cy, r, colFn, grp = 1) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const c = typeof colFn === "function" ? colFn(dx / r, dy / r, d / r) : colFn;
          if (c) pset(x, y, c, grp);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, col, grp = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      pset(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, typeof col === "function" ? col(t) : col, grp);
    }
  }
  function tube(x0, y0, x1, y1, r, ramp, grp = 2) {
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        let t = ((px - x0) * dx + (py - y0) * dy) / l2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const d = Math.hypot(px - qx, py - qy);
        if (d <= r) {
          // Top-side cylindrical lighting
          const s = (py - qy) / Math.max(0.4, r) * 0.65 + (px - qx) / Math.max(0.4, r) * 0.25;
          const col = s < -0.38 ? ramp[3] : s < 0.05 ? ramp[2] : s < 0.52 ? ramp[1] : ramp[0];
          pset(x, y, col, grp);
        }
      }
    }
  }
  function drawWheel(wx, wy, ang) {
    const rOuter = 9.8;
    const rWall = 8.2;
    const rRim = 7.0;
    const rIn = 6.0;

    // Spokes spinning behind rim
    for (let k = 0; k < 6; k++) {
      const a = ang + (k * Math.PI) / 3;
      const sx = wx + Math.cos(a) * rIn;
      const sy = wy + Math.sin(a) * rIn;
      line(wx, wy, sx, sy, (k & 1) ? STEEL[2] : STEEL[1], 1);
    }

    // Tire ring (outer dark tread, cream vintage sidewall, chrome rim)
    const x0 = Math.floor(wx - rOuter - 1), x1 = Math.ceil(wx + rOuter + 1);
    const y0 = Math.floor(wy - rOuter - 1), y1 = Math.ceil(wy + rOuter + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - wx, dy = y + 0.5 - wy;
        const d = Math.hypot(dx, dy);
        if (d <= rOuter && d >= rIn) {
          const top = dy < -2;
          if (d > rWall) {
            pset(x, y, top ? TIRE[2] : dy > 5 ? TIRE[0] : TIRE[1], 1);
          } else if (d > rRim) {
            pset(x, y, top ? WALL[2] : dy > 4 ? WALL[0] : WALL[1], 1);
          } else {
            pset(x, y, top ? STEEL[3] : dy > 4 ? STEEL[0] : STEEL[1], 1);
          }
        }
      }
    }

    // Rotating chrome valve reflector bead on rim so motion reads super clearly
    const vx = wx + Math.cos(ang * 1) * 6.5;
    const vy = wy + Math.sin(ang * 1) * 6.5;
    disc(vx, vy, 1.0, BRASS[2], 3);

    // Hub
    disc(wx, wy, 2.0, (_u, v) => v < -0.2 ? STEEL[3] : v > 0.3 ? STEEL[0] : STEEL[1], 3);
  }

  function drawSaddle(sx, sy) {
    // Classic stitched brown leather cruiser saddle
    for (let oy = -2; oy <= 2; oy++) {
      const wLeft = oy === -2 ? -5 : oy === 2 ? -3 : -6;
      const wRight = oy === -2 ? 4 : oy === 2 ? 3 : 5;
      for (let ox = wLeft; ox <= wRight; ox++) {
        let col = LEATHER[2];
        if (oy === -2) col = LEATHER[3];
        else if (oy === 1) col = LEATHER[1];
        else if (oy === 2) col = LEATHER[0];
        if (ox < -2 && oy === -1) col = LEATHER[3];
        pset(sx + ox, sy + oy, col, 4);
      }
    }
    // Rear brass rivet studs
    pset(sx - 5, sy, BRASS[2], 4);
    pset(sx - 3, sy, BRASS[1], 4);
  }

  function drawFender(wx, wy, startDeg, endDeg) {
    for (let d = startDeg; d <= endDeg; d += 3) {
      const a = (d * Math.PI) / 180;
      const x1 = wx + Math.cos(a) * 10.9;
      const y1 = wy + Math.sin(a) * 10.9;
      const x2 = wx + Math.cos(a) * 11.7;
      const y2 = wy + Math.sin(a) * 11.7;
      pset(x1, y1, RED[3], 2);
      pset(x2, y2, Math.sin(a) < -0.5 ? RED[4] : RED[1], 2);
    }
  }

  function drawCrank(cx, cy, ang, isFront) {
    // Sprocket chainring
    disc(cx, cy, isFront ? 3.2 : 3.6, (u, v, d) => {
      if (d > 0.72) return (Math.round(u * 4 + v * 4) & 1) ? STEEL[2] : STEEL[1];
      if (d < 0.35) return STEEL[3];
      return v < 0 ? STEEL[1] : STEEL[0];
    }, 3);
    // Crank arm & horizontal pedal
    const px = cx + Math.cos(ang) * 5.2;
    const py = cy + Math.sin(ang) * 5.2;
    tube(cx, cy, px, py, 0.9, STEEL, 4);
    // Keep pedal flat horizontally
    for (let ox = -2; ox <= 2; ox++) {
      pset(px + ox, py, ox === -2 || ox === 2 ? BRASS[2] : TIRE[1], 5);
      pset(px + ox, py - 1, TIRE[2], 5);
    }
  }

  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const f = ((frame % 24) + 24) % 24;
    const ang = (f / 24) * Math.PI * 2;
    const bob = Math.sin(ang * 2) * 0.45;

    // Facing RIGHT tandem geometry (comfortably centered ~82% occupancy)
    const rWx = 18.0, fWx = 53.5, wy = 44.5;
    const rBBx = 28.0, fBBx = 42.0, bby = 43.0 + bob * 0.4;
    const rTopX = 25.5, rTopY = 29.5 + bob;
    const fTopX = 39.5, fTopY = 29.5 + bob;
    const headTx = 49.5, headTy = 27.0 + bob;
    const headBx = 51.0, headBy = 33.2 + bob;

    // Rear & front wheels
    drawWheel(rWx, wy, ang);
    drawWheel(fWx, wy, ang);

    // Classic red curved fenders
    drawFender(rWx, wy, 175, 315);
    drawFender(fWx, wy, 200, 325);

    // Synchronized timing chain & drive chain with moving link glints
    for (let x = rWx + 2; x <= fBBx; x++) {
      const topY = bby - 3.0;
      const botY = bby + 3.0;
      const tick = ((x - Math.round(f * 0.9)) & 3) === 0;
      if (x >= rBBx - 1) {
        pset(x, topY, tick ? STEEL[2] : CHAIN, 2);
        pset(x, botY, tick ? STEEL[1] : CHAIN, 2);
      } else {
        const t = (x - rWx) / Math.max(1, rBBx - rWx);
        pset(x, wy - 1.5 + (topY - (wy - 1.5)) * t, tick ? STEEL[2] : CHAIN, 2);
        pset(x, wy + 1.5 + (botY - (wy + 1.5)) * t, CHAIN, 2);
      }
    }

    // Small wooden-slat vintage rear cargo rack (subtle nod to classic style)
    tube(13.5, 31.5 + bob, 23.0, 31.5 + bob, 0.95, LEATHER, 2);
    line(15, 32.5 + bob, rWx, wy, STEEL[1], 1);

    // Double-diamond red tandem steel frame
    // Rear triangle stays
    tube(rWx, wy, rTopX, rTopY, 1.05, RED, 2);
    tube(rWx, wy, rBBx, bby, 1.05, RED, 2);
    // Rear seat tube & front seat tube
    tube(rBBx, bby, rTopX, rTopY, 1.25, RED, 2);
    tube(fBBx, bby, fTopX, fTopY, 1.25, RED, 2);
    // Top horizontal tandem crossbar + iconic diagonal stoker boom tube
    tube(rTopX, rTopY, fTopX, fTopY, 1.25, RED, 2);
    tube(rTopX + 0.5, rTopY + 1.0, fBBx, bby, 1.15, RED, 2);
    tube(rBBx, bby, fBBx, bby, 1.25, RED, 2);
    // Front main triangle + head tube + curved fork
    tube(fTopX, fTopY, headTx, headTy + 1.0, 1.25, RED, 2);
    tube(fBBx, bby, headBx, headBy, 1.25, RED, 2);
    tube(headTx, headTy, headBx, headBy, 1.45, RED, 2);
    tube(headBx, headBy, fWx, wy, 1.15, RED, 2);

    // Crisp red top highlight gleam dots along crossbar
    line(rTopX + 3, rTopY - 0.6, fTopX - 3, fTopY - 0.6, RED[4], 2);

    // Seat posts & BOTH leather tandem saddles
    tube(rTopX, rTopY, rTopX - 1.2, rTopY - 4.5, 0.9, STEEL, 3);
    tube(fTopX, fTopY, fTopX - 1.0, fTopY - 4.5, 0.9, STEEL, 3);
    drawSaddle(rTopX - 1.5, rTopY - 5.2);
    drawSaddle(fTopX - 1.3, fTopY - 5.2);

    // Rear stoker handlebar & front cruiser steering handlebar with brown grips
    tube(fTopX, fTopY, fTopX - 2.0, fTopY - 3.5, 0.85, STEEL, 3);
    tube(fTopX - 2.0, fTopY - 3.5, fTopX - 6.0, fTopY - 3.8, 0.9, STEEL, 3);
    tube(fTopX - 5.5, fTopY - 3.8, fTopX - 8.2, fTopY - 3.5, 1.1, LEATHER, 4);

    tube(headTx, headTy, headTx - 0.5, headTy - 5.5, 0.95, STEEL, 3);
    tube(headTx - 0.5, headTy - 5.5, headTx - 5.5, headTy - 5.8, 1.0, STEEL, 3);
    tube(headTx - 4.8, headTy - 5.8, headTx - 8.0, headTy - 4.2, 1.15, LEATHER, 4);

    // Tiny brass bell on front stem
    disc(headTx + 1.0, headTy - 6.3, 1.5, (_u, v) => v < -0.2 ? BRASS[3] : BRASS[2], 4);

    // Cute retro cream/brass headlamp mounted ahead of head tube
    disc(headTx + 4.3, headTy + 1.8, 2.3, (u, v) => {
      if (u > 0.35) return LAMP[(f & 7) < 4 ? 1 : 0];
      return v < 0 ? BRASS[2] : BRASS[0];
    }, 4);
    // Crisp glowing spark right in front of headlamp
    const gl = (f % 12) < 6;
    pset(headTx + 8, headTy + 1.8, gl ? LAMP[1] : LAMP[0], 5);
    pset(headTx + 7.5, headTy - 0.4, gl ? LAMP[0] : 0, 5);
    pset(headTx + 7.5, headTy + 4.0, gl ? LAMP[0] : 0, 5);

    // Rear red tail reflector lamp
    disc(12.2, 33.4 + bob, 1.4, RED[4], 4);

    // Synchronized rotating cranks & pedals (both turn in exact unison!)
    drawCrank(rBBx, bby, ang, false);
    drawCrank(fBBx, bby, ang, true);

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_tandem_bicycle_16bit;
},
function(){
const stone_lighthouse_cottage_16bit = (() => {
  const sz = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const b = new Uint32Array(sz * sz);
  const g = new Uint8Array(sz * sz); // 1=solid building/rock, 2=beam/smoke
  const K = hex("#261a29");
  const K_BEAM = hex("#b0811e");
  const K_SMOKE = hex("#8a94a8");

  const ROCK = [hex("#2f3340"), hex("#484f63"), hex("#6c758c"), hex("#96a0b8")];
  const GRASS = [hex("#23593a"), hex("#3a874f"), hex("#6bc464"), hex("#aef089")];
  const WALL = [hex("#9e9485"), hex("#ccc3b2"), hex("#ede6d8"), hex("#fffbf2")];
  const RED = [hex("#6b1925"), hex("#a82431"), hex("#de3b40"), hex("#ff776b")];
  const BLUE = [hex("#18325c"), hex("#24528f"), hex("#3c7ec2"), hex("#78bbf2")];
  const WOOD = [hex("#45271a"), hex("#734227"), hex("#a36639")];
  const IRON = [hex("#2b3040"), hex("#4e566e"), hex("#7c87a3")];
  const BEAM = [hex("#cf9e27"), hex("#f0cf4a"), hex("#fff087"), hex("#ffffdb")];
  const WIN_LIT = [hex("#d99829"), hex("#ffdb66"), hex("#fff9cc")];
  const SMOKE = [hex("#c4ccde"), hex("#ebf0fa")];

  function clear() { b.fill(0); g.fill(0); }
  function pset(x, y, c, grp = 1) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= sz - 3 || yi < 3 || yi >= sz - 3 || !c) return;
    const i = yi * sz + xi;
    b[i] = c;
    g[i] = grp;
  }
  function rect(x, y, w, h, c, grp = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pset(x + i, y + j, c, grp);
  }
  function poly(pts, colFn, grp = 1) {
    let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) pset(x, y, typeof colFn === "function" ? colFn(x, y) : colFn, grp);
      }
    }
  }
  function outline() {
    const src = new Uint32Array(b);
    const sg = new Uint8Array(g);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        const g1 = sg[i - 1], g2 = sg[i + 1], g3 = sg[i - sz], g4 = sg[i + sz];
        if (!g1 && !g2 && !g3 && !g4) continue;
        // Solid building/rock always gets crisp dark plum outline; beam/smoke get soft tinted edges!
        if (g1 === 1 || g2 === 1 || g3 === 1 || g4 === 1) b[i] = K;
        else if (g1 === 2 || g2 === 2 || g3 === 2 || g4 === 2) b[i] = K_BEAM;
        else b[i] = K_SMOKE;
      }
    }
  }

  // Shifted slightly left so island + right beam sit balanced cleanly in frame!
  const ox = -3;
  const base = new Uint32Array(sz * sz);
  const baseG = new Uint8Array(sz * sz);
  clear();

  // Rugged granite sea-cliff rock mound
  poly(
    [
      [11+ox, 60], [13+ox, 53], [21+ox, 49], [34+ox, 48], [47+ox, 48], [58+ox, 52], [61+ox, 60], [56+ox, 63], [16+ox, 63]
    ],
    (x, y) => {
      const h = (x * 13 + y * 29) & 15;
      const top = y < 53;
      const right = x > 45 + ox;
      const crack = ((y === 55 && x > 19+ox && x < 28+ox) || (y === 57 && x > 42+ox && x < 54+ox));
      if (crack) return ROCK[0];
      if (y >= 61) return ROCK[0];
      if (top && h > 6) return ROCK[3];
      if (right && h < 8) return ROCK[0];
      if (h > 10) return ROCK[2];
      return ROCK[1];
    }
  );
  // Grassy coastal turf cushion
  for (let x = 13 + ox; x <= 57 + ox; x++) {
    const topY = 49 + Math.round(Math.sin((x - ox) * 0.16) * 1.0);
    const thick = (x > 16 + ox && x < 53 + ox) ? 4 : 2;
    for (let j = 0; j < thick; j++) {
      const tuft = (j === thick - 1 && ((x * 7) & 3) === 0);
      pset(x, topY + j + (tuft ? 1 : 0), j === 0 ? GRASS[3] : j === 1 ? GRASS[2] : j === 2 ? GRASS[1] : GRASS[0]);
    }
  }

  // Stone chimney behind cottage roof
  rect(20+ox, 31, 4, 9, WALL[1]);
  rect(20+ox, 31, 2, 8, WALL[2]);
  rect(19+ox, 30, 6, 2, ROCK[2]);
  rect(19+ox, 31, 6, 1, ROCK[0]);

  // Cream stone cottage walls
  for (let y = 40; y <= 50; y++) {
    for (let x = 18+ox; x <= 36+ox; x++) {
      let c = WALL[2];
      if (x < 21+ox) c = WALL[3];
      else if (x > 33+ox) c = WALL[0];
      else if (x > 29+ox) c = WALL[1];
      if (y === 40 || y === 41) c = WALL[0];
      if (y === 50) c = ROCK[1];
      if ((y === 44 || y === 47) && ((x + y) % 6 === 0)) c = WALL[1];
      pset(x, y, c);
    }
  }
  // Wooden cottage door
  rect(28+ox, 44, 5, 7, WOOD[1]);
  rect(28+ox, 44, 2, 7, WOOD[2]);
  rect(32+ox, 44, 1, 7, WOOD[0]);
  pset(31+ox, 47, BEAM[2]);
  // Warm cottage casement
  rect(21+ox, 43, 5, 5, WOOD[0]);
  rect(22+ox, 44, 3, 3, WIN_LIT[1]);
  pset(22+ox, 44, WIN_LIT[2]);
  pset(24+ox, 46, WIN_LIT[0]);
  rect(21+ox, 48, 5, 1, WALL[3]);

  // Pitched blue tiled cottage roof
  poly(
    [[14+ox, 41], [21+ox, 33], [36+ox, 33], [39+ox, 41]],
    (x, y) => {
      const tile = (((x + (y & 2)) & 3) === 0) || ((y & 1) === 1 && ((x + y) & 3) === 2);
      if (y === 33) return BLUE[3];
      if (y >= 40) return BLUE[0];
      if (x < 21+ox) return tile ? BLUE[2] : BLUE[3];
      if (x > 33+ox) return tile ? BLUE[0] : BLUE[1];
      return tile ? BLUE[1] : BLUE[2];
    }
  );
  rect(20+ox, 33, 17, 1, BLUE[3]);

  // Red & white striped lighthouse tower
  const lcx = 45.5 + ox;
  for (let y = 24; y <= 50; y++) {
    const t = (y - 24) / 26;
    const hw = 4.6 + t * 3.1;
    const band = Math.floor((y - 24) / 4.4);
    const ramp = (band & 1) === 0 ? RED : WALL;
    for (let x = Math.floor(lcx - hw); x <= Math.ceil(lcx + hw); x++) {
      const nx = (x + 0.5 - lcx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      let ci = nx < -0.45 ? 3 : nx < 0.08 ? 2 : nx < 0.58 ? 1 : 0;
      if (y === 24) ci = Math.max(0, ci - 1);
      pset(x, y, ramp[ci]);
    }
  }
  rect(44+ox, 46, 3, 5, WOOD[0]);
  rect(45+ox, 47, 1, 4, WOOD[1]);
  pset(45+ox, 39, IRON[0]); pset(45+ox, 40, WIN_LIT[1]);
  pset(45+ox, 31, IRON[0]); pset(45+ox, 32, IRON[1]);

  // Gallery deck + railing
  rect(38+ox, 22, 16, 2, IRON[1]);
  rect(39+ox, 22, 14, 1, IRON[2]);
  rect(38+ox, 24, 16, 1, IRON[0]);
  for (let x = 39+ox; x <= 53+ox; x += 3) {
    pset(x, 20, IRON[2]);
    pset(x, 21, IRON[1]);
  }
  rect(39+ox, 20, 14, 1, IRON[1]);

  // Red dome roof & brass finial
  poly(
    [[40+ox, 16], [42+ox, 12], [45.5+ox, 10.5], [49+ox, 12], [51+ox, 16]],
    (x) => x < 44+ox ? RED[3] : x < 47+ox ? RED[2] : RED[1]
  );
  rect(45+ox, 8, 2, 3, BEAM[1]);
  pset(45+ox, 7, BEAM[2]);
  pset(46+ox, 10, RED[0]);

  base.set(b);
  baseG.set(g);

  const lRoomY = 18.5;

  function drawBeam(ang) {
    const dx = Math.cos(ang);
    const depth = Math.sin(ang);
    const absX = Math.abs(dx);
    if (absX > 0.14) {
      const len = 7 + absX * 13;
      const spread = 0.22 + (1 - absX) * 0.12;
      const dir = dx >= 0 ? 1 : -1;
      for (let s = 3; s <= len; s++) {
        const u = s / len;
        const hw = 1.6 + s * spread;
        const px = lcx + dir * s;
        for (let oy = -Math.ceil(hw); oy <= Math.ceil(hw); oy++) {
          const xi = Math.round(px), yi = Math.round(lRoomY + oy);
          if (xi < 4 || xi >= sz - 4 || yi < 4 || yi >= sz - 4) continue;
          const v = Math.abs(oy) / hw;
          if (v > 1) continue;
          // Crisp clean smooth light cone (zero honeycomb!)
          const str = (1 - u * 0.72) * (1 - v * 0.65) * (depth > -0.25 ? 1.0 : 0.76);
          if (str < 0.22) continue;
          const ci = str > 0.72 ? 3 : str > 0.48 ? 2 : str > 0.30 ? 1 : 0;
          // Preserve solid tower pixels when beam passes behind
          if (depth < 0 && baseG[yi * sz + xi] === 1) continue;
          pset(xi, yi, BEAM[ci], 2);
        }
      }
    }
  }

  return function(frame = 0) {
    b.set(base);
    g.set(baseG);
    const f = ((frame % 48) + 48) % 48;
    const t = f / 48;
    const ang = t * Math.PI * 2;
    const depth = Math.sin(ang);

    if (depth < 0) drawBeam(ang);

    // Lantern room core
    rect(42+ox, 16, 8, 5, IRON[1]);
    rect(43+ox, 16, 6, 5, depth > 0.35 ? BEAM[3] : BEAM[2]);
    const fx = Math.round(lcx + Math.cos(ang) * 2.0);
    rect(fx - 1, 17, 2, 3, BEAM[3]);
    pset(fx, 18, hex("#ffffff"));
    rect(42+ox, 16, 1, 5, IRON[0]);
    rect(49+ox, 16, 1, 5, IRON[0]);

    if (depth >= 0) drawBeam(ang);

    if (depth > 0.65) {
      const rx = depth > 0.88 ? 4 : 2;
      for (let d = -rx; d <= rx; d++) {
        pset(Math.round(lcx) + d, 18, Math.abs(d) <= 1 ? BEAM[3] : BEAM[2], 2);
        pset(Math.round(lcx), 18 + d, Math.abs(d) <= 1 ? BEAM[3] : BEAM[2], 2);
      }
    }

    // Soft smoke puffs rising with gentle slate tint outline
    for (let s = 0; s < 3; s++) {
      const p = (t * 2 + s / 3) % 1;
      const sx = Math.round(21 + ox - p * 5 + Math.sin(p * 6.28) * 1.1);
      const sy = Math.round(28 - p * 11);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox2 = -1; ox2 <= 1; ox2++) {
          if (Math.abs(ox2) + Math.abs(oy) <= (p < 0.72 ? 1 : 0)) {
            pset(sx + ox2, sy + oy, p < 0.4 ? SMOKE[1] : SMOKE[0], 3);
          }
        }
      }
    }

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_lighthouse_cottage_16bit;
},
function(){
const opal_tear_pendant_eq_16bit = (() => {
  const sz = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const b = new Uint32Array(sz * sz);
  const K = hex("#241b30");

  const S = [
    hex("#3b4157"),
    hex("#606b85"),
    hex("#94a1bd"),
    hex("#cbd6eb"),
    hex("#eef4ff"),
    hex("#ffffff")
  ];
  const OPAL = [hex("#b3c0d6"), hex("#d4dff0"), hex("#edf2fa"), hex("#fafcff")];
  const BLUE = [hex("#298de0"), hex("#6fd9ff")];
  const PINK = [hex("#d959a0"), hex("#ff9ed4")];
  const GREEN = [hex("#2bbf88"), hex("#87f7c2")];
  const GOLD = hex("#ffe099");

  function clear() { b.fill(0); }
  function pset(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= sz - 2 || yi < 2 || yi >= sz - 2 || !c) return;
    b[yi * sz + xi] = c;
  }
  function disc(cx, cy, r, colFn) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, typeof colFn === "function" ? colFn(dx / r, dy / r, d / r) : colFn);
      }
    }
  }
  function star(cx, cy, r, col, core) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      pset(xi + d, yi, col);
      pset(xi, yi + d, col);
    }
    if (core) pset(xi, yi, core);
  }
  function outline() {
    const src = new Uint32Array(b);
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const i = y * sz + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - sz] || src[i + sz]) {
          b[i] = K;
        }
      }
    }
  }

  // Teardrop signed field centered at (34.5, 39)
  const cx = 34.5;
  function tearHalfWidth(y, topY, botY) {
    if (y < topY || y > botY) return -1;
    const t = (y - topY) / (botY - topY);
    // Crisp pointed top widening to plump smooth rounded belly near t=0.68
    return Math.pow(t, 0.86) * Math.sqrt(Math.max(0, 1 - t)) * 31.8;
  }

  // Build static silver bail, scroll prongs, and bezel
  const frameBase = new Uint32Array(sz * sz);
  const opalMask = new Uint8Array(sz * sz);
  const opalU = new Float32Array(sz * sz);
  const opalV = new Float32Array(sz * sz);

  clear();

  // Delicate chain loop rising from top bail (y=6..15)
  for (let y = 6; y <= 15; y++) {
    const t = (y - 6) / 9;
    const spread = Math.sin(t * Math.PI) * 5.2 + 2.2;
    const lx = cx - spread, rx = cx + spread;
    disc(lx, y, 1.05, (_u, v) => v < 0 ? S[4] : S[2]);
    disc(rx, y, 1.05, (_u, v) => v < 0 ? S[3] : S[1]);
  }
  // Top bail diamond cap & tiny silver collar
  disc(cx, 15.5, 4.0, (u, v) => (u + v < -0.2 ? S[4] : u + v < 0.35 ? S[2] : S[0]));
  disc(cx, 15.5, 2.0, (u, v) => (u + v < 0 ? S[5] : BLUE[1]));

  // Ornate curved silver scroll wings cradling upper-sides of pendant
  for (let side of [-1, 1]) {
    for (let s = 0; s <= 24; s++) {
      const t = s / 24;
      const sx = cx + side * (7.0 + Math.sin(t * Math.PI * 1.15) * 11.2);
      const sy = 20.5 + t * 14.5 + Math.cos(t * Math.PI * 1.4) * 1.5;
      disc(sx, sy, 1.45 - t * 0.35, (u, v) => (u * side < 0.1 && v < 0.2 ? S[4] : v > 0.3 ? S[0] : S[2]));
    }
    // Curled leaf finial bead
    disc(cx + side * 16.5, 31.0, 2.1, (u, v) => (u + v < -0.2 ? S[5] : u + v < 0.3 ? S[3] : S[1]));
  }

  // Silver scalloped outer bezel setting enclosing teardrop (y=19..58)
  for (let y = 18; y <= 59; y++) {
    const hwOut = tearHalfWidth(y, 18.2, 58.6) + 3.0;
    const hwIn = tearHalfWidth(y, 21.0, 55.6);
    if (hwOut <= 0) continue;
    for (let x = Math.floor(cx - hwOut - 1); x <= Math.ceil(cx + hwOut + 1); x++) {
      const dx = x + 0.5 - cx;
      const adx = Math.abs(dx);
      if (adx <= hwOut) {
        if (hwIn > 0 && adx <= hwIn) {
          const i = y * sz + x;
          opalMask[i] = 1;
          opalU[i] = dx / Math.max(1, hwIn);
          opalV[i] = (y - 38.3) / 17.5;
        } else {
          // Silver sculpted rim lighting
          const edge = adx / Math.max(0.5, hwOut);
          const nx = dx / Math.max(0.5, hwOut);
          const ny = (y - 38) / 20;
          const l = -0.55 * nx - 0.62 * ny + (edge > 0.72 && edge < 0.92 ? 0.25 : 0);
          let ci = l > 0.55 ? 5 : l > 0.25 ? 4 : l > -0.05 ? 3 : l > -0.35 ? 2 : l > -0.62 ? 1 : 0;
          pset(x, y, S[ci]);
        }
      }
    }
  }

  // Four silver delicate claw prongs gripping the opal stone
  const prongs = [
    [22.5, 34.5, -1, -0.3],
    [46.5, 34.5, 1, -0.3],
    [22.0, 48.0, -1, 0.3],
    [47.0, 48.0, 1, 0.3]
  ];
  for (const [px, py, sx] of prongs) {
    disc(px, py, 2.0, (u, v) => (u * sx < 0 && v < 0.2 ? S[5] : v > 0.3 ? S[0] : S[2]));
  }
  // Tiny bottom droplet charm bead under setting
  disc(cx, 60.8, 2.4, (u, v) => (u + v < -0.25 ? S[5] : u + v < 0.35 ? S[3] : S[0]));

  frameBase.set(b);

  return function(frame = 0) {
    b.set(frameBase);
    const f = ((frame % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;

    // Animated swirling play-of-color inside milky teardrop opal
    for (let y = 21; y <= 56; y++) {
      const row = y * sz;
      for (let x = 18; x <= 51; x++) {
        const i = row + x;
        if (!opalMask[i]) continue;
        const u = opalU[i];
        const v = opalV[i];
        const r2 = u * u + v * v * 0.72;
        const thr = (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

        // Dome milky-white base shading
        const lit = -0.35 * u - 0.52 * v - r2 * 0.45 + 0.55;
        let col = lit > 0.76 ? OPAL[3] : lit > 0.45 ? OPAL[2] : lit > 0.14 ? OPAL[1] : OPAL[0];

        // Flowing iridescent fire patches (blue, pink, emerald green, faint gold)
        const wBlue = Math.sin(u * 3.1 + v * 2.2 - ph) * Math.cos(v * 2.8 + u * 1.4 + ph * 0.5);
        const wPink = Math.sin(u * 2.7 - v * 2.9 + ph + 1.8) * Math.cos(u * 1.8 + v * 2.1);
        const wGreen = Math.sin(u * 2.4 + v * 3.4 + ph + 3.9) * Math.cos(v * 1.6 - u * 2.3 - ph * 0.5);
        const wGold = Math.sin(u * 4.5 - v * 3.8 - ph * 2 + 0.7);

        const edgeFade = Math.max(0, 1 - r2 * 0.68);
        const bVal = wBlue * edgeFade;
        const pVal = wPink * edgeFade;
        const gVal = wGreen * edgeFade;

        if (bVal > 0.25 + thr * 0.16) {
          col = bVal > 0.50 ? BLUE[1] : BLUE[0];
        } else if (pVal > 0.24 + thr * 0.16) {
          col = pVal > 0.48 ? PINK[1] : PINK[0];
        } else if (gVal > 0.26 + thr * 0.16) {
          col = gVal > 0.50 ? GREEN[1] : GREEN[0];
        } else if (wGold > 0.80 && r2 < 0.68) {
          col = GOLD;
        }

        // Crisp glossy wet dome top-left curved reflection
        if (u > -0.68 && u < -0.14 && v > -0.62 && v < 0.18) {
          const arc = Math.abs(Math.hypot(u + 0.05, v * 0.85 + 0.08) - 0.52);
          if (arc < 0.12) col = S[5];
        }
        // Subtle lower-right cool bounce light
        if (u > 0.25 && v > 0.42 && v < 0.76 && ((x + y) & 1) === 0) {
          col = BLUE[1];
        }

        b[i] = col;
      }
    }

    // Delicate alternating sparkle glints around bezel and stone
    const sp1 = Math.sin(ph);
    const sp2 = Math.sin(ph + 2.2);
    const sp3 = Math.sin(ph + 4.4);
    if (sp1 > 0.3) star(17, 25, sp1 > 0.78 ? 3 : 2, BLUE[1], S[5]);
    if (sp2 > 0.3) star(52, 39, sp2 > 0.78 ? 3 : 2, PINK[1], S[5]);
    if (sp3 > 0.35) star(30, 32, sp3 > 0.8 ? 2 : 1, GREEN[1], S[5]);

    outline();
    data.set(b);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opal_tear_pendant_eq_16bit;
}
]);
