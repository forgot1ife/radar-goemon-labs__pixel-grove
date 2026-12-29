window.pixelBatch("7031-hi",[
function(){
const woven_burlap_roll_hi = (() => {
  // 素朴な茶色の麻布ロール素材　12fps・48コマ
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.48) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rustic ochre-tan jute burlap ramp + warm hemp twine ramp
  const jute = R("#26150c", "#3d2213", "#58341c", "#744727", "#915d34", "#ae7644", "#c99158", "#dfad74", "#f0c994", "#fae2bc");
  const twine = R("#402815", "#6e4826", "#9f6e3f", "#cfa068", "#eed09f");
  const outD = hex("#1f1109");
  const outM = hex("#3e2313");

  // Compute crisp woven basket/grid burlap weave modulation!
  function weaveVal(u, v) {
    const cellU = Math.floor(u / 4);
    const cellV = Math.floor(v / 4);
    const fu = (u % 4) / 4;
    const fv = (v % 4) / 4;
    const checker = (cellU + cellV) & 1;
    // Over-under woven fiber strands + organic jitter
    const strand = checker === 0
      ? Math.sin(fu * Math.PI) * 0.85 + Math.sin(fv * Math.PI) * 0.20 - 0.15
      : Math.sin(fv * Math.PI) * 0.85 + Math.sin(fu * Math.PI) * 0.20 - 0.15;
    const gap = (fu < 0.12 || fv < 0.12) ? -0.24 : 0;
    const fuzz = (hash2(Math.floor(u), Math.floor(v)) - 0.5) * 0.10;
    return strand * 0.28 + gap + fuzz;
  }

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  function setPx(x, y, c) {
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  // Tight grounding contact shadow tucked beneath roll and unrolled edge
  for (let y = 109; y <= 129; y++) {
    for (let x = 22; x <= 142; x++) {
      if (Math.hypot((x - 82) / 58, (y - 120) / 7.5) <= 0.96) setPx(x, y, hex("#1a0e09"));
    }
  }

  // 1. Larger plump cylindrical body of burlap roll (x=40..142, ~80% occupancy!)
  for (let x = 40; x <= 142; x++) {
    const t = (x - 40) / 102;
    const cy = 77 - t * 6;
    const ry = 38 - t * 4;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const ny = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - ny * ny));
      let lv = 0.20 + 0.62 * Math.max(0, -0.58 * ny + 0.72 * z) - t * 0.16;
      const wTex = weaveVal(x - t * 6 + ny * 3, (ny + 1) * 35 + t * 5);
      lv += wTex;

      // Subtle dark hemp-twine binding band looping vertically at mid-roll (x=86..92)
      if (x >= 84 && x <= 90) {
        const ropePhase = (y - cy) * 0.95 + (x - 84) * 1.1;
        const twist = 0.5 + 0.5 * Math.sin(ropePhase);
        const rv = 0.25 + twist * 0.55 - Math.max(0, ny) * 0.35;
        setPx(x, y, pick(twine, rv, x, y, 0.32));
        continue;
      }
      if (x >= 91 && x <= 93) lv -= 0.20;
      if (x > 138) lv -= 0.18;

      setPx(x, y, pick(jute, lv, x, y, 0.48));
    }
  }

  // 2. Tied rustic hemp cord bow knot sitting atop center of roll!
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const a = u * Math.PI * 1.4;
      const kx = 87 + s * (3 + Math.sin(a) * 11);
      const ky = 37 - Math.sin(u * Math.PI) * 9;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.1) {
            setPx(Math.round(kx + dx), Math.round(ky + dy), pick(twine, 0.72 - dy * 0.18, Math.round(kx + dx), Math.round(ky + dy), 0.25));
          }
        }
      }
    }
  }

  // 3. Left circular spiral cut end revealing tightly wound burlap coils!
  const ecx = 46, ecy = 77, erx = 26, ery = 38;
  for (let y = Math.floor(ecy - ery - 1); y <= Math.ceil(ecy + ery + 1); y++) {
    for (let x = Math.floor(ecx - erx - 1); x <= Math.ceil(ecx + erx + 1); x++) {
      const dx = (x - ecx) / erx;
      const dy = (y - ecy) / ery;
      const r = Math.hypot(dx, dy);
      if (r > 1.0) continue;

      const ang = Math.atan2(dy, dx);
      // Tight Archimedean spiral winding around hollow cardboard/empty center core
      const spiral = r * 4.8 + (ang + Math.PI) / (Math.PI * 2);
      const frac = spiral - Math.floor(spiral);
      const seam = Math.min(frac, 1 - frac);

      let lv = 0.54 - dy * 0.18 - dx * 0.14;
      if (r < 0.22) {
        // Hollow shadowed core hole in dead center of cloth roll
        lv = 0.08 + r * 0.45;
      } else if (seam < 0.24) {
        // Deep dark recessed spiral layer crease
        lv = 0.12 + seam * 1.1;
      } else {
        // Ridged raw cut edge of burlap layers
        lv += (Math.sin(frac * Math.PI) - 0.5) * 0.26 + (hash2(x, y) - 0.5) * 0.12;
      }
      if (r > 0.90) lv += 0.12;
      setPx(x, y, pick(jute, lv, x, y, 0.45));
    }
  }

  // Selective warm umber outline around static roll silhouette
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = base[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = y > 96 || x > 124 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.set(sprite);

    // 4. Gently waving unrolled burlap loose tail flap cascading down front-bottom!
    const sway = Math.sin(phase) * 2.4;
    for (let ty = 0; ty <= 25; ty++) {
      const v = ty / 25;
      const flutter = sway * v * v;
      const x0 = Math.round(46 + v * 6 + flutter);
      const x1 = Math.round(134 - v * 2 + flutter);
      const y = 100 + ty;
      if (y >= N - 4) break;
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / Math.max(1, x1 - x0);
        const fold = Math.sin(u * Math.PI * 2.5 - v * 1.4 + phase * 0.5) * 0.12;
        let lv = 0.62 - v * 0.24 - u * 0.12 + fold + weaveVal(x - flutter, y * 1.05);
        if (ty < 3) lv -= 0.22;
        if (x === x0 || x === x1) {
          out[y * N + x] = outD;
          continue;
        }
        out[y * N + x] = pick(jute, lv, x, y, 0.45);
      }
    }

    // 5. Crisp frayed individual dangling jute fringe threads waving at front edge!
    for (let fx = 53; fx <= 130; fx += 3) {
      const seed = hash2(fx, 91);
      const len = 5 + Math.round(seed * 6);
      const drift = Math.sin(phase + fx * 0.18) * 1.8;
      for (let k = 0; k < len; k++) {
        const kf = k / len;
        const px = Math.round(fx + drift * kf + sway);
        const py = 126 + k;
        if (px >= 3 && px < N - 3 && py < N - 3) {
          const tv = 0.62 - kf * 0.35 + (seed - 0.5) * 0.18;
          out[py * N + px] = pick(jute, tv, px, py, 0.3);
          if (k === len - 1) out[(py + 1) * N + px] = outD;
        }
      }
    }

    // Subtle warm sunlit luster gliding slowly across top weave ridges
    const sheenX = 56 + ((t / 48) * 70);
    for (let y = 44; y <= 62; y++) {
      for (let x = Math.floor(sheenX - 6); x <= Math.ceil(sheenX + 6); x++) {
        const d = Math.abs(x - sheenX);
        if (d < 5 && x > 50 && x < 126 && occ[y * N + x] && bayer(x, y) > d / 5.5) {
          if (y < 54 && Math.abs(x - 83) > 4) out[y * N + x] = jute[8];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_burlap_roll_hi;
},
function(){
const frost_feather_quiver_hi = (() => {
  // 雪羽根の矢が収まる青い矢筒　12fps・48コマ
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.45) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Frosted glacial leather, brushed silver snowflake trim, crisp snow-white arrow feathers
  const iceLeather = R("#142b52", "#1e4278", "#2b5ea3", "#3e7ec9", "#5ea0e6", "#8bc4fa", "#bedfff", "#e6f4ff");
  const silver = R("#2d3c52", "#4b617d", "#728ba8", "#9cb4cf", "#c7d9eb", "#e8f2fc", "#ffffff");
  const feather = R("#7a99b8", "#9fbed9", "#c2dbed", "#deeffa", "#f2f9fe", "#ffffff");
  const shaft = R("#2b1c15", "#4a3022", "#6e4933", "#946546", "#bd8962");
  const frost = R("#64b8f5", "#a3dcff", "#d9f3ff", "#ffffff");
  const outD = hex("#0f1c33");
  const outM = hex("#233b63");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function setPx(x, y, c) {
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  // Diagonal quiver coordinates: center (80, 86), tilted +38 deg (opening pointing upper-right!)
  const ang = 0.68; // ~39 deg
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const ox = 78, oy = 88;

  // 1. Draw 4 snowy white feathered fletching arrows fanning cleanly out upper-right mouth!
  const arrows = [
    { u: -13, len: 58, tip: 2 },
    { u:  -4, len: 64, tip: 3 },
    { u:   5, len: 60, tip: 1 },
    { u:  13, len: 53, tip: 2 }
  ];

  // Transform helper from local quiver coords (u across, v up toward mouth!) to screen (x, y)
  function toScreen(u, v) {
    return [ox + u * ca + v * sa, oy + u * sa - v * ca];
  }

  // Render arrows peeking above v=24 up to v=len
  for (const ar of arrows) {
    // Feather vanes (flanking both sides of central shaft)
    for (let v = 22; v <= ar.len; v += 0.45) {
      const f = (v - 22) / (ar.len - 22);
      const vaneW = f < 0.12 ? 3.0 : f > 0.85 ? (1 - f) / 0.15 * 7.8 : 7.4 + Math.sin(f * Math.PI) * 1.8;
      for (let side = -1; side <= 1; side += 2) {
        for (let w = 1.2; w <= vaneW; w += 0.65) {
          const [sx, sy] = toScreen(ar.u + side * w, v - w * 0.42);
          // Fine individual slanted feather barb stripes!
          const barb = Math.sin((v - w * 0.7) * 1.85);
          let fv = 0.62 - (side > 0 ? 0.16 : 0) + (w / vaneW) * 0.18 + barb * 0.18;
          if (f > 0.78) fv += 0.16;
          if (barb < -0.58 && w > 2.5) continue; // delicate notch split in snowy plumage!
          setPx(Math.round(sx), Math.round(sy), pick(feather, fv, Math.round(sx), Math.round(sy), 0.35));
        }
      }
    }
    // Wooden arrow shaft spine + pale-blue nock tip
    for (let v = 18; v <= ar.len + 2; v += 0.5) {
      const [sx, sy] = toScreen(ar.u, v);
      for (let d = -1; d <= 1; d++) {
        const px = Math.round(sx + d * ca * 0.6);
        const py = Math.round(sy + d * sa * 0.6);
        if (v > ar.len - 2) {
          setPx(px, py, frost[2]);
        } else {
          setPx(px, py, pick(shaft, 0.56 - d * 0.25, px, py, 0.25));
        }
      }
    }
  }

  // 2. Sculpted Quiver Body & Silver Fittings rendered in crisp local coords (v=-58 bottom tip .. v=+28 mouth)
  for (let y = 26; y < N - 14; y++) {
    for (let x = 16; x < N - 26; x++) {
      const dx = x - ox, dy = y - oy;
      // Inverse transform into quiver local space (u across, v up toward mouth)
      const u = dx * ca + dy * sa;
      const v = dx * sa - dy * ca;
      if (v < -58 || v > 28) continue;

      const t = (v + 58) / 86; // 0=bottom cap, 1=open top mouth
      const hw = 10.5 + t * 11.5; // sleek flared cone cylinder
      if (Math.abs(u) > hw) continue;

      const uN = u / hw;
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, uN * uN)));
      const grain = (hash2(x, y) - 0.5) * 0.05;

      // Dark shadowed mouth interior just inside top silver collar
      if (v > 23 && Math.hypot(uN, (v - 25.5) / 3.5) < 0.85) {
        setPx(x, y, hex("#0d1a30"));
        continue;
      }

      // Embossed Silver Top Collar (v=17..26), Mid Band (v=-26..-19), and Pointed Silver Chape Tip (v=-58..-45)
      if (v >= 16 || (v >= -26 && v <= -19) || v <= -45) {
        let sv = 0.22 + 0.72 * Math.max(0, -0.52 * uN + 0.78 * z) + grain;
        if (Math.abs(v - 16) < 1.2 || Math.abs(v - -26) < 1.2 || Math.abs(v - -19) < 1.2 || Math.abs(v - -45) < 1.2) sv -= 0.26;
        if (v > 22 && v < 25) sv += 0.22;
        setPx(x, y, pick(silver, sv, x, y, 0.35));
        // Tiny rounded rivets along cuffs
        if ((Math.abs(v - 20.5) < 1.2 || Math.abs(v - -22.5) < 1.2) && (Math.abs(uN - 0.55) < 0.08 || Math.abs(uN + 0.55) < 0.08)) {
          setPx(x, y, silver[6]);
        }
        continue;
      }

      // Frosted Ice-Blue Leather Cylinder with delicate stitched diagonal welt!
      let lv = 0.16 + 0.74 * Math.max(0, -0.50 * uN + 0.74 * z) + grain;
      // Subtle leather crease / sheen band
      if (Math.abs(uN + 0.35) < 0.18) lv += 0.14;
      // Decorative stitched seam line down the side edge
      if (Math.abs(Math.abs(uN) - 0.78) < 0.06 && (Math.floor(v) % 3 !== 0)) lv += 0.20;
      // Cast AO shadow beneath silver cuffs
      if (v > 13 && v < 16) lv -= 0.22;
      if (v > -29 && v < -26) lv -= 0.20;

      // Intricate 6-point Silver Snowflake Relief Emblem centered on quiver front (u=0, v=-3)!
      const sx = u, sy = v + 3;
      const sd = Math.hypot(sx, sy);
      if (sd < 9.5) {
        const sAng = Math.atan2(sy, sx);
        const arm = Math.abs(Math.sin(sAng * 3));
        const chev = Math.abs(sd - 5.5) < 1.1 && arm < 0.55;
        if ((arm < 0.16 && sd < 8.8) || sd < 2.2 || chev) {
          setPx(x, y, pick(silver, 0.72 - uN * 0.25 + (sy > 0 ? 0.12 : -0.05), x, y, 0.2));
          continue;
        }
      }

      setPx(x, y, pick(iceLeather, lv, x, y, 0.45));
    }
  }

  // Selective crisp cool-indigo outline
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) {
        sprite[i] = base[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        sprite[i] = y > 96 || x > 106 ? outD : outM;
      }
    }
  }

  // Animated floating crystalline cold-air frost motes around arrow feathers!
  const motes = [
    { x: 102, y: 26, ph: 0.0, big: 1 },
    { x: 124, y: 34, ph: 1.3, big: 0 },
    { x: 136, y: 52, ph: 2.5, big: 1 },
    { x: 96,  y: 44, ph: 3.7, big: 0 },
    { x: 118, y: 62, ph: 4.8, big: 1 },
    { x: 134, y: 74, ph: 5.5, big: 0 },
    { x: 84,  y: 34, ph: 0.8, big: 0 }
  ];

  function drawSnowSpark(x, y, r, bright) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4) return;
    if (r <= 1) {
      out[y * N + x] = bright ? frost[3] : frost[2];
      return;
    }
    const cMain = bright ? frost[3] : frost[2];
    const cEdge = frost[1];
    out[y * N + x] = cMain;
    for (let k = 1; k <= r; k++) {
      const c = k === 1 ? cMain : cEdge;
      out[(y - k) * N + x] = c;
      out[(y + k) * N + x] = c;
      out[y * N + x - k] = c;
      out[y * N + x + k] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    out.set(sprite);

    for (const m of motes) {
      const f = ((t / 48) + m.ph / (Math.PI * 2)) % 1;
      const mx = m.x + Math.sin(phase * 2 + m.ph) * 4.5;
      const my = m.y - f * 12 + Math.cos(phase + m.ph) * 2.5;
      const size = m.big ? (Math.sin(f * Math.PI) > 0.45 ? 2 : 1) : (Math.sin(f * Math.PI) > 0.3 ? 1 : 0);
      if (size > 0) drawSnowSpark(mx, my, size, Math.sin(f * Math.PI) > 0.72);
    }

    // Crisp cold glint twinkling across the silver snowflake emblem
    const gl = Math.max(0, 1 - Math.abs(t - 22) / 6);
    if (gl > 0.2) {
      drawSnowSpark(76, 89, gl > 0.65 ? 3 : 2, true);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_feather_quiver_hi;
},
function(){
const origami_jumping_frog_hi = (() => {
  // ぴょんと跳ねる折り紙カエル　12fps・30コマ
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Vibrant lime-emerald washi origami paper ramp with warm sunlit highlights & cool jade shadows
  const paper = R("#143b1f", "#1e5928", "#2b7a32", "#3da13d", "#5ac447", "#7ee055", "#a8f073", "#cbf79e", "#e8fcc2");
  const outD = hex("#102916");
  const outM = hex("#1e4f26");

  const tmp = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Subtle fibrous washi paper grain!
  function washi(x, y) {
    return (hash2(x, y) - 0.5) * 0.045 + (hash2(Math.floor(x / 3), Math.floor(y)) - 0.5) * 0.035;
  }

  function poly(pts, baseVal, gradX = 0, gradY = 0) {
    let y0 = N, y1 = 0, x0 = N, x1 = 0;
    for (const p of pts) {
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
    }
    const w = Math.max(1, x1 - x0);
    const h = Math.max(1, y1 - y0);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
          const u = (x - x0) / w - 0.5;
          const v = (y - y0) / h - 0.5;
          // Distance to closest edge for razor-crisp folded paper crease bevel!
          let minD = 999;
          for (let e = 0; e < pts.length; e++) {
            const p1 = pts[e], p2 = pts[(e + 1) % pts.length];
            const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
            const len2 = dx * dx + dy * dy || 1;
            const pr = clamp(((x - p1[0]) * dx + (y - p1[1]) * dy) / len2, 0, 1);
            const dist = Math.hypot(x - (p1[0] + pr * dx), y - (p1[1] + pr * dy));
            if (dist < minD) minD = dist;
          }
          let lv = baseVal + u * gradX + v * gradY + washi(x, y);
          if (minD < 1.2) lv += baseVal > 0.45 ? 0.16 : -0.10; // sharp paper crease rim
          const i = y * N + x;
          tmp[i] = pick(paper, lv, x, y, 0.38);
          occ[i] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 30) + 30) % 30;
    // Playful jump cycle: 0..9 crouch compression, 10..23 lively spring jump arc, 24..29 landing settle!
    let crouch = 0, airY = 0, extend = 0, tilt = 0;
    if (t < 10) {
      const f = Math.sin((t / 10) * Math.PI);
      crouch = f * 1.0;
      tilt = f * 0.08;
    } else if (t < 24) {
      const f = (t - 10) / 14;
      airY = Math.sin(f * Math.PI) * 28;
      extend = Math.sin(f * Math.PI) * 1.0;
      tilt = (0.5 - f) * -0.22;
    } else {
      const f = Math.sin(((t - 24) / 6) * Math.PI);
      crouch = f * 0.42;
    }

    const baseX = 84;
    const baseY = 98 + Math.round(crouch * 7 - airY);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function xf(px, py) {
      const dx = px - baseX, dy = py - baseY;
      return [baseX + dx * ca - dy * sa, baseY + dx * sa + dy * ca];
    }

    tmp.fill(0); occ.fill(0);

    // 0. Sleeker dithered soft shadow ellipse on the ground beneath jumping frog!
    const shScale = clamp(1 - airY / 42, 0.36, 1.0);
    const shRx = Math.round(48 * shScale);
    const shRy = Math.round(5.2 * shScale);
    out.fill(0);
    for (let y = 121 - shRy; y <= 121 + shRy; y++) {
      for (let x = baseX - shRx; x <= baseX + shRx; x++) {
        const sd = Math.hypot((x - baseX) / shRx, (y - 121) / shRy);
        if (sd <= 0.72 || (sd <= 1.0 && bayer(x, y) > (sd - 0.72) * 3.2)) {
          out[y * N + x] = sd < 0.65 ? outD : outM;
        }
      }
    }

    // Coordinates relative to crouch / midair extension (facing RIGHT!)
    const ex = extend * 14;
    const cr = crouch * 8;

    // 1. Far-side hind leg silhouette peeking behind body
    poly([xf(48, 86 + cr), xf(34 - ex * 0.7, 102 + ex * 0.5), xf(52, 108 + cr * 0.3)], 0.24, -0.08, -0.10);

    // 2. Front folded paper foreleg (pointing forward-right down!)
    poly([xf(104, 86 + cr * 0.6), xf(124, 114 - ex * 0.4), xf(113, 116 - ex * 0.3), xf(94, 92 + cr * 0.6)], 0.46, 0.10, -0.18);
    poly([xf(124, 114 - ex * 0.4), xf(135, 115 - ex * 0.4), xf(114, 118 - ex * 0.3)], 0.30, 0.08, -0.08);

    // 3. Accordion Z-folded jumping hind leg (crisp triangular paper pleats!)
    const kneeX = 46 - cr * 0.8 - ex * 0.8;
    const kneeY = 82 + cr * 0.8 + ex * 0.3;
    const ankleX = 32 - cr * 0.4 - ex * 1.4;
    const ankleY = 104 + cr * 0.4 + ex * 1.0;
    const footX = 50 - ex * 0.6;
    const footY = 114 + ex * 0.3;

    // Lower thigh pleat (dark jade underside)
    poly([xf(60, 86 + cr * 0.7), xf(kneeX, kneeY), xf(ankleX, ankleY), xf(58, 98 + cr * 0.6)], 0.28, -0.10, -0.18);
    // Upper shin accordion pleat (bright emerald catching light!)
    poly([xf(68, 72 + cr * 0.8), xf(kneeX, kneeY), xf(58, 96 + cr * 0.6)], 0.58, 0.12, -0.22);
    // Tucked foot blade triangle
    poly([xf(ankleX, ankleY), xf(footX, footY), xf(footX + 18, footY - 2), xf(ankleX + 8, ankleY + 4)], 0.42, 0.12, -0.14);

    // 4. Main Origami Frog Faceted Torso & Pointed Snout (facing right!)
    // Shaded underside belly wedge
    poly([xf(48, 86 + cr * 0.7), xf(106, 94 + cr * 0.5), xf(130, 79 + cr * 0.3), xf(64, 70 + cr * 0.8)], 0.32, 0.14, -0.20);
    // Mid right flank diamond facet
    poly([xf(62, 66 + cr * 0.9), xf(110, 72 + cr * 0.5), xf(138, 66 + cr * 0.3), xf(106, 94 + cr * 0.5)], 0.54, 0.14, -0.20);
    // Bright sunlit upper back dorsal ridge triangle (hero top facet!)
    poly([xf(48, 84 + cr * 0.8), xf(90, 51 + cr * 1.1), xf(138, 66 + cr * 0.3), xf(104, 70 + cr * 0.6)], 0.78, -0.16, -0.26);
    // Center spine sharp ridge facet highlight sloping left
    poly([xf(48, 84 + cr * 0.8), xf(90, 51 + cr * 1.1), xf(70, 74 + cr * 0.8)], 0.64, 0.14, -0.18);
    // Front snout folded bevel cap
    poly([xf(90, 51 + cr * 1.1), xf(118, 55 + cr * 0.6), xf(138, 66 + cr * 0.3), xf(104, 70 + cr * 0.6)], 0.88, -0.12, -0.16);

    // Crisp tiny folded dark origami eye dot peeking cleanly on right snout slope!
    const [ex0, ey0] = xf(114, 62 + cr * 0.5);
    const eix = Math.round(ex0), eiy = Math.round(ey0);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5 && occ[(eiy + dy) * N + eix + dx]) {
          tmp[(eiy + dy) * N + eix + dx] = outD;
        }
      }
    }
    tmp[(eiy - 1) * N + eix - 1] = paper[8];

    // Apply crisp selective dark-forest outline over ground shadow
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) {
          out[i] = tmp[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = y > 96 || x > 116 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_jumping_frog_hi;
},
function(){
const parry_timing_spark_ui_hi = (() => {
  // ジャスト防御の交差盾剣UI　12fps・24コマ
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Royal enameled cobalt shield, brushed steel blade, aged gold hilt, dazzling parry sparks
  const shield = R("#0f2459", "#173885", "#2252b5", "#3272e0", "#4f95f7", "#80baff", "#b8dcff");
  const steel = R("#293447", "#43536e", "#657999", "#8ea3c2", "#b8cae3", "#dce6f5", "#f2f6fc", "#ffffff");
  const gold = R("#4d2a0d", "#804914", "#b56e1c", "#de9a2c", "#f5c547", "#ffe478", "#fff7c2");
  const spark = R("#c44a12", "#eb761a", "#ffa62b", "#ffd34d", "#fff09e", "#ffffff");
  const grip = R("#2e1812", "#4f2a1c", "#754128", "#9e5c36");
  const outD = hex("#131a2e");
  const outG = hex("#592b0c");

  const tmp = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    tmp[y * N + x] = c; occ[y * N + x] = 1;
  }

  // Draw crisp larger kite/heater shield on left-center (cx=58, cy=84)
  function drawShield(ox, oy) {
    for (let y = oy - 56; y <= oy + 62; y++) {
      for (let x = ox - 46; x <= ox + 46; x++) {
        const dx = x - ox, dy = y - oy;
        const ny = (dy + 48) / 104;
        if (ny < 0 || ny > 1) continue;
        const topDip = -Math.abs(dx) * 0.14;
        if (dy < -48 + topDip) continue;
        const hw = ny < 0.36 ? 39 : 39 * Math.pow(1 - (ny - 0.36) / 0.64, 0.78);
        if (Math.abs(dx) > hw) continue;

        const edgeDist = Math.min(hw - Math.abs(dx), dy - (-48 + topDip));
        if (edgeDist < 6.5) {
          let sv = 0.55 - (dx / 40) * 0.30 - (dy / 56) * 0.22;
          if (edgeDist < 2.3) sv += 0.24;
          if (edgeDist > 4.9) sv -= 0.22;
          setPx(x, y, pick(steel, sv, x, y, 0.35));
        } else if (edgeDist < 8.4) {
          // Thin royal gold inner crest trim line framing blue enamel!
          setPx(x, y, pick(gold, 0.66 - (dx / 40) * 0.25 - (dy / 56) * 0.18, x, y, 0.25));
        } else {
          const sideLight = dx < 0 ? 0.20 : -0.14;
          let bv = 0.46 + sideLight - (dy / 64) * 0.22 - (Math.abs(dx) / 40) * 0.10;
          if (Math.abs(dx) < 2.2) bv += dx < 0 ? 0.26 : -0.16;
          if (edgeDist < 10.6) bv -= 0.16;
          if (dx > 14 && dy > -18 && dy < 18) bv += 0.20 * (1 - Math.abs(dy) / 18);
          setPx(x, y, pick(shield, bv, x, y, 0.42));
        }
      }
    }
    for (const [rx, ry] of [[-30,-39], [30,-39], [-35,-4], [35,-4], [-21,26], [21,26], [0,49]]) {
      setPx(ox + rx, oy + ry, steel[6]);
      setPx(ox + rx + 1, oy + ry + 1, steel[0]);
    }
  }

  // Draw sharp diagonal steel sword slashing down from upper-right to lower-left right into shield clash!
  function drawSword(ox, oy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 16; y < N - 16; y++) {
      for (let x = 36; x < N - 12; x++) {
        const dx = x - ox, dy = y - oy;
        // Sword local coords: v along blade (negative=blade tip up-right, positive=hilt down-left!)
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;

        // Blade (v from -62 tip up to +14 crossguard)
        if (v >= -62 && v <= 14) {
          const bw = v < -44 ? ((v + 62) / 18) * 8.5 : 8.5;
          if (Math.abs(u) <= bw) {
            // Crisp two-tone diamond beveled steel sword blade with fuller groove!
            let sv = u < 0 ? 0.80 - (v + 62) / 180 : 0.36 - (v + 62) / 220;
            if (Math.abs(u) < 1.2 && v > -46 && v < 8) sv -= 0.20;
            if (Math.abs(u) > bw - 1.5 && u < 0) sv = 1.0;
            setPx(x, y, pick(steel, sv, x, y, 0.28));
            continue;
          }
        }
        // Ornate Gold Crossguard (v=13..20, wide bevel bar!)
        if (v >= 13 && v <= 20 && Math.abs(u) <= 19) {
          const tipFlare = Math.abs(u) > 15 ? 0.16 : 0;
          const gv = 0.62 - (v - 13) / 7 * 0.36 - (u / 20) * 0.16 + tipFlare;
          setPx(x, y, pick(gold, gv, x, y, 0.32));
          continue;
        }
        // Leather-wrapped Hilt Grip (v=20..38)
        if (v >= 20 && v <= 38 && Math.abs(u) <= 4.8) {
          const wrap = (Math.floor(v / 3) % 2 === 0) ? 0.14 : -0.10;
          setPx(x, y, pick(grip, 0.56 - (u / 5) * 0.28 + wrap, x, y, 0.3));
          continue;
        }
        // Faceted Gold Pommel Jewel (v=38..46)
        if (v >= 37 && v <= 46 && Math.hypot(u / 6.2, (v - 41.5) / 5.2) <= 1.0) {
          const pv = 0.72 - (u / 7) * 0.28 - ((v - 41) / 6) * 0.25;
          setPx(x, y, pick(gold, pv, x, y, 0.25));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    // Clash impact hits strongly on frame 4..10 with snappy recoil shake & huge burst spark!
    const f = t / 24;
    const hit = f < 0.18 ? f / 0.18 : Math.pow(1 - (f - 0.18) / 0.82, 1.5);
    const jolt = t >= 2 && t <= 7 ? ((t & 1) ? -2 : 2) : 0;

    tmp.fill(0); occ.fill(0);

    // Shield left-center slightly knocked left on clash
    drawShield(58 - Math.round(hit * 3) + jolt, 85);
    // Steel sword slashing into upper-right rim of shield
    drawSword(99 + Math.round(hit * 2) - jolt, 96, -0.78 + hit * 0.08);

    // Apply crisp selective dark-navy outline before drawing blinding golden parry clash burst!
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (occ[i]) {
          out[i] = tmp[i];
          continue;
        }
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          out[i] = outD;
        }
      }
    }

    // Dazzling Golden Star Parry Spark exploding right at clash point (88, 79)!
    const sx = 88, sy = 79;
    const burstR = Math.round(16 + hit * 32);
    // Outer jagged impact burst with warm amber rim outline
    for (let y = sy - burstR; y <= sy + burstR; y++) {
      for (let x = sx - burstR; x <= sx + burstR; x++) {
        if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) continue;
        const dx = x - sx, dy = y - sy;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const star4 = Math.pow(Math.abs(Math.cos(ang * 2)), 7);
        const star8 = Math.pow(Math.abs(Math.cos(ang * 4 + 0.39)), 12);
        const reach = (5 + hit * 7) + star4 * (12 + hit * 18) + star8 * (6 + hit * 9);
        if (d <= reach) {
          const norm = 1 - d / (reach + 0.01);
          const v = clamp(norm * 1.15 + (d < 6 ? 0.5 : 0), 0, 1);
          if (norm < 0.14 && d > 8) out[y * N + x] = outG;
          else out[y * N + x] = pick(spark, v, x, y, 0.25);
        }
      }
    }

    // Extra flying sharp diamond sparks erupting radially outward!
    const sparkAngles = [-2.5, -1.8, -0.9, -0.2, 0.55, 1.35, 2.25, 2.9];
    for (let k = 0; k < sparkAngles.length; k++) {
      const a = sparkAngles[k] + (k % 2 ? 0.06 : -0.06);
      const dist = 16 + ((t * 2.2 + k * 7) % 34);
      const px = Math.round(sx + Math.cos(a) * dist);
      const py = Math.round(sy + Math.sin(a) * dist);
      if (px >= 5 && px < N - 5 && py >= 5 && py < N - 5) {
        const size = dist < 34 ? 2 : 1;
        out[py * N + px] = spark[5];
        if (size >= 2) {
          out[(py - 1) * N + px] = spark[4];
          out[(py + 1) * N + px] = spark[3];
          out[py * N + px - 1] = spark[4];
          out[py * N + px + 1] = spark[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parry_timing_spark_ui_hi;
},
function(){
const wax_seal_bead_jar_hi = (() => {
  // 色とりどりの封蝋ワックス粒瓶　12fps・46コマ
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
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.42) {
    const i = Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Porous cork, braided twine, crisp opaque glass highlights, and jewel-toned octagonal wax beads!
  const cork = R("#3d2211", "#61381c", "#875129", "#b0713c", "#d19358", "#eab982");
  const twine = R("#4d321c", "#7a5330", "#aa7a4a", "#d6aa73", "#f0d3a5");
  const glass = R("#485d78", "#6d88a8", "#9cb7d4", "#cce0f2", "#eaf4fc", "#ffffff");
  const jarBack = R("#1a1624", "#292338", "#3b354f", "#514a6b");
  const beadRed = R("#4a0c18", "#7d1424", "#b52130", "#e33d45", "#f77c77", "#ffd0cc");
  const beadGold = R("#543108", "#8c560d", "#c78516", "#f0b726", "#ffdf66", "#fff7cc");
  const beadGrn = R("#0e3824", "#175e38", "#238a4e", "#36b865", "#72de8e", "#c2f7cc");
  const beadRamps = [beadRed, beadGold, beadGrn];
  const outD = hex("#181321");
  const outG = hex("#364861");

  // Deterministic packed cluster of crisp octagonal wax seal beads filling wider jar (~80% occ!)
  const beads = [];
  const rows = [
    { y: 127, n: 6, rx: 35 },
    { y: 115, n: 7, rx: 42 },
    { y: 102, n: 8, rx: 46 },
    { y: 89,  n: 8, rx: 44 },
    { y: 76,  n: 7, rx: 39 },
    { y: 64,  n: 5, rx: 28 }
  ];
  let bIdx = 0;
  for (let r = 0; r < rows.length; r++) {
    const rw = rows[r];
    for (let k = 0; k < rw.n; k++) {
      const u = rw.n > 1 ? (k / (rw.n - 1)) * 2 - 1 : 0;
      const jitterX = (hash2(bIdx, 13) - 0.5) * 4.2;
      const jitterY = (hash2(bIdx, 31) - 0.5) * 3.2;
      beads.push({
        x: 82 + u * rw.rx + jitterX,
        y: rw.y + jitterY,
        r: 7.2 + hash2(bIdx, 53) * 1.4,
        rot: hash2(bIdx, 71) * Math.PI,
        col: bIdx % 3
      });
      bIdx++;
    }
  }

  // Precompute upright jar sprite in local canvas buffer (rotated gently around bottom pivot!)
  const jar = new Uint32Array(N * N);
  const jOcc = new Uint8Array(N * N);
  function setJ(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= N - 3 || y >= N - 3) return;
    jar[y * N + x] = c; jOcc[y * N + x] = 1;
  }

  // 1. Porous textured cylindrical Cork Stopper (y=18..43)
  for (let y = 18; y <= 43; y++) {
    const t = (y - 18) / 25;
    const hw = 19 - t * 2.5;
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / hw;
      const pore = hash2(x, y) > 0.80 ? -0.26 : (hash2(x + 7, y + 3) - 0.5) * 0.14;
      let cv = 0.56 - u * 0.32 - t * 0.14 + pore;
      if (y < 21) cv += 0.22;
      if (y === 18 || y === 43) cv -= 0.12;
      setJ(x, y, pick(cork, cv, x, y, 0.42));
    }
  }

  // 2. Round glass jar belly (center 82, 95, radius 52x48) & flared neck rim (y=37..55)
  for (let y = 37; y <= 143; y++) {
    for (let x = 26; x <= 138; x++) {
      const dx = x - 82, dy = y - 95;
      const d = Math.hypot(dx / 52, dy / 47);
      const inBelly = d <= 1.0 && y > 50;
      const inNeck = y >= 37 && y <= 55 && Math.abs(dx) <= (y < 43 ? 23 : 20);
      if (!inBelly && !inNeck) continue;

      if (inNeck) {
        const u = dx / (y < 43 ? 23 : 20);
        let gv = 0.62 - u * 0.28 + (y < 42 ? 0.20 : 0);
        if (Math.abs(u) > 0.82) gv += 0.18;
        setJ(x, y, pick(glass, gv, x, y, 0.35));
      } else {
        const bv = 0.42 - d * 0.28 - (dx / 52) * 0.12;
        setJ(x, y, pick(jarBack, bv, x, y, 0.4));
      }
    }
  }

  // 3. Individual Glossy Octagonal Wax Seal Beads packed inside jar!
  for (const b of beads) {
    const ramp = beadRamps[b.col];
    const r = Math.ceil(b.r + 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const ca = Math.cos(b.rot), sa = Math.sin(b.rot);
        const rx = Math.abs(dx * ca + dy * sa);
        const ry = Math.abs(-dx * sa + dy * ca);
        const octD = Math.max(rx, ry, (rx + ry) * 0.72);
        if (octD > b.r) continue;
        const gx = b.x + dx, gy = b.y + dy;
        if (Math.hypot((gx - 82) / 47.0, (gy - 95) / 42.0) > 1.0) continue;

        let lv = 0.56 - (dx / b.r) * 0.28 - (dy / b.r) * 0.34;
        if (octD > b.r - 1.4) lv -= 0.28;
        else if (octD < b.r * 0.48) lv += 0.14;
        if (dx < -1.5 && dy < -1.5 && octD < b.r * 0.65) lv += 0.34;
        setJ(Math.round(gx), Math.round(gy), pick(ramp, lv, Math.round(gx), Math.round(gy), 0.32));
      }
    }
  }

  // 4. Braided Hemp Twine Cord wrapped cleanly around the glass neck + tiny tied knot loops!
  for (let y = 44; y <= 53; y++) {
    for (let x = 60; x <= 104; x++) {
      const u = (x - 82) / 22;
      const twist = 0.5 + 0.5 * Math.sin((x + y * 1.4) * 0.9);
      const tv = 0.28 + twist * 0.55 - Math.abs(u) * 0.18;
      setJ(x, y, pick(twine, tv, x, y, 0.28));
    }
  }
  for (let k = 0; k < 10; k++) {
    setJ(80 - Math.round(k * 0.4), 52 + k, twine[3]);
    setJ(84 + Math.round(k * 0.5), 52 + k, twine[2]);
  }
  setJ(82, 51, twine[4]); setJ(81, 50, twine[4]);

  // 5. Crisp OPAQUE Glass Specular Rim, Refraction Arc & Diagonal Reflection Ribbons (NO alpha!)
  for (let y = 50; y <= 142; y++) {
    for (let x = 28; x <= 136; x++) {
      const dx = x - 82, dy = y - 95;
      const d = Math.hypot(dx / 52, dy / 47);
      if (d > 1.0) continue;

      if (d > 0.91 && d <= 1.0) {
        const edgeV = dx < 0 ? 0.85 : dy > 22 ? 0.40 : 0.62;
        setJ(x, y, pick(glass, edgeV, x, y, 0.25));
      }
      if (dx < -12 && dy > -38 && dy < 18 && d > 0.68 && d < 0.84) {
        setJ(x, y, dy < -6 ? glass[5] : glass[4]);
      }
      if (dx > 25 && dy > -24 && dy < 20 && d > 0.78 && d < 0.85 && (bayer(x, y) > 0.35)) {
        setJ(x, y, glass[4]);
      }
      if (dy > 31 && d > 0.78 && d < 0.88 && Math.abs(dx) < 32) {
        setJ(x, y, glass[3]);
      }
    }
  }

  // Selective outline around upright jar sprite
  const sprite = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (jOcc[i]) {
        sprite[i] = jar[i];
        continue;
      }
      if (jOcc[i - 1] || jOcc[i + 1] || jOcc[i - N] || jOcc[i + N]) {
        sprite[i] = y > 98 ? outD : outG;
      }
    }
  }

  // Twinkling sparkles positioned across glossy glass & jewel beads
  const glints = [
    { x: 56, y: 74, t0: 4 },
    { x: 96, y: 90, t0: 17 },
    { x: 76, y: 112, t0: 30 },
    { x: 108, y: 78, t0: 40 }
  ];

  function drawStar(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) < r * 0.5 ? glass[5] : beadGold[5];
      if (cx + k >= 3 && cx + k < N - 3) out[cy * N + cx + k] = c;
      if (cy + k >= 3 && cy + k < N - 3) out[(cy + k) * N + cx] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    const phase = (t / 46) * Math.PI * 2;
    const ang = Math.sin(phase) * 0.088;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px0 = 82, py0 = 138;

    out.fill(0);

    // Crisp grounded shadow beneath tilted jar
    for (let y = 136; y <= 145; y++) {
      for (let x = 42; x <= 122; x++) {
        if (Math.hypot((x - 82) / 38, (y - 140) / 3.8) <= 1.0) {
          out[y * N + x] = outD;
        }
      }
    }

    // Rotate precomputed high-bit jar sprite cleanly with nearest-neighbor pixel precision
    for (let y = 10; y < N - 10; y++) {
      for (let x = 18; x < N - 18; x++) {
        const dx = x - px0, dy = y - py0;
        const sx = Math.round(px0 + dx * ca + dy * sa);
        const sy = Math.round(py0 - dx * sa + dy * ca);
        if (sx >= 2 && sx < N - 2 && sy >= 2 && sy < N - 2) {
          const c = sprite[sy * N + sx];
          if (c) out[y * N + x] = c;
        }
      }
    }

    // Dance crisp star sparkles over tilted wax beads & curved glass rim!
    for (const g of glints) {
      let dt = Math.abs(t - g.t0);
      if (dt > 23) dt = 46 - dt;
      const k = Math.max(0, 1 - dt / 5);
      if (k > 0.25) {
        const dx = g.x - px0, dy = g.y - py0;
        const gx = px0 + dx * ca - dy * sa;
        const gy = py0 + dx * sa + dy * ca;
        drawStar(gx, gy, Math.round(k * 5));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wax_seal_bead_jar_hi;
},
function(){
const baker_wire_rack_shelf_hi = (() => {
  // 鉄枠と木板のパン屋飾り棚　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const crestMask = new Uint8Array(N * N);
  const brassMask = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.65) {
    const idx = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[idx];
  }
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

  const ironRamp = R("#141926", "#1e2436", "#2b344a", "#3c4761", "#505f7d", "#697b9c", "#899dbf", "#b0c4e0", "#dce8f5");
  const woodRamp = R("#381c11", "#522816", "#70381b", "#8f4b21", "#ad6028", "#c97932", "#de9441", "#edb15b", "#f7ce7d", "#fce6a8");
  const woodEdge = R("#2d150c", "#472213", "#643219", "#834520", "#a25929", "#c07335");
  const brassRamp = R("#45270c", "#6e4014", "#9c601c", "#c98528", "#e8ad40", "#f7d165", "#fff2a8");
  const ironOut = rgb("#0d101c");
  const woodOut = rgb("#24110b");
  const glintHi = rgb("#ffffff");
  const glintWarm = rgb("#fff4c4");
  const glintIce = rgb("#cce6ff");

  function setPx(x, y, c, isCrest = 0, isBrass = 0) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    base[i] = c;
    occ[i] = 1;
    if (isCrest) crestMask[i] = 1;
    if (isBrass) brassMask[i] = 1;
  }

  // Smooth quadratic Bezier distance helper for wrought-iron ribbons
  function drawCurveTube(pts, rFn, ramp, isCrest = 0, outCol = ironOut) {
    const samples = [];
    const steps = 48;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const seg = t * (pts.length - 1);
      const i = Math.min(pts.length - 2, Math.floor(seg));
      const f = seg - i;
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const f2 = f * f, f3 = f2 * f;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);
      samples.push([x, y, rFn(t)]);
    }
    // Pass 1: selective dark outline underneath
    for (const [cx, cy, rad] of samples) {
      const ro = rad + 1.15;
      for (let y = Math.floor(cy - ro); y <= Math.ceil(cy + ro); y++) {
        for (let x = Math.floor(cx - ro); x <= Math.ceil(cx + ro); x++) {
          if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
          const d = Math.hypot(x - cx, y - cy);
          if (d <= ro && !occ[y * N + x]) setPx(x, y, outCol, 0, 0);
        }
      }
    }
    // Pass 2: shaded cylindrical forged iron body
    for (let k = 0; k < samples.length; k++) {
      const [cx, cy, rad] = samples[k];
      const next = samples[Math.min(samples.length - 1, k + 1)];
      const prev = samples[Math.max(0, k - 1)];
      const tx = next[0] - prev[0], ty = next[1] - prev[1];
      const tlen = Math.hypot(tx, ty) || 1;
      const nx = -ty / tlen, ny = tx / tlen;
      for (let y = Math.floor(cy - rad - 0.5); y <= Math.ceil(cy + rad + 0.5); y++) {
        for (let x = Math.floor(cx - rad - 0.5); x <= Math.ceil(cx + rad + 0.5); x++) {
          if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const across = clamp((dx * nx + dy * ny) / Math.max(0.5, rad), -1, 1);
          const z = Math.sqrt(Math.max(0, 1 - (d / Math.max(0.5, rad)) ** 2));
          // Directional highlight from upper-left
          const lx = dx / Math.max(0.6, rad), ly = dy / Math.max(0.6, rad);
          const rim = clamp(0.45 - 0.42 * lx - 0.48 * ly + 0.44 * z + 0.16 * (1 - Math.abs(across)), 0, 1);
          const grain = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.10;
          setPx(x, y, pick(ramp, clamp(rim + grain, 0.04, 0.96), x, y, 0.55), isCrest, 0);
        }
      }
    }
  }

  function drawBall(cx, cy, r, ramp, isCrest = 0, isBrass = 0, outline = ironOut) {
    const ro = r + 1.1;
    for (let y = Math.floor(cy - ro); y <= Math.ceil(cy + ro); y++) {
      for (let x = Math.floor(cx - ro); x <= Math.ceil(cx + ro); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > ro) continue;
        if (d > r) {
          if (!occ[y * N + x]) setPx(x, y, outline, 0, 0);
        } else {
          const u = (x - cx) / r, v = (y - cy) / r;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = clamp(0.24 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), 0, 1);
          setPx(x, y, pick(ramp, l, x, y, 0.45), isCrest, isBrass);
        }
      }
    }
  }

  // Draw rear back-frame horizontal crossbars first (gives deep 3D parallax behind shelves)
  for (const yBar of [52, 83, 114, 137]) {
    for (let y = yBar - 2; y <= yBar + 2; y++) {
      for (let x = 28; x <= 136; x++) {
        const dy = (y - yBar) / 2.2;
        const l = clamp(0.26 - dy * 0.25 - Math.abs(x - 82) / 140 * 0.14, 0.08, 0.65);
        setPx(x, y, pick(ironRamp, l, x, y, 0.4), 0, 0);
      }
    }
  }

  // Subtle decorative X-bracing behind middle & lower shelves
  for (const [ya, yb] of [[56, 86], [89, 118]]) {
    drawCurveTube([[34, ya], [58, (ya + yb) * 0.5], [82, yb]], () => 1.5, ironRamp.slice(0, 6), 0);
    drawCurveTube([[130, ya], [106, (ya + yb) * 0.5], [82, yb]], () => 1.5, ironRamp.slice(0, 6), 0);
    drawCurveTube([[34, yb], [58, (ya + yb) * 0.5], [82, ya]], () => 1.5, ironRamp.slice(0, 6), 0);
    drawCurveTube([[130, yb], [106, (ya + yb) * 0.5], [82, ya]], () => 1.5, ironRamp.slice(0, 6), 0);
    drawBall(82, (ya + yb) * 0.5, 3.0, brassRamp, 0, 1);
  }

  // Rear upright wrought-iron posts (subtle recessed shadow tone)
  for (const px of [33, 131]) {
    for (let y = 44; y <= 138; y++) {
      for (let x = px - 2; x <= px + 2; x++) {
        const u = (x - px) / 2.2;
        const l = clamp(0.18 + 0.26 * Math.cos((u + 0.3) * 1.4), 0.06, 0.50);
        setPx(x, y, pick(ironRamp, l, x, y, 0.4), 0, 0);
      }
    }
  }

  // Symmetrical arched wrought-iron side frames + sweeping ornate top crest (y=19..145)
  // Upper crown arch connecting left post to peak at (82, 23) to right post
  drawCurveTube([[26, 53], [32, 37], [51, 29], [68, 26], [82, 22]], (t) => 2.5 + 0.8 * Math.sin(t * Math.PI), ironRamp, 1);
  drawCurveTube([[138, 53], [132, 37], [113, 29], [96, 26], [82, 22]], (t) => 2.5 + 0.8 * Math.sin(t * Math.PI), ironRamp, 1);

  // Inner scalloped arch under crest
  drawCurveTube([[30, 52], [44, 41], [63, 38], [82, 33]], (t) => 2.0 + 0.4 * Math.sin(t * Math.PI), ironRamp, 1);
  drawCurveTube([[134, 52], [120, 41], [101, 38], [82, 33]], (t) => 2.0 + 0.4 * Math.sin(t * Math.PI), ironRamp, 1);

  // Ornate central crest arabesque fleur finial (82, 14..38)
  drawCurveTube([[82, 39], [82, 26], [82, 16]], (t) => 2.6 - 0.8 * t, ironRamp, 1);
  drawCurveTube([[82, 29], [74, 24], [69, 30], [74, 35]], () => 1.85, ironRamp, 1);
  drawCurveTube([[82, 29], [90, 24], [95, 30], [90, 35]], () => 1.85, ironRamp, 1);
  drawCurveTube([[66, 36], [56, 32], [48, 39], [54, 45]], () => 1.65, ironRamp, 1);
  drawCurveTube([[98, 36], [108, 32], [116, 39], [110, 45]], () => 1.65, ironRamp, 1);
  drawCurveTube([[50, 43], [41, 45], [37, 51]], () => 1.5, ironRamp, 1);
  drawCurveTube([[114, 43], [123, 45], [127, 51]], () => 1.5, ironRamp, 1);

  // Small gilded finial pearls & brass diamond accent on crest
  drawBall(82, 15, 3.2, brassRamp, 1, 1);
  drawBall(82, 30, 3.6, brassRamp, 1, 1);
  drawBall(69, 29, 2.2, ironRamp, 1, 0);
  drawBall(95, 29, 2.2, ironRamp, 1, 0);
  drawBall(48, 39, 2.1, ironRamp, 1, 0);
  drawBall(116, 39, 2.1, ironRamp, 1, 0);

  // Vertical curved side frame posts flaring slightly near the base into scroll feet
  drawCurveTube([[26, 51], [24, 78], [23, 108], [21, 128], [16, 138], [22, 144], [30, 140]], (t) => 2.8 + (t > 0.72 ? 0.6 : 0), ironRamp, 0);
  drawCurveTube([[138, 51], [140, 78], [141, 108], [143, 128], [148, 138], [142, 144], [134, 140]], (t) => 2.8 + (t > 0.72 ? 0.6 : 0), ironRamp, 0);

  // Inner decorative scrolled brackets along both left and right sides
  for (const [ya, yb] of [[56, 86], [88, 118]]) {
    drawCurveTube([[25, ya + 2], [18, (ya + yb) * 0.5], [24, yb - 2]], () => 1.75, ironRamp, 0);
    drawCurveTube([[139, ya + 2], [146, (ya + yb) * 0.5], [140, yb - 2]], () => 1.75, ironRamp, 0);
  }
  // Curved feet curls under bottom shelf
  drawCurveTube([[26, 136], [42, 143], [58, 137]], () => 2.0, ironRamp, 0);
  drawCurveTube([[138, 136], [122, 143], [106, 137]], () => 2.0, ironRamp, 0);
  drawBall(22, 143, 3.0, ironRamp, 0, 0);
  drawBall(142, 143, 3.0, ironRamp, 0, 0);

  // Three warm beveled oak plank shelves (oblique subtle perspective: sunlit top deck + thick front lip)
  const shelves = [
    { topY: 50, deckH: 10, lipH: 7, x0: 25, x1: 139, inset: 5 },
    { topY: 81, deckH: 11, lipH: 7, x0: 23, x1: 141, inset: 6 },
    { topY: 113, deckH: 12, lipH: 8, x0: 21, x1: 143, inset: 7 }
  ];

  for (const s of shelves) {
    const botY = s.topY + s.deckH + s.lipH;
    // Ambient occlusion dark band directly beneath each shelf on inner posts/back
    for (let y = botY + 1; y <= botY + 5; y++) {
      const fade = 1 - (y - botY) / 5.5;
      for (let x = s.x0 + 2; x <= s.x1 - 2; x++) {
        const i = y * N + x;
        if (occ[i] && fade > 0.35 && !crestMask[i]) {
          base[i] = ironRamp[0];
        }
      }
    }

    // Top oak plank deck (trapezoid narrowing toward back)
    for (let y = s.topY; y < s.topY + s.deckH; y++) {
      const v = (y - s.topY) / (s.deckH - 1);
      const lx = Math.round(s.x0 + s.inset * (1 - v));
      const rx = Math.round(s.x1 - s.inset * (1 - v));
      for (let x = lx; x <= rx; x++) {
        if (y === s.topY || x === lx || x === rx) {
          setPx(x, y, woodOut, 0, 0);
          continue;
        }
        const grain = Math.sin((y - s.topY) * 1.4 + snoise(x * 0.08, y * 0.25) * 4.2) * 0.12;
        const seam = Math.abs(v - 0.50) < 0.07 ? -0.18 : 0; // two joined planks
        const knot = Math.exp(-(((x - (s.topY === 50 ? 60 : s.topY === 81 ? 102 : 48)) ** 2) / 36 + ((y - (s.topY + 5)) ** 2) / 6)) * -0.22;
        const lit = 0.58 + 0.22 * v - 0.12 * Math.abs((x - 82) / 62) + grain + seam + knot;
        const bevel = v > 0.84 ? 0.14 : v < 0.14 ? -0.16 : 0;
        setPx(x, y, pick(woodRamp, clamp(lit + bevel, 0.12, 0.96), x, y, 0.55), 0, 0);
      }
    }

    // Thick front wood lip fascia with sunlit top chamfer, curved woodgrain, and warm underside shadow
    for (let y = s.topY + s.deckH; y <= botY; y++) {
      const v = (y - (s.topY + s.deckH)) / s.lipH;
      for (let x = s.x0; x <= s.x1; x++) {
        if (x === s.x0 || x === s.x1 || y === botY) {
          setPx(x, y, woodOut, 0, 0);
          continue;
        }
        const grain = Math.sin(y * 1.9 + snoise(x * 0.09, y * 0.3) * 3.8) * 0.09;
        const bevelTop = v < 0.20 ? 0.18 : 0;
        const shadeBot = v > 0.72 ? -0.26 : 0;
        const endAO = Math.min(x - s.x0, s.x1 - x) < 5 ? -0.15 : 0;
        const l = 0.44 - v * 0.20 + bevelTop + shadeBot + grain + endAO + (x < 92 ? 0.06 : -0.05);
        setPx(x, y, pick(woodEdge, clamp(l, 0.08, 0.94), x, y, 0.5), 0, 0);
      }
    }

    // Front wrought-iron mounting straps wrapping shelf ends with gilded brass rivets!
    for (const bx of [s.x0 + 5, s.x1 - 5]) {
      for (let y = s.topY + s.deckH - 1; y <= botY + 1; y++) {
        for (let x = bx - 2; x <= bx + 2; x++) {
          const isEdge = x === bx - 2 || x === bx + 2 || y === s.topY + s.deckH - 1 || y === botY + 1;
          setPx(x, y, isEdge ? ironOut : pick(ironRamp, 0.35 + (bx - x) * 0.12 - (y - s.topY - s.deckH) * 0.04, x, y, 0.35), 0, 0);
        }
      }
      drawBall(bx, s.topY + s.deckH + s.lipH * 0.5, 1.8, brassRamp, 0, 1, ironOut);
    }

    // Tiny decorative front woodgrain notch ticks
    const midY = Math.round(s.topY + s.deckH + s.lipH * 0.5);
    setPx(82, midY - 1, woodRamp[0]);
    // Gentle bread-crumb / brushed warm brass shelf label plate centered on middle shelf
    if (s.topY === 81) {
      for (let y = midY - 2; y <= midY + 2; y++) {
        for (let x = 71; x <= 93; x++) {
          const border = x === 71 || x === 93 || y === midY - 2 || y === midY + 2;
          setPx(x, y, border ? ironOut : pick(brassRamp, 0.62 - (y - midY) * 0.16 - (x - 82) * 0.015, x, y, 0.3), 0, 1);
        }
      }
      setPx(74, midY, ironOut); setPx(90, midY, ironOut);
    }

    // Underside wrought-iron scroll brackets tucked beneath left/right shelf lips
    for (const side of [-1, 1]) {
      const xAnchor = side < 0 ? s.x0 + 8 : s.x1 - 8;
      drawCurveTube(
        [[xAnchor, botY + 1], [xAnchor - side * 4, botY + 5], [xAnchor - side * 1, botY + 8]],
        () => 1.3,
        ironRamp.slice(0, 6),
        0
      );
    }
  }

  // Gather crest pixels for fast traveling shimmer animation
  const crestCoords = [];
  for (let y = 10; y < 56; y++) {
    for (let x = 26; x < 138; x++) {
      const i = y * N + x;
      if (crestMask[i]) crestCoords.push(i, x, y);
    }
  }

  function putStar(buf, cx, cy, r, coreCol, haloCol) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const ad = Math.abs(d);
      const col = ad <= Math.max(1, r * 0.35) ? coreCol : haloCol;
      if (cx + d >= 6 && cx + d < N - 6 && cy >= 6 && cy < N - 6) buf[cy * N + cx + d] = col;
      if (cy + d >= 6 && cy + d < N - 6 && cx >= 6 && cx < N - 6) buf[(cy + d) * N + cx] = col;
    }
    if (r >= 4) {
      const k = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k) buf[(cy + dy) * N + cx + dx] = coreCol;
        }
      }
      if (r >= 6) {
        buf[(cy - 2) * N + cx - 2] = haloCol; buf[(cy - 2) * N + cx + 2] = haloCol;
        buf[(cy + 2) * N + cx - 2] = haloCol; buf[(cy + 2) * N + cx + 2] = haloCol;
      }
    }
  }

  function pulse(t, s, pk, rl, e) {
    return Math.max(0, Math.min(1, (t - s) / (pk - s), (e - t) / (e - rl)));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    // Traveling metallic sheen sweeping across top wrought-iron arabesque crest
    const sweepX = 20 + (t / PERIOD) * 140;
    for (let k = 0; k < crestCoords.length; k += 3) {
      const i = crestCoords[k], x = crestCoords[k + 1], y = crestCoords[k + 2];
      const dist = Math.abs(x + (y - 26) * 0.55 - sweepX);
      if (dist < 10) {
        out[i] = dist < 3.5 ? glintHi : dist < 6.5 ? glintIce : ironRamp[7];
      }
    }

    // Subtle glints on shelf brass plate traveling softly
    const plateSweep = 66 + ((t + 16) % PERIOD) / PERIOD * 34;
    if (plateSweep >= 71 && plateSweep <= 93) {
      const px = Math.round(plateSweep);
      for (let py = 89; py <= 91; py++) {
        const idx = py * N + px;
        if (brassMask[idx]) out[idx] = glintWarm;
      }
    }

    // Crisp twinkling stars crowning the arabesque crest peaks
    const p1 = pulse(t, 4, 11, 15, 24);
    const p2 = pulse(t, 20, 26, 30, 39);
    const p3 = pulse(t, 33, 38, 41, 47);
    if (p1 > 0.05) putStar(out, 82, 15, 2 + p1 * 7, glintHi, glintWarm);
    if (p2 > 0.05) putStar(out, 48, 39, 1.5 + p2 * 5.5, glintHi, glintIce);
    if (p3 > 0.05) putStar(out, 116, 39, 1.5 + p3 * 5, glintHi, glintWarm);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baker_wire_rack_shelf_hi;
},
function(){
const singapore_kaya_toast_hi = (() => {
  // 緑のジャムとバターのカヤトースト　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.6) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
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

  const plateRamp = R("#465d6b", "#637c8a", "#859eab", "#a8bec9", "#cadbe3", "#e2edf2", "#f5fafc");
  const plateBand = R("#2d756f", "#3e998f", "#5dc2b6", "#9ae0d8");
  const crustRamp = R("#3d180e", "#592412", "#783316", "#9c471b", "#bd5c22", "#d9752a", "#ec9638", "#f7b95c");
  const crumbRamp = R("#7a411a", "#9e5924", "#be7230", "#d9913f", "#edb259", "#f7cf79", "#fce6a8", "#fff5cc");
  const kayaRamp = R("#0d331d", "#144d2a", "#1e6e39", "#2a8f46", "#3eb058", "#60cc6d", "#8ee08d", "#c7f5bf");
  const butterRamp = R("#8c6a16", "#b88e22", "#dbb335", "#f0d054", "#fae482", "#fff4b8", "#fffce6");
  const steamRamp = R("#9fb8c7", "#c6dce6", "#eef7fc");
  const plateOut = rgb("#24333d");
  const toastOut = rgb("#33140b");
  const kayaOut = rgb("#092615");
  const butterOut = rgb("#694a0e");

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    base[i] = c; occ[i] = 1;
  }

  function polyFill(pts, shadeFn, outlineCol = null, target = base) {
    let minY = N, maxY = 0;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    const mask = new Uint8Array(N * N);
    const minYr = Math.max(6, Math.floor(minY)), maxYr = Math.min(N - 7, Math.ceil(maxY));
    for (let y = minYr; y <= maxYr; y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const lx = Math.max(6, Math.round(xs[i])), rx = Math.min(N - 7, Math.round(xs[i + 1]));
        for (let x = lx; x <= rx; x++) {
          const idx = y * N + x;
          mask[idx] = 1;
          target[idx] = shadeFn(x, y);
          occ[idx] = 1;
        }
      }
    }
    if (outlineCol) {
      for (let y = minYr - 1; y <= maxYr + 1; y++) {
        for (let x = 6; x < N - 6; x++) {
          const idx = y * N + x;
          if (!mask[idx] && (mask[idx - 1] || mask[idx + 1] || mask[idx - N] || mask[idx + N])) {
            target[idx] = outlineCol; occ[idx] = 1;
          }
        }
      }
    }
  }

  // 1) Oblique speckled ceramic cafe plate (kopitiam jade-rimmed porcelain!)
  const pCx = 83, pCy = 115, pRx = 66, pRy = 26;
  // Rim thickness underneath
  for (let y = pCy - pRy; y <= pCy + pRy + 8; y++) {
    for (let x = pCx - pRx - 2; x <= pCx + pRx + 2; x++) {
      const u = (x - pCx) / pRx, v = (y - (pCy + 5)) / pRy;
      const d = Math.hypot(u, v);
      if (d <= 1.03 && y >= pCy + 2) {
        if (d > 0.995) setPx(x, y, plateOut);
        else {
          const rimL = clamp(0.16 + 0.30 * (1 - d) - 0.14 * u, 0.04, 0.55);
          setPx(x, y, pick(plateRamp, rimL, x, y, 0.5));
        }
      }
    }
  }
  // Plate top bowl surface
  for (let y = pCy - pRy - 2; y <= pCy + pRy + 2; y++) {
    for (let x = pCx - pRx - 2; x <= pCx + pRx + 2; x++) {
      const u = (x - pCx) / pRx, v = (y - pCy) / pRy;
      const d = Math.hypot(u, v);
      if (d > 1.02) continue;
      if (d > 0.985) { setPx(x, y, plateOut); continue; }
      const well = d < 0.72;
      const rimBand = d > 0.85 && d < 0.92;
      const innerLine = d > 0.71 && d < 0.74;
      let col;
      if (rimBand) {
        col = pick(plateBand, clamp(0.45 - 0.32 * u - 0.30 * v, 0.08, 0.95), x, y, 0.4);
      } else if (innerLine) {
        col = plateBand[1];
      } else if (well) {
        // Concave well shading + soft cast contact shadow under sandwiches
        const sh = Math.hypot((x - 78) / 48, (y - 114) / 14) < 1.05 ? -0.34 : 0;
        const l = clamp(0.76 - 0.14 * (0.72 - d) + 0.12 * v - 0.10 * u + sh, 0.12, 0.96);
        col = pick(plateRamp, l, x, y, 0.55);
      } else {
        const l = clamp(0.82 - 0.25 * u - 0.22 * v, 0.22, 0.99);
        col = pick(plateRamp, l, x, y, 0.45);
      }
      // Subtle ceramic speckles on outer rim
      if (!well && !rimBand && hash2(x, y) > 0.975 && d < 0.96) col = plateRamp[1];
      setPx(x, y, col);
    }
  }

  // Helper to paint a toasted diagonal triangular sandwich stack
  function drawToastStack(opts) {
    const { apex, bl, br, kayaThick, butterBox, sliceH, isFront } = opts;
    const shift = (p, dx, dy) => [p[0] + dx, p[1] + dy];

    // Helper: crust/crumb edge slab between bottom face and top face
    function drawSlabSide(pA, pB, h, ramp, outC, shadeBias) {
      polyFill(
        [pA, pB, shift(pB, 0, h), shift(pA, 0, h)],
        (x, y) => {
          const t = (x - pA[0]) / Math.max(1, pB[0] - pA[0]);
          const ay = pA[1] + (pB[1] - pA[1]) * t;
          const v = (y - ay) / Math.max(1, h);
          const pore = snoise(x * 0.48, y * 0.48);
          const isCrust = (v < 0.12 || v > 0.88);
          const l = clamp(shadeBias + (1 - v) * 0.24 + (pore - 0.5) * 0.28 - (isCrust ? 0.28 : 0), 0.08, 0.95);
          return pick(isCrust ? crustRamp : ramp, l, x, y, 0.65);
        },
        outC
      );
    }

    // Bottom toasted bread slice
    const botTop = [apex, bl, br];
    const dyBot = sliceH + kayaThick + sliceH;
    drawSlabSide(shift(bl, 0, kayaThick + sliceH), shift(br, 0, kayaThick + sliceH), sliceH, crumbRamp, toastOut, isFront ? 0.34 : 0.24);
    if (isFront) {
      // Right diagonal crust wall on rear edge of bottom bread
      polyFill(
        [shift(apex, 0, kayaThick + sliceH), shift(br, 0, kayaThick + sliceH), shift(br, 0, dyBot), shift(apex, 0, dyBot)],
        (x, y) => pick(crustRamp, clamp(0.28 + snoise(x * 0.3, y * 0.3) * 0.30, 0.08, 0.72), x, y, 0.6),
        toastOut
      );
    }

    // Vivid emerald-jade KAYA JAM layer oozing generously with glossy rounded drops!
    const kTopL = shift(bl, 0, sliceH - 1);
    const kTopR = shift(br, 0, sliceH - 1);
    const kBotL = shift(bl, 0, sliceH + kayaThick + 1);
    const kBotR = shift(br, 0, sliceH + kayaThick + 1);
    polyFill(
      [kTopL, kTopR, kBotR, kBotL],
      (x, y) => {
        const t = (x - kTopL[0]) / Math.max(1, kTopR[0] - kTopL[0]);
        const ay = kTopL[1] + (kTopR[1] - kTopL[1]) * t;
        const v = (y - ay) / Math.max(1, kayaThick + 2);
        const bulge = Math.sin(v * Math.PI);
        const wave = Math.sin(t * Math.PI * 5 + 0.6) * 0.08;
        const l = clamp(0.28 + 0.56 * bulge + wave - (isFront ? 0 : 0.14), 0.10, 0.96);
        return pick(kayaRamp, l, x, y, 0.55);
      },
      kayaOut
    );
    // Cute rounded oozing jade kaya bead along front lip
    const dripX = Math.round(bl[0] + (br[0] - bl[0]) * (isFront ? 0.28 : 0.42));
    const dripY = Math.round(bl[1] + (br[1] - bl[1]) * (isFront ? 0.28 : 0.42) + sliceH + kayaThick + 2);
    for (let dy = -3; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 4, dy / 3.8);
        if (d <= 1.0) {
          setPx(dripX + dx, dripY + dy, d > 0.78 ? kayaOut : pick(kayaRamp, clamp(0.55 - dy * 0.14 - dx * 0.10, 0.18, 0.98), dripX + dx, dripY + dy, 0.4));
        }
      }
    }

    // Thick chilled glossy golden BUTTER slab peeking cleanly between kaya & top bread!
    if (butterBox) {
      const [bx0, by0, bx1, by1, bh] = butterBox;
      // Front face of butter
      polyFill(
        [[bx0, by0], [bx1, by1], [bx1, by1 + bh], [bx0, by0 + bh]],
        (x, y) => {
          const t = (x - bx0) / Math.max(1, bx1 - bx0);
          const ay = by0 + (by1 - by0) * t;
          const v = (y - ay) / Math.max(1, bh);
          const l = clamp(0.58 + 0.26 * (1 - v) - 0.10 * t, 0.24, 0.94);
          return pick(butterRamp, l, x, y, 0.45);
        },
        butterOut
      );
      // Sunlit beveled top face of butter slab protruding out!
      polyFill(
        [[bx0, by0], [bx1, by1], [bx1 - 5, by1 - 5], [bx0 - 5, by0 - 5]],
        (x, y) => pick(butterRamp, clamp(0.84 - (x - bx0) * 0.008 + (by0 - y) * 0.02, 0.52, 0.99), x, y, 0.35),
        butterOut
      );
    }

    // Top toasted bread slice vertical front edge (diagonal golden-crust cut face)
    drawSlabSide(bl, br, sliceH, crumbRamp, toastOut, isFront ? 0.46 : 0.34);
    if (isFront) {
      // Right diagonal toasted crust edge of upper slice
      polyFill(
        [apex, br, shift(br, 0, sliceH), shift(apex, 0, sliceH)],
        (x, y) => pick(crustRamp, clamp(0.40 + snoise(x * 0.35, y * 0.35) * 0.34 - (y - apex[1]) * 0.004, 0.12, 0.85), x, y, 0.6),
        toastOut
      );
    }

    // Top triangular toasted bread face with crisp caramelized crust frame & dappled grill marks!
    polyFill(
      botTop,
      (x, y) => {
        // Compute signed distance inward from each edge of triangle for natural dark crust border
        function edgeDist(a, b) {
          const dx = b[0] - a[0], dy = b[1] - a[1];
          const len = Math.hypot(dx, dy) || 1;
          return Math.abs((x - a[0]) * dy - (y - a[1]) * dx) / len;
        }
        const d1 = edgeDist(apex, bl), d2 = edgeDist(bl, br), d3 = edgeDist(br, apex);
        const minE = Math.min(d1, d2, d3);
        const nToast = snoise(x * 0.16, y * 0.16);
        const fine = hash2(x, y);
        const pore = snoise(x * 0.42 + 4.1, y * 0.42 - 1.3);
        // Dark brown rounded crust frame on the outer two bread edges (not the diagonal cut edge bl->br)
        const isOuterCrust = (d1 < 6.5 || d3 < 6.5);
        if (isOuterCrust) {
          const edgeV = Math.min(d1, d3) / 6.5;
          const cl = clamp(0.28 + 0.56 * edgeV + (nToast - 0.5) * 0.25 + (fine > 0.9 ? -0.15 : 0), 0.08, 0.96);
          return pick(crustRamp, cl, x, y, 0.65);
        }
        // Toasted golden interior with appetizing diagonal pan-grill char patches & bread pores!
        const grill = Math.pow(Math.max(0, Math.sin((x + y * 0.65) * 0.17)), 2.2) * 0.22;
        const blister = pore > 0.72 ? -0.22 : (pore < 0.22 ? 0.10 : 0);
        const edgeGlow = minE < 9 ? 0.06 : 0;
        const l = clamp(0.76 - grill - (nToast > 0.6 ? 0.18 : 0) + blister + edgeGlow + (isFront ? 0.04 : -0.08), 0.14, 0.96);
        return pick(crumbRamp, l, x, y, 0.6);
      },
      toastOut
    );
  }

  // Rear triangle stack (slightly higher, tucked behind right)
  drawToastStack({
    apex: [98, 52],
    bl: [66, 81],
    br: [137, 89],
    sliceH: 8,
    kayaThick: 7,
    butterBox: [96, 94, 126, 97, 8],
    isFront: false
  });

  // Prominent foreground triangle stack (showing lush emerald kaya & thick butter pat!)
  drawToastStack({
    apex: [60, 56],
    bl: [24, 96],
    br: [108, 108],
    sliceH: 9,
    kayaThick: 8,
    butterBox: [54, 110, 92, 115, 9],
    isFront: true
  });

  // Cute toasted bread crumbs scattered organically on the ceramic plate rim
  const crumbs = [[44, 127], [47, 129], [52, 126], [107, 124], [114, 122], [119, 125], [123, 120]];
  for (const [cx, cy] of crumbs) {
    setPx(cx, cy, crustRamp[5]);
    setPx(cx + 1, cy, crumbRamp[4]);
    setPx(cx, cy + 1, crustRamp[2]);
  }

  // Crisp glossy specular streak helper on butter for animation
  function butterGlint(buf, phase) {
    const xBase = 53 + phase * 42;
    for (let dy = 0; dy <= 10; dy++) {
      const gx = Math.round(xBase - dy * 0.45);
      const gy = Math.round(109 + dy);
      if (gx >= 55 && gx <= 90 && gy >= 109 && gy <= 122) {
        buf[gy * N + gx] = butterRamp[6];
        if (gx + 1 <= 90) buf[gy * N + gx + 1] = butterRamp[5];
      }
    }
  }

  function putStar(buf, cx, cy, r, c1, c2) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 1) return;
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) <= 1 ? c1 : c2;
      if (cx + d >= 6 && cx + d < N - 6) buf[cy * N + cx + d] = col;
      if (cy + d >= 6 && cy + d < N - 6) buf[(cy + d) * N + cx] = col;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    // Three graceful curling warm steam wisps ascending smoothly above the toast
    const steamSpecs = [
      { bx: 53, by: 54, h: 36, off: 0, w: 3.1 },
      { bx: 84, by: 48, h: 40, off: 16, w: 3.6 },
      { bx: 115, by: 56, h: 34, off: 32, w: 2.9 }
    ];
    for (const s of steamSpecs) {
      const prog = ((t + s.off) % PERIOD) / PERIOD; // 0..1 continuous loop
      // Fade in & fade out gracefully by tapering length & thickness
      const env = Math.sin(prog * Math.PI);
      if (env < 0.08) continue;
      const yCur = s.by - prog * s.h;
      const tailLen = 10 + 12 * env;
      const steps = 22;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps; // 0 bottom tail -> 1 top head
        const y = yCur + (1 - f) * tailLen;
        if (y < 10 || y > s.by + 2) continue;
        const x = s.bx + Math.sin((y * 0.14) + prog * Math.PI * 2 + s.off) * 4.8;
        const rad = s.w * env * Math.sin(f * Math.PI);
        if (rad < 0.55) continue;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= rad) {
              const rx = Math.round(x + dx), ry = Math.round(y + dy);
              if (rx < 8 || ry < 8 || rx >= N - 8 || ry >= N - 8) continue;
              const idx = ry * N + rx;
              // Crisper white inner ribbon with subtle cool-slate edge pixel so wisps pop on light backgrounds
              out[idx] = d < rad * 0.45 ? steamRamp[2] : (d < rad * 0.78 ? steamRamp[1] : steamRamp[0]);
            }
          }
        }
      }
    }

    // Glossy traveling sheen sweeping across the thick butter slab
    const sheenPhase = ((t % 24) / 24);
    if (t < 24) butterGlint(out, sheenPhase);

    // Subtle sparkle glints on glossy jade kaya & butter corner
    const pB = Math.max(0, Math.min(1, (t - 8) / 5, (20 - t) / 5));
    if (pB > 0.1) putStar(out, 61, 113, 1 + pB * 4.5, butterRamp[6], butterRamp[4]);
    const pK = Math.max(0, Math.min(1, (t - 28) / 5, (40 - t) / 5));
    if (pK > 0.1) putStar(out, 46, 114, 1 + pK * 3.8, kayaRamp[7], kayaRamp[5]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return singapore_kaya_toast_hi;
},
function(){
const clockmaker_gable_shop_hi = (() => {
  // 大きな歯車看板の時計修理店　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.6) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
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

  const stuccoRamp = R("#5e4638", "#7d604b", "#9e7f63", "#bf9f7c", "#d9bc96", "#ebd4b0", "#f6e7c8", "#fcf4e0");
  const roofRamp = R("#3d1014", "#5c181d", "#7d2224", "#a1302a", "#c24333", "#dc5e41", "#ed7f56", "#f7a879");
  const woodRamp = R("#2e1810", "#4a2718", "#693820", "#8c4e2b", "#ad6738", "#cc8549", "#e3a664");
  const stoneRamp = R("#2e2c36", "#45414f", "#5e5a6b", "#7a7587", "#9994a6", "#bab6c7", "#dad7e3");
  const winRamp = R("#7a3c0c", "#ad5e10", "#d9891c", "#f2b638", "#ffe070", "#fff7c7");
  const brassRamp = R("#3b2009", "#633810", "#8f5416", "#ba7520", "#de992d", "#f5be42", "#ffdd6b", "#fff5b8");
  const smokeRamp = R("#a3aab8", "#c9d0de", "#ebeff7");
  const houseOut = rgb("#2a1614");
  const gearOut = rgb("#331a08");

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    const i = y * N + x;
    base[i] = c; occ[i] = 1;
  }

  // 1) Stone Chimney on left slope (x=38..56, y=28..64)
  for (let y = 29; y <= 65; y++) {
    for (let x = 39; x <= 56; x++) {
      const cap = y <= 35;
      const lx = cap ? 36 : 39, rx = cap ? 59 : 56;
      if (x < lx || x > rx) continue;
      if (y === 29 || y === 35 || x === lx || x === rx) {
        setPx(x, y, houseOut); continue;
      }
      if (cap) {
        setPx(x, y, pick(stoneRamp, clamp(0.76 - (y - 29) * 0.08 - (x - 36) * 0.015, 0.2, 0.96), x, y, 0.5));
      } else {
        const row = Math.floor((y - 36) / 6);
        const off = (row & 1) * 5;
        const mortar = ((y - 36) % 6 === 0) || ((x + off) % 9 === 0);
        const shade = mortar ? 0.14 : clamp(0.45 + snoise(x * 0.25, y * 0.25) * 0.32 - (x - 39) * 0.018, 0.22, 0.85);
        setPx(x, y, pick(stoneRamp, shade, x, y, 0.5));
      }
    }
  }
  for (let x = 36; x <= 59; x++) {
    setPx(x, 29, houseOut); setPx(x, 30, stoneRamp[6]);
    if (x > 36 && x < 59) {
      for (let y = 31; y <= 34; y++) setPx(x, y, pick(stoneRamp, 0.68 - (y - 30) * 0.12 - (x - 36) * 0.01, x, y, 0.4));
    }
    setPx(x, 35, houseOut);
  }
  setPx(36, 31, houseOut); setPx(36, 32, houseOut); setPx(36, 33, houseOut); setPx(36, 34, houseOut);
  setPx(59, 31, houseOut); setPx(59, 32, houseOut); setPx(59, 33, houseOut); setPx(59, 34, houseOut);

  // 2) Cream Stucco Gable Wall (peak at 82, 34 -> eaves at 30, 82 / 134, 82 -> floor y=132)
  for (let y = 36; y <= 132; y++) {
    const slope = y < 82 ? ((82 - y) / 46) * 52 : 0;
    const lx = Math.round(30 + slope), rx = Math.round(134 - slope);
    for (let x = lx; x <= rx; x++) {
      if (x === lx || x === rx || y === 132) { setPx(x, y, houseOut); continue; }
      const n = snoise(x * 0.12, y * 0.12);
      const fine = hash2(x, y);
      // Warm soft cast shadow directly beneath gable roof eaves!
      const underEave = (y >= 82 && y <= 92) ? (1 - (y - 82) / 10) * 0.34 : (y < 82 && (x - lx < 9 || rx - x < 9) ? 0.24 : 0);
      const sideGrad = (82 - x) * 0.0022;
      const grit = (fine > 0.92 ? -0.10 : fine < 0.06 ? 0.06 : 0);
      const l = clamp(0.76 - underEave + sideGrad + (n - 0.5) * 0.16 + grit, 0.16, 0.96);
      setPx(x, y, pick(stuccoRamp, l, x, y, 0.6));
    }
  }

  // Timber vertical corner beams & horizontal lintel under gable
  for (let y = 84; y <= 130; y++) {
    for (const bx of [31, 128]) {
      for (let x = bx; x <= bx + 5; x++) {
        if (x === bx || x === bx + 5) setPx(x, y, houseOut);
        else {
          const g = Math.sin(x * 2.1 + snoise(x * 0.3, y * 0.1) * 3) * 0.08;
          setPx(x, y, pick(woodRamp, clamp(0.45 - (x - bx) * 0.06 + g, 0.16, 0.85), x, y, 0.45));
        }
      }
    }
  }
  for (let y = 82; y <= 88; y++) {
    for (let x = 29; x <= 135; x++) {
      if (y === 82 || y === 88) setPx(x, y, houseOut);
      else setPx(x, y, pick(woodRamp, clamp(0.56 - (y - 82) * 0.09, 0.16, 0.82), x, y, 0.45));
    }
  }

  // Cobblestone foundation plinth along bottom of shop (x=27..137, y=130..143)
  for (let y = 130; y <= 143; y++) {
    for (let x = 27; x <= 137; x++) {
      if (y === 130 || y === 143 || x === 27 || x === 137) { setPx(x, y, houseOut); continue; }
      const row = Math.floor((y - 131) / 6);
      const off = (row & 1) * 6;
      const sx = (x + off) % 12;
      const sy = (y - 131) % 6;
      const mortar = (sx === 0 || sy === 0);
      if (mortar) setPx(x, y, stoneRamp[0]);
      else {
        const cx = (sx - 6) / 6, cy = (sy - 3) / 3;
        const round = Math.sqrt(Math.max(0, 1 - cx * cx * 0.65 - cy * cy * 0.65));
        const l = clamp(0.32 + 0.48 * round - cy * 0.16 + (hash2(Math.floor((x + off) / 12), row) - 0.5) * 0.22, 0.14, 0.94);
        setPx(x, y, pick(stoneRamp, l, x, y, 0.45));
      }
    }
  }

  // Left cozy warm glowing leaded-glass shop pane (x=42..72, y=97..125)
  for (let y = 97; y <= 125; y++) {
    for (let x = 42; x <= 72; x++) {
      const frame = x < 45 || x > 69 || y < 100 || y > 122 || Math.abs(x - 57) <= 1 || Math.abs(y - 111) <= 1;
      if (x === 42 || x === 72 || y === 97 || y === 125) setPx(x, y, houseOut);
      else if (frame) {
        setPx(x, y, pick(woodRamp, clamp(0.46 - (y - 97) * 0.012 - (x - 42) * 0.006, 0.18, 0.80), x, y, 0.45));
      } else {
        const dx = (x - 57) / 12, dy = (y - 111) / 11;
        const glow = clamp(0.88 - Math.hypot(dx, dy) * 0.34 - (y - 100) * 0.012, 0.28, 0.99);
        setPx(x, y, pick(winRamp, glow, x, y, 0.55));
      }
    }
  }
  // Wooden sill beneath glowing shop pane
  for (let y = 124; y <= 129; y++) {
    for (let x = 39; x <= 75; x++) {
      if (y === 124 || y === 129 || x === 39 || x === 75) setPx(x, y, houseOut);
      else setPx(x, y, pick(woodRamp, clamp(0.68 - (y - 124) * 0.14, 0.18, 0.92), x, y, 0.4));
    }
  }

  // Right arched paneled wooden clockmaker door (x=88..119, y=95..140)
  for (let y = 95; y <= 140; y++) {
    for (let x = 88; x <= 119; x++) {
      const dx = (x - 103.5) / 15.5;
      const archY = y < 110 ? (110 - y) / 15 : 0;
      const dist = Math.hypot(dx, archY);
      if (y < 110 && dist > 1.03) continue;
      const isEdge = (y < 110 && dist > 0.93) || x === 88 || x === 119 || y === 140;
      const isTrim = (y < 110 && dist > 0.78) || x <= 91 || x >= 116 || y === 139;
      if (isEdge) { setPx(x, y, houseOut); continue; }
      if (isTrim) {
        setPx(x, y, pick(stoneRamp, clamp(0.62 - Math.abs(dx) * 0.22 - (y - 95) * 0.005, 0.22, 0.92), x, y, 0.45));
        continue;
      }
      // Door vertical planks & dark grooves
      const plank = (x - 92) % 6 === 0;
      const g = Math.sin(x * 1.4 + snoise(x * 0.3, y * 0.15) * 3.2) * 0.08;
      // Glowing diamond peephole glass near top of door
      const dDia = Math.abs(x - 103.5) + Math.abs(y - 110);
      if (dDia <= 5) {
        setPx(x, y, dDia >= 4 ? gearOut : pick(winRamp, 0.90 - dDia * 0.08, x, y, 0.35));
      } else {
        setPx(x, y, plank ? woodRamp[0] : pick(woodRamp, clamp(0.50 - (y - 95) * 0.006 + g - Math.abs(dx) * 0.15, 0.14, 0.85), x, y, 0.45));
      }
    }
  }
  // Gleaming brass door knob & threshold step
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 2.3) setPx(112 + dx, 122 + dy, d > 1.7 ? gearOut : pick(brassRamp, clamp(0.75 - dx * 0.22 - dy * 0.22, 0.2, 0.98), 112 + dx, 122 + dy, 0.3));
  }
  for (let y = 139; y <= 143; y++) {
    for (let x = 85; x <= 122; x++) {
      setPx(x, y, (y === 139 || y === 143 || x === 85 || x === 122) ? houseOut : pick(stoneRamp, clamp(0.74 - (y - 139) * 0.15, 0.24, 0.95), x, y, 0.4));
    }
  }

  // 3) Scalloped Terracotta Gable Roof (peak x=82, y=19 -> overhanging eaves at 18, 86 and 146, 86!)
  for (let y = 19; y <= 88; y++) {
    const t = (y - 19) / 67;
    const outerHalf = 7 + t * 59;
    const innerHalf = Math.max(0, t * 53 - 10);
    for (let x = Math.round(82 - outerHalf); x <= Math.round(82 + outerHalf); x++) {
      const distC = Math.abs(x - 82);
      if (y > 32 && distC < innerHalf) continue; // inner cutout exposes cream gable stucco
      const isOuter = distC >= outerHalf - 1.4 || y === 19 || (y > 32 && distC <= innerHalf + 1.4) || (y >= 87);
      if (isOuter) { setPx(x, y, houseOut); continue; }
      // Rich scalloped terracotta tiles overlapping row by row!
      const side = x < 82 ? -1 : 1;
      const along = distC - t * 53 + 12;
      const row = Math.floor((y - 20) / 8);
      const rowF = ((y - 20) % 8) / 8;
      const col = Math.floor((x + (row & 1) * 5) / 10);
      const colF = ((x + (row & 1) * 5) % 10) / 10;
      const arch = Math.sin(colF * Math.PI);
      const lip = rowF > 0.78 - arch * 0.15;
      const seam = colF < 0.10 || rowF > 0.88;
      const sun = side < 0 ? 0.16 : -0.10;
      const tileTint = (hash2(col, row) - 0.5) * 0.14;
      const l = seam ? 0.08 : clamp(0.42 + arch * 0.24 - rowF * 0.20 + (lip ? -0.16 : 0) + sun + tileTint - along * 0.008, 0.10, 0.96);
      setPx(x, y, pick(roofRamp, l, x, y, 0.55));
    }
  }
  // Ornate ridge cap & gable bargeboard apex cap
  for (let dy = -3; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.abs(dx) * 1.1 + Math.abs(dy) <= 6) {
        const isE = Math.abs(dx) * 1.1 + Math.abs(dy) > 4.6;
        setPx(82 + dx, 20 + dy, isE ? houseOut : pick(roofRamp, clamp(0.75 - dy * 0.10 - dx * 0.06, 0.2, 0.95), 82 + dx, 20 + dy, 0.4));
      }
    }
  }

  // Soft cast shadow behind giant hanging golden gear sign centered on gable wall (82, 62)
  const gCx = 82, gCy = 63;
  for (let y = gCy - 27; y <= gCy + 28; y++) {
    for (let x = gCx - 27; x <= gCx + 27; x++) {
      const dx = x - (gCx + 2), dy = y - (gCy + 3);
      if (Math.hypot(dx, dy) <= 23.5 && occ[y * N + x]) {
        const i = y * N + x;
        if (base[i] !== houseOut) base[i] = stuccoRamp[1];
      }
    }
  }

  // Dynamic rotating large golden brass gear sign (8 teeth, 4 curved clockwork spokes, riveted hub!)
  function drawGear(buf, angle) {
    const teeth = 8;
    const R_out = 25.5;
    const R_root = 19.8;
    const R_inner = 13.8;
    const R_hub = 6.8;
    const R_hole = 2.6;
    const gMask = new Uint8Array(58 * 58); // local box centered at (gCx, gCy)
    const box = 29;
    for (let ly = -box; ly <= box; ly++) {
      for (let lx = -box; lx <= box; lx++) {
        const r = Math.hypot(lx, ly);
        if (r > R_out + 1.5) continue;
        const a = Math.atan2(ly, lx) - angle;
        // Smooth trapezoidal involute gear tooth profile
        const toothWave = Math.cos(a * teeth);
        const toothEdge = R_root + (R_out - R_root) * clamp((toothWave + 0.18) * 1.9, 0, 1);
        let solid = false;
        let zone = 0; // 1=rim/teeth, 2=spoke, 3=hub
        if (r <= toothEdge && r >= R_inner) { solid = true; zone = 1; }
        else if (r <= R_hub && r >= R_hole) { solid = true; zone = 3; }
        else if (r < R_inner && r > R_hub) {
          // 4 sculpted ornate clockwork spokes
          const sa = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
          const distSpoke = Math.abs(sa - Math.PI / 4) * r;
          if (distSpoke <= 2.35) { solid = true; zone = 2; }
        }
        if (solid) gMask[(ly + box) * 58 + (lx + box)] = zone;
      }
    }
    // Draw outline + beveled brass lighting
    for (let ly = -box + 1; ly < box; ly++) {
      for (let lx = -box + 1; lx < box; lx++) {
        const gx = gCx + lx, gy = gCy + ly;
        const mi = (ly + box) * 58 + (lx + box);
        const zone = gMask[mi];
        if (!zone) {
          // 1px dark bronze outline around teeth & spokes
          if (gMask[mi - 1] || gMask[mi + 1] || gMask[mi - 58] || gMask[mi + 58]) {
            buf[gy * N + gx] = gearOut;
          }
          continue;
        }
        const r = Math.hypot(lx, ly);
        const nx = lx / Math.max(1, r), ny = ly / Math.max(1, r);
        const light = -0.58 * nx - 0.62 * ny; // strong upper-left studio highlight!
        let bevel = 0;
        if (zone === 1) {
          if (r > R_inner + 1.5 && r < R_root - 1.5) bevel = 0.14;
          if (r > R_root - 0.8) bevel = light * 0.25 + 0.10;
          // Recessed brushed track groove along rim
          if (Math.abs(r - 16.8) < 1.0) bevel = -0.22;
        } else if (zone === 3) {
          bevel = 0.22 - (r / R_hub) * 0.18;
        }
        const sheen = Math.pow(Math.max(0, 1 - Math.abs(nx + ny + 0.65) * 0.9), 2.5) * 0.26;
        const l = clamp(0.50 + light * 0.30 + bevel + sheen, 0.12, 0.99);
        buf[gy * N + gx] = pick(brassRamp, l, gx, gy, 0.45);
      }
    }
    // Rotating rivets on the gear rim aligned with teeth
    for (let k = 0; k < 4; k++) {
      const ra = angle + k * (Math.PI / 2) + Math.PI / 4;
      const rx = Math.round(gCx + Math.cos(ra) * 16.8);
      const ry = Math.round(gCy + Math.sin(ra) * 16.8);
      buf[ry * N + rx] = brassRamp[7];
      buf[(ry + 1) * N + rx] = brassRamp[1];
    }
    // Stationary central bronze pivot pin & specular dot
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.1) buf[(gCy + dy) * N + (gCx + dx)] = Math.hypot(dx, dy) > 1.4 ? gearOut : (dx < 0 && dy < 0 ? brassRamp[7] : brassRamp[3]);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    // Subtle warm cozy interior candlelight pulse in left shop pane
    const flicker = Math.sin((t / PERIOD) * Math.PI * 2 * 2) * 0.06;
    if (Math.abs(flicker) > 0.025) {
      for (let y = 101; y <= 121; y++) {
        for (let x = 46; x <= 68; x++) {
          if (Math.abs(x - 57) <= 1 || Math.abs(y - 111) <= 1) continue;
          const dx = (x - 57) / 12, dy = (y - 111) / 11;
          const glow = clamp(0.88 - Math.hypot(dx, dy) * 0.34 - (y - 100) * 0.012 + flicker, 0.28, 0.99);
          out[y * N + x] = pick(winRamp, glow, x, y, 0.55);
        }
      }
    }

    // Two small cheerful chimney smoke puffs drifting up-left
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % PERIOD) / PERIOD;
      const sx = Math.round(47 - Math.sin(p * Math.PI) * 5 - p * 4);
      const sy = Math.round(25 - p * 14);
      const sr = 3.2 * Math.sin(p * Math.PI) + 1.0;
      if (sr > 1.2 && sy > 9) {
        for (let dy = -Math.ceil(sr); dy <= Math.ceil(sr); dy++) {
          for (let dx = -Math.ceil(sr); dx <= Math.ceil(sr); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= sr) {
              const px = sx + dx, py = sy + dy;
              if (px >= 6 && py >= 6 && px < N - 6 && py < N - 6) {
                out[py * N + px] = d > sr * 0.72 ? smokeRamp[0] : (dy < 0 && dx < 0 ? smokeRamp[2] : smokeRamp[1]);
              }
            }
          }
        }
      }
    }

    // Continuous smooth rotation of the gleaming golden gear sign (exact 90° = 2 teeth per 48 frames!)
    const angle = (t / PERIOD) * (Math.PI / 2);
    drawGear(out, angle);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_gable_shop_hi;
},
function(){
const pendulum_lissajous_sand_hi = (() => {
  // 八の字を描くリサージュ振り子　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const woodRamp = R("#29130b", "#452113", "#66331b", "#8a4924", "#ad6331", "#cc8242", "#e5a65e", "#f5ca8a");
  const brassRamp = R("#3d2209", "#693b10", "#995a18", "#c98122", "#e8ad38", "#f7cf60", "#fff4b3");
  const sandRamp = R("#141021", "#1d1730", "#292042", "#382c59", "#4a3b70", "#5f4e87");
  const bobRamp = R("#3b0812", "#690f1f", "#9e192d", "#d12a3d", "#f04f58", "#ff8e8a", "#ffe0dc");
  const trailRamp = R("#5e2f78", "#8f3fa3", "#c45496", "#e8786b", "#faa64b", "#ffd661", "#fff7c7");
  const woodOut = rgb("#1f0d07");
  const brassOut = rgb("#2b1605");
  const bobOut = rgb("#2b050b");
  const cordHi = rgb("#fae189");
  const cordMd = rgb("#ba8225");

  const dCx = 82, dCy = 114, dRx = 60, dRy = 27;

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    base[y * N + x] = c; occ[y * N + x] = 1;
  }

  // 1) Oblique Wooden Sand Tray Bowl (rim + dark outer wall + concentric raked indigo sand!)
  for (let y = dCy - dRy - 2; y <= dCy + dRy + 12; y++) {
    for (let x = dCx - dRx - 3; x <= dCx + dRx + 3; x++) {
      // Lower curved wooden skirt
      const dLow = Math.hypot((x - dCx) / (dRx + 2), (y - (dCy + 9)) / (dRy + 1));
      if (y >= dCy && dLow <= 1.01) {
        if (dLow > 0.985) setPx(x, y, woodOut);
        else {
          const angL = clamp(0.32 - (x - dCx) / 140 - (y - dCy) / 100, 0.08, 0.72);
          setPx(x, y, pick(woodRamp, angL, x, y, 0.5));
        }
      }
      // Upper beveled rim & inner sand bed
      const u = (x - dCx) / dRx, v = (y - dCy) / dRy;
      const d = Math.hypot(u, v);
      if (d <= 1.02) {
        if (d > 0.985) setPx(x, y, woodOut);
        else if (d > 0.855) {
          // Turned wooden rim with bevel highlight & brass seam
          const rT = (d - 0.855) / 0.13;
          const l = clamp(0.60 - Math.abs(rT - 0.45) * 0.45 - 0.20 * u - 0.18 * v, 0.12, 0.96);
          setPx(x, y, rT < 0.08 ? woodOut : pick(woodRamp, l, x, y, 0.5));
        } else {
          // Concentric raked dark-plum cosmic sand bed with subtle mineral shimmer
          const rake = Math.sin(d * 29) * 0.10;
          const grit = (hash2(x, y) - 0.5) * 0.18;
          const bowlAO = d > 0.76 ? -(d - 0.76) * 2.2 : 0;
          const l = clamp(0.46 + rake + grit + bowlAO - 0.10 * v - 0.08 * u, 0.05, 0.92);
          setPx(x, y, pick(sandRamp, l, x, y, 0.6));
        }
      }
    }
  }

  // Faintly engraved Lissajous infinity groove etched in the dark sand (static base path guide)
  for (let i = 0; i < 360; i++) {
    const a = (i / 360) * Math.PI * 2;
    const gx = Math.round(82 + 39 * Math.sin(a));
    const gy = Math.round(113 + 11.5 * Math.sin(2 * a));
    base[(gy + 1) * N + gx] = sandRamp[4];
    base[gy * N + gx] = sandRamp[0];
  }

  // 2) Twin Turned Wooden Pillars & Brass Foot Collars (left x=29, right x=135)
  function drawPillar(px, yTop, yBot) {
    for (let y = yTop; y <= yBot; y++) {
      for (let x = px - 5; x <= px + 5; x++) {
        if (Math.abs(x - px) === 5) { setPx(x, y, woodOut); continue; }
        const u = (x - px) / 4.2;
        const grain = Math.sin((y + u * 2) * 0.45) * 0.07;
        const collar = (y >= yBot - 7 && y <= yBot - 1) || (y >= yTop + 10 && y <= yTop + 15);
        if (collar) {
          const v = Math.cos((u + 0.35) * 1.35);
          setPx(x, y, pick(brassRamp, clamp(0.24 + 0.72 * v, 0.10, 0.98), x, y, 0.4));
        } else {
          const v = Math.cos((u + 0.38) * 1.3);
          const l = clamp(0.20 + 0.64 * v + grain, 0.08, 0.92);
          setPx(x, y, pick(woodRamp, l, x, y, 0.45));
        }
      }
    }
    // Round brass mounting plinth foot seated on rim
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 7, dy / 3);
        if (d <= 1.0) setPx(px + dx, yBot + dy, d > 0.85 ? brassOut : pick(brassRamp, clamp(0.55 - dx * 0.05 - dy * 0.14, 0.14, 0.95), px + dx, yBot + dy, 0.4));
      }
    }
  }
  drawPillar(29, 25, 108);
  drawPillar(135, 25, 108);

  // 3) Sturdy Top Horizontal Crossbar Beam + Turned Brass End Finials (y=23..35, x=18..146)
  for (let y = 24; y <= 34; y++) {
    for (let x = 23; x <= 141; x++) {
      if (y === 24 || y === 34 || x === 23 || x === 141) { setPx(x, y, woodOut); continue; }
      const v = (y - 29) / 4.5;
      const g = Math.sin(x * 0.18 + v * 1.4) * 0.06;
      setPx(x, y, pick(woodRamp, clamp(0.62 - v * 0.32 + g, 0.12, 0.94), x, y, 0.45));
    }
  }
  // Ornate turned brass end-cap finials
  for (const fx of [22, 142]) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 4, dy / 6);
        if (d <= 1.0) setPx(fx + dx, 29 + dy, d > 0.82 ? brassOut : pick(brassRamp, clamp(0.64 - dy * 0.08 - dx * 0.12, 0.15, 0.98), fx + dx, 29 + dy, 0.4));
      }
    }
  }

  // Twin brass suspension eyelets beneath the crossbar (x=51, 113; y=35..41)
  for (const ex of [51, 113]) {
    for (let dy = -3; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy - 1);
        if (d >= 1.2 && d <= 3.2) setPx(ex + dx, 37 + dy, d > 2.6 ? brassOut : pick(brassRamp, clamp(0.75 - dx * 0.15 - dy * 0.12, 0.2, 0.98), ex + dx, 37 + dy, 0.3));
      }
    }
  }

  function drawLine(buf, x0, y0, x1, y1, col, hiCol) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
      buf[y * N + x] = hiCol;
      if (x + 1 < N - 6) buf[y * N + x + 1] = col;
    }
  }

  function drawBob(buf, bx, by) {
    // Plump glossy crimson teardrop pendulum bob hanging beneath wire
    const cx = Math.round(bx), cy = Math.round(by);
    // Brass cap collar
    for (let dy = -3; dy <= 0; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 3, dy / 3) <= 1.0) {
          buf[(cy - 8 + dy) * N + (cx + dx)] = Math.abs(dx) === 3 ? brassOut : pick(brassRamp, 0.72 - dx * 0.16, cx + dx, cy - 8 + dy, 0.3);
        }
      }
    }
    // Glossy ruby teardrop body
    for (let dy = -8; dy <= 9; dy++) {
      const t = (dy + 8) / 17; // 0 top tip -> 1 bottom curve
      const rad = Math.max(0.8, 9.2 * Math.sin(Math.pow(t, 0.65) * Math.PI * 0.92));
      for (let dx = -Math.ceil(rad) - 1; dx <= Math.ceil(rad) + 1; dx++) {
        const ax = Math.abs(dx);
        if (ax > rad + 1.05) continue;
        const px = cx + dx, py = cy + dy;
        if (ax > rad - 0.1 || dy === 9) { buf[py * N + px] = bobOut; continue; }
        const u = dx / Math.max(1, rad);
        const v = (dy - 1) / 8.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.24 + 0.76 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), 0.06, 0.98);
        buf[py * N + px] = pick(bobRamp, l, px, py, 0.45);
      }
    }
    // Crisp white specular crescent highlight on upper-left of bob
    buf[(cy - 2) * N + cx - 3] = bobRamp[6];
    buf[(cy - 1) * N + cx - 4] = bobRamp[6];
    buf[cy * N + cx - 4] = bobRamp[5];
    buf[(cy - 3) * N + cx - 2] = bobRamp[5];
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.set(base);

    const uNow = (t / PERIOD) * Math.PI * 2;
    const sandX = 82 + 39 * Math.sin(uNow);
    const sandY = 113 + 11.5 * Math.sin(2 * uNow);
    const bobX = sandX;
    const bobY = sandY - 21; // hovers cleanly above the sand bed!
    // Y-knot bead descends slightly lower as bob swings out, creating authentic pendulum physics
    const knotX = 82 + 18 * Math.sin(uNow);
    const knotY = 61 + 3.5 * Math.cos(2 * uNow);

    // 1) Radiant glowing Lissajous infinity trail in the dark sand trailing behind the bob
    const trailSteps = 110;
    for (let k = trailSteps; k >= 0; k--) {
      const f = 1 - k / trailSteps; // 0 oldest violet tail -> 1 bright gold active head
      const a = uNow - (k / trailSteps) * Math.PI * 1.92;
      const tx = 82 + 39 * Math.sin(a);
      const ty = 113 + 11.5 * Math.sin(2 * a);
      const rad = 1.0 + f * 2.2;
      const ci = Math.min(trailRamp.length - 1, Math.floor(f * trailRamp.length));
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            const px = Math.round(tx + dx), py = Math.round(ty + dy);
            const c = d < rad * 0.55 ? trailRamp[ci] : trailRamp[Math.max(0, ci - 2)];
            out[py * N + px] = c;
          }
        }
      }
    }

    // Crisp cast shadow right beneath the floating pendulum bob
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.hypot(dx / 8, dy / 3) <= 1.0) {
          const sx = Math.round(sandX + dx), sy = Math.round(sandY + dy);
          if (sx >= 24 && sx <= 140 && sy >= 90 && sy <= 136) out[sy * N + sx] = sandRamp[0];
        }
      }
    }
    // Glowing golden impact ring spark right under the bob tip
    out[Math.round(sandY) * N + Math.round(sandX)] = trailRamp[6];
    out[Math.round(sandY) * N + Math.round(sandX) - 1] = trailRamp[5];
    out[Math.round(sandY) * N + Math.round(sandX) + 1] = trailRamp[5];

    // 2) Twin Y-suspension braided brass cords + central wire descending to crimson bob
    drawLine(out, 51, 40, knotX, knotY, cordMd, cordHi);
    drawLine(out, 113, 40, knotX, knotY, cordMd, cordHi);
    drawLine(out, knotX, knotY, bobX, bobY - 10, cordMd, cordHi);

    // Gleaming brass junction collar bead at the Y-fork
    const kx = Math.round(knotX), ky = Math.round(knotY);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.1) out[(ky + dy) * N + (kx + dx)] = d > 3.2 ? brassOut : pick(brassRamp, clamp(0.70 - dx * 0.14 - dy * 0.16, 0.2, 0.99), kx + dx, ky + dy, 0.3);
      }
    }

    // 3) Glossy crimson teardrop bob
    drawBob(out, bobX, bobY);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pendulum_lissajous_sand_hi;
},
function(){
const marionette_carver_elder_hi = (() => {
  // 木偶の顔を彫る優しい人形職人　12fps・48コマ
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const temp = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + (bayer(x, y) - 0.5) * d), 0, ramp.length - 1);
    return ramp[i];
  }

  const outD = rgb("#261514");
  const skinRamp = R("#8f4a3a", "#b5654e", "#d6866a", "#eba786", "#f7c7a8", "#ffe2cc");
  const cheekCol = rgb("#ed8a8a");
  const hairRamp = R("#64708a", "#8694b0", "#abb8d1", "#cbd5e8", "#e6ecf7", "#fafcff");
  const shirtRamp = R("#7a6b59", "#a3937e", "#c7ba9f", "#e3dac4", "#f5f0e1", "#fcfaf2");
  const apronRamp = R("#2e160e", "#4d2515", "#70381e", "#964d27", "#ba6734", "#d98448", "#eba667");
  const pantRamp = R("#242a3b", "#343d54", "#475470", "#617294");
  const bootRamp = R("#1f110d", "#3b2016", "#5c3322", "#824c34");
  const dollWood = R("#633318", "#8f4c24", "#ba6e38", "#de9959", "#f2c48a");
  const dollTunic = R("#5c1824", "#912635", "#c43d48", "#e6676b");
  const goldRamp = R("#6e4410", "#b37820", "#ebb842", "#fff2a6");
  const steelRamp = R("#384357", "#5c6d87", "#8da0ba", "#c4d4e8", "#f7fbff");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = outD) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) out[i] = temp[i];
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) out[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, shade) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const hw = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) px(x, y, typeof shade === "function" ? shade(x, y) : shade);
    }
  }
  function rrect(x0, y0, w, h, r, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y0 + h); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x0 + w); x++) {
        const cx = clamp(x, x0 + r, x0 + w - r), cy = clamp(y, y0 + r, y0 + h - r);
        if (Math.hypot(x - cx, y - cy) <= r) px(x, y, typeof shade === "function" ? shade(x, y) : shade);
      }
    }
  }
  function line(x0, y0, x1, y1, r, shade) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      oval(x, y, r, r, shade);
    }
  }
  function ballShade(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, clamp(0.18 + 0.80 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z), 0.04, 0.98), x, y, 0.55);
    };
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    out.fill(0);

    const breathe = Math.round(Math.sin((t / PERIOD) * Math.PI * 2) * 1.4);
    const waveArm = Math.sin((t / PERIOD) * Math.PI * 2);
    const blink = (t >= 20 && t <= 23);
    const glintPos = ((t + 10) % PERIOD) / PERIOD;

    const cx = 82;
    // 1) Boots & Slate Trousers
    for (const sx of [-12, 12]) {
      part(() => rrect(cx + sx - 7, 113, 14, 19, 3, (x, y) => pick(pantRamp, clamp(0.55 - (x - (cx + sx)) * 0.06 - (y - 113) * 0.015, 0.12, 0.92), x, y, 0.5)));
      part(() => oval(cx + sx + (sx < 0 ? -2 : 2), 134, 11, 6.5, ballShade(cx + sx, 132, 12, 8, bootRamp)));
      // Boot polish highlight
      out[131 * N + (cx + sx + (sx < 0 ? -5 : -1))] = bootRamp[3];
      out[131 * N + (cx + sx + (sx < 0 ? -4 : 0))] = bootRamp[3];
    }

    // 2) Cream Linen Rolled-Sleeve Shirt Torso
    part(() => {
      oval(cx, 88 + breathe, 29, 25, ballShade(cx - 4, 82 + breathe, 34, 28, shirtRamp));
      // Rolled left & right shirt sleeves
      oval(cx - 28, 79 + breathe, 10, 9, ballShade(cx - 30, 76 + breathe, 12, 11, shirtRamp));
      oval(cx + 28, 79 + breathe, 10, 9, ballShade(cx + 26, 76 + breathe, 12, 11, shirtRamp));
    });

    // 3) Stitched Chestnut Leather Craftsman Apron + Shoulder Straps + Front Pocket!
    part(() => {
      // Twin shoulder straps over cream shirt
      rrect(cx - 19, 64 + breathe, 7, 18, 2, (x, y) => pick(apronRamp, clamp(0.52 - (x - (cx - 19)) * 0.06, 0.14, 0.85), x, y, 0.45));
      rrect(cx + 12, 64 + breathe, 7, 18, 2, (x, y) => pick(apronRamp, clamp(0.52 - (x - (cx + 12)) * 0.06, 0.14, 0.85), x, y, 0.45));
      // Bib + waist skirt of thick leather apron
      rrect(cx - 20, 74 + breathe, 40, 22, 4, (x, y) => pick(apronRamp, clamp(0.58 - (x - cx) * 0.012 - (y - (74 + breathe)) * 0.012, 0.14, 0.90), x, y, 0.55));
      rrect(cx - 24, 91 + breathe, 48, 30, 5, (x, y) => {
        const fold = Math.sin((x - cx) * 0.25) * 0.09;
        return pick(apronRamp, clamp(0.52 + fold - (x - cx) * 0.011 - (y - (91 + breathe)) * 0.014, 0.10, 0.92), x, y, 0.6);
      });
      // Stitched cream thread edges along apron pocket & sides
      for (let x = cx - 18; x <= cx + 18; x += 3) px(x, 76 + breathe, shirtRamp[3]);
      // Front tool pocket
      rrect(cx - 12, 95 + breathe, 24, 15, 2, (x, y) => pick(apronRamp, clamp(0.46 - (y - (95 + breathe)) * 0.018 - (x - cx) * 0.012, 0.10, 0.82), x, y, 0.5));
      for (let x = cx - 10; x <= cx + 10; x += 3) px(x, 96 + breathe, shirtRamp[2]);
      // Tiny brass rivets on bib straps
      oval(cx - 15, 76 + breathe, 2, 2, goldRamp[2]);
      oval(cx + 15, 76 + breathe, 2, 2, goldRamp[2]);
      // Tiny wooden pencil sticking out of pocket!
      line(cx + 6, 95 + breathe, cx + 10, 86 + breathe, 1.5, dollWood[3]);
      px(cx + 10, 86 + breathe, rgb("#e8a39e"));
    });

    // 4) Fluffy White Hair Back Halo
    part(() => {
      oval(cx - 24, 42 + breathe, 12, 13, ballShade(cx - 28, 37 + breathe, 15, 16, hairRamp));
      oval(cx + 24, 42 + breathe, 12, 13, ballShade(cx + 20, 37 + breathe, 15, 16, hairRamp));
      oval(cx, 35 + breathe, 29, 20, ballShade(cx - 6, 26 + breathe, 35, 24, hairRamp));
    });

    // 5) Ears & Warm Detailed Face Portrait
    part(() => {
      oval(cx - 25, 49 + breathe, 5, 6.5, ballShade(cx - 26, 48 + breathe, 6, 7, skinRamp));
      oval(cx + 25, 49 + breathe, 5, 6.5, ballShade(cx + 24, 48 + breathe, 6, 7, skinRamp));
      oval(cx, 49 + breathe, 23, 22, ballShade(cx - 4, 42 + breathe, 27, 26, skinRamp));
    });
    // Soft rosy grandfather cheeks
    for (const dx of [-13, 13]) {
      for (let dy = -3; dy <= 3; dy++) for (let x = -5; x <= 5; x++) {
        const d = Math.hypot(x / 5, dy / 3.2);
        if (d < 0.85 && bayer(cx + dx + x, 54 + breathe + dy) > d * 0.9) out[(54 + breathe + dy) * N + (cx + dx + x)] = cheekCol;
      }
    }

    // Soft sculpted fluffy white bangs over brow
    part(() => {
      oval(cx - 11, 29 + breathe, 14, 9, ballShade(cx - 14, 24 + breathe, 16, 11, hairRamp));
      oval(cx + 10, 29 + breathe, 15, 9, ballShade(cx + 7, 24 + breathe, 17, 11, hairRamp));
      oval(cx, 25 + breathe, 16, 9, ballShade(cx - 3, 21 + breathe, 18, 10, hairRamp));
    }, hairRamp[0]);

    // Kind bushy eyebrows
    part(() => {
      line(cx - 14, 40 + breathe, cx - 6, 39 + breathe, 2.0, hairRamp[4]);
      line(cx + 6, 39 + breathe, cx + 14, 40 + breathe, 2.0, hairRamp[4]);
    }, hairRamp[0]);

    // Eyes (warm cheerful blink mid-loop!)
    for (const ex of [cx - 9, cx + 9]) {
      if (blink) {
        line(ex - 4, 46 + breathe, ex + 4, 46 + breathe, 0.9, outD);
      } else {
        part(() => {
          oval(ex, 46 + breathe, 3.2, 3.6, rgb("#2b1c1c"));
        }, outD);
        out[(45 + breathe) * N + (ex - 1)] = rgb("#ffffff");
      }
    }

    // Thin round GOLD wire spectacles with crisp unbroken circles & diagonal lens glint!
    for (const ex of [cx - 9, cx + 9]) {
      for (let a = 0; a < 72; a++) {
        const ang = (a / 72) * Math.PI * 2;
        const gx = Math.round(ex + Math.cos(ang) * 6.5), gy = Math.round(46 + breathe + Math.sin(ang) * 6.5);
        out[gy * N + gx] = ang < Math.PI ? goldRamp[1] : goldRamp[3];
      }
      out[(43 + breathe) * N + (ex - 3)] = rgb("#ffffff");
      out[(44 + breathe) * N + (ex - 2)] = rgb("#e6f2fa");
    }
    line(cx - 2, 46 + breathe, cx + 2, 46 + breathe, 0.8, goldRamp[2]);

    // Plump rosy nose
    part(() => oval(cx, 51 + breathe, 4.5, 4.0, ballShade(cx - 1, 49 + breathe, 5.5, 5, skinRamp)), skinRamp[0]);

    // Big friendly white mustache & gentle warm smile underneath
    part(() => {
      oval(cx - 7, 58 + breathe, 8.5, 4.2, ballShade(cx - 9, 56 + breathe, 10, 5.5, hairRamp));
      oval(cx + 7, 58 + breathe, 8.5, 4.2, ballShade(cx + 5, 56 + breathe, 10, 5.5, hairRamp));
      oval(cx, 57 + breathe, 6, 3.5, hairRamp[5]);
    }, hairRamp[0]);
    for (let x = -4; x <= 4; x++) out[(63 + breathe + Math.round(Math.abs(x) < 3 ? 1 : 0)) * N + (cx + x)] = rgb("#8f3432");

    // 6) Viewer's RIGHT ARM (Craftsman's Left) raising a gleaming steel carving CHISEL!
    const chiselLift = Math.round(waveArm * 2.5);
    part(() => {
      line(cx + 30, 81 + breathe, cx + 42, 86 + breathe + chiselLift, 5.2, ballShade(cx + 38, 81 + breathe, 10, 8, skinRamp));
      // Turned walnut chisel handle
      line(cx + 39, 90 + chiselLift, cx + 45, 72 + chiselLift, 3.2, (x, y) => pick(apronRamp, clamp(0.65 - (x - (cx + 42)) * 0.14, 0.16, 0.92), x, y, 0.4));
      // Brass ferrule collar
      rrect(cx + 43, 68 + chiselLift, 6, 4, 1, goldRamp[2]);
      // Gleaming tapered beveled flat woodcarver chisel blade
      for (let i = 0; i <= 22; i++) {
        const f = i / 22;
        const bx = cx + 46 + f * 6;
        const by = 67 - f * 19 + chiselLift;
        const bw = f > 0.78 ? 1.4 : 2.3;
        oval(bx, by, bw, bw, (x, y) => (x > bx ? steelRamp[4] : steelRamp[2]));
      }
      oval(cx + 42, 82 + breathe + chiselLift, 6.2, 6.0, ballShade(cx + 40, 80 + breathe + chiselLift, 7.5, 7, skinRamp));
    });

    // Traveling specular star glint on the chisel blade!
    if (glintPos > 0.3 && glintPos < 0.7) {
      const f = (glintPos - 0.3) / 0.4;
      const sx = Math.round(cx + 47 + f * 5);
      const sy = Math.round(64 - f * 15 + chiselLift);
      for (let d = -3; d <= 3; d++) { out[sy * N + sx + d] = rgb("#ffffff"); out[(sy + d) * N + sx] = rgb("#ffffff"); }
    }

    // 7) Viewer's LEFT ARM (Craftsman's Right) gently holding the cute wooden MARIONETTE DOLL!
    const dollY = 74 + Math.round(-waveArm * 2.8);
    const dollX = 36;
    part(() => {
      line(cx - 30, 81 + breathe, 46, 86 + breathe - Math.round(waveArm * 2), 5.2, ballShade(cx - 38, 81 + breathe, 10, 8, skinRamp));
      oval(47, 84 + breathe - Math.round(waveArm * 2), 6, 6, ballShade(45, 82 + breathe, 7, 7, skinRamp));
    });

    // Cute wooden marionette doll (round birch head, crimson tunic, jointed waving arm!)
    part(() => {
      // Legs dangling happily
      line(dollX - 3, dollY + 13, dollX - 5, dollY + 25, 2.1, dollWood[2]);
      line(dollX + 3, dollY + 13, dollX + 5, dollY + 24, 2.1, dollWood[3]);
      // Crimson painted tunic body
      oval(dollX, dollY + 6, 7.5, 9.5, ballShade(dollX - 2, dollY + 4, 9, 11, dollTunic));
      // Waving jointed left wooden arm of the doll!
      const armAng = -0.75 + waveArm * 0.62;
      const ax = dollX - 7 + Math.cos(armAng - Math.PI) * 11;
      const ay = dollY + 2 + Math.sin(armAng) * 11;
      line(dollX - 7, dollY + 2, ax, ay, 2.0, dollWood[3]);
      oval(dollX - 7, dollY + 2, 2.0, 2.0, goldRamp[2]); // brass shoulder pin!
      // Right wooden arm resting
      line(dollX + 7, dollY + 3, dollX + 12, dollY + 11, 2.0, dollWood[2]);
      // Cute sculpted wooden head
      oval(dollX, dollY - 10, 8.5, 8.5, ballShade(dollX - 2, dollY - 12, 10, 10, dollWood));
      // Tiny bead eyes & rosy cheeks
      px(dollX - 3, dollY - 10, outD);
      px(dollX + 3, dollY - 10, outD);
      px(dollX - 5, dollY - 8, cheekCol);
      px(dollX + 5, dollY - 8, cheekCol);
      px(dollX - 1, dollY - 7, outD); px(dollX, dollY - 6, outD); px(dollX + 1, dollY - 7, outD);
      // Tiny hair tuft
      oval(dollX, dollY - 17, 5, 2.5, apronRamp[1]);
    }, outD);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marionette_carver_elder_hi;
}
]);
