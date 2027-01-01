window.pixelBatch("9251-iso",[
function(){
const nat_blue_hydrangea_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#1d182e");
  const LEAF = ramp("#12362a", "#1e5938", "#368a4b", "#63bf5c", "#a8e67e");
  const BLUE = ramp("#23316e", "#3858ab", "#598fe0", "#8ec9fa", "#d1f0ff");
  const VIOLET = ramp("#32296e", "#564db5", "#8285e8", "#babdff", "#e6e8ff");
  const CORE = hex("#f5e68e");
  const RAIN = ramp("#2b6e8c", "#429ec4", "#72c9e8", "#9ee8ff", "#ebfcff");

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 52;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  // Deterministic Fibonacci-sphere layout of 30 hydrangea florets
  const florets = [];
  const golden = 2.399963229728653;
  for (let i = 0; i < 30; i++) {
    const q = 0.08 + (i / 29) * 0.84;
    const ph = Math.acos(1 - q * 1.18) - 0.1;
    const th = i * golden;
    const r = 13.6 + ((i * 7) % 3) * 0.45;
    florets.push({
      x: Math.sin(ph) * Math.cos(th) * r,
      y: Math.sin(ph) * Math.sin(th) * r,
      z: 19.5 + Math.cos(ph) * r * 0.86,
      nx: Math.sin(ph) * Math.cos(th),
      ny: Math.sin(ph) * Math.sin(th),
      nz: Math.cos(ph),
      rot: i * 0.83,
      pal: i % 3 === 0 ? VIOLET : BLUE
    });
  }

  function drawBroadLeaf(ang, zBase, len, maxW, droop, id) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = -sa, py = ca;
    for (let s = 0; s <= 1.0; s += 0.032) {
      const r = 3.2 + s * len;
      const cz = zBase + Math.sin(s * Math.PI * 0.65) * 3.8 - s * s * droop;
      const serr = 0.88 + 0.12 * Math.abs(Math.sin(s * 16));
      const w = maxW * Math.sin(Math.pow(s, 0.72) * Math.PI) * serr;
      for (let u = -w; u <= w; u += 0.42) {
        const vein = Math.abs(u) < 0.45 ? 0.35 : 0;
        const cup = Math.abs(u) * 0.16;
        put3(ca * r + px * u, sa * r + py * u, cz + cup, LEAF, ca * 0.25, sa * 0.25, 0.92 + vein, id);
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const sway = Math.sin(t * Math.PI * 2);

    // Short sturdy green stem
    for (let z = -3.0; z <= 13.0; z += 0.4) {
      const rr = 2.4;
      for (let a = 0; a < Math.PI * 2; a += 0.5) {
        put3(Math.cos(a) * rr, Math.sin(a) * rr, z, LEAF, Math.cos(a), Math.sin(a), 0.1, 1);
      }
    }

    // 5 lush broad cupped hydrangea collar leaves radiating around base
    const leafAngles = [0.25, 1.48, 2.75, 4.0, 5.25];
    leafAngles.forEach((a, i) => {
      const sw = sway * (i % 2 === 0 ? 0.06 : -0.05);
      drawBroadLeaf(a + sw, 9.2 + (i % 2) * 1.4, 21.5, 8.6, 10.5, 2 + i);
    });

    // Dark dense inner sphere core so no gaps show through florets
    for (let ph = -Math.PI * 0.35; ph <= Math.PI * 0.5; ph += 0.16) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.22) {
        put3(cp * Math.cos(th) * 12.2 + sway * 0.8, cp * Math.sin(th) * 12.2, 19.2 + sp * 10.5, LEAF, cp * Math.cos(th), cp * Math.sin(th), sp, 8);
      }
    }

    // 30 lush 4-petal hydrangea florets forming domed sky-blue & violet bouquet
    florets.forEach((fl, idx) => {
      const cx = fl.x + sway * 0.9;
      const cy = fl.y;
      const cz = fl.z;
      // Tangent basis perpendicular to outward normal
      let tx = -fl.ny, ty = fl.nx, tz = 0;
      const tl = Math.hypot(tx, ty) || 1;
      if (tl < 0.01) { tx = 1; ty = 0; }
      else { tx /= tl; ty /= tl; }
      const bx = fl.ny * tz - fl.nz * ty;
      const by = fl.nz * tx - fl.nx * tz;
      const bz = fl.nx * ty - fl.ny * tx;

      // 4 crisp diamond-oval petals
      for (let p = 0; p < 4; p++) {
        const pa = fl.rot + p * (Math.PI * 0.5);
        const cp = Math.cos(pa), sp = Math.sin(pa);
        const ux = tx * cp + bx * sp;
        const uy = ty * cp + by * sp;
        const uz = tz * cp + bz * sp;
        const vx = -tx * sp + bx * cp;
        const vy = -ty * sp + by * cp;
        const vz = -tz * sp + bz * cp;
        for (let r = 0.8; r <= 3.6; r += 0.42) {
          const w = Math.sin((r / 3.6) * Math.PI) * 1.95;
          for (let q = -w; q <= w; q += 0.42) {
            const lift = r * 0.14;
            const px = cx + ux * r + vx * q + fl.nx * lift;
            const py = cy + uy * r + vy * q + fl.ny * lift;
            const pz = cz + uz * r + vz * q + fl.nz * lift;
            put3(px, py, pz, fl.pal, fl.nx + ux * 0.25, fl.ny + uy * 0.25, fl.nz + uz * 0.25, 20 + idx * 4 + p);
          }
        }
      }
      // Pale warm yellow center bead
      const sx = Math.round(ox + (cx + fl.nx * 0.8 - (cy + fl.ny * 0.8)));
      const sy = Math.round(oy + (cx + fl.nx * 0.8 + cy + fl.ny * 0.8) * 0.5 - (cz + fl.nz * 0.8));
      const d = cx + cy + cz + 1.4;
      if (sx >= 2 && sx < S - 2 && sy >= 2 && sy < S - 2 && d > dep[sy * S + sx] - 0.8) {
        dep[sy * S + sx] = d;
        oid[sy * S + sx] = 200 + idx;
        col[sy * S + sx] = CORE;
        dark[sy * S + sx] = fl.pal[0];
      }
    });

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Crisp solid cyan raindrops drifting softly past the petals (no heavy dark ring)
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k * 0.33) % 1;
      const gx = [19, 61, 28][k];
      const gy = Math.round(13 + p * 34);
      if (gx >= 3 && gx < S - 3 && gy >= 4 && gy < S - 4) {
        buf[(gy - 1) * S + gx] = RAIN[4];
        buf[gy * S + gx] = RAIN[3];
        buf[(gy + 1) * S + gx] = RAIN[2];
        if (!buf[gy * S + gx - 1]) buf[gy * S + gx - 1] = RAIN[1];
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_blue_hydrangea_iso;
},
function(){
const nat_lavender_sprig_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#23152e");
  const STEM = ramp("#1f422e", "#366b43", "#5c995c", "#93c981", "#c5ebaa");
  const BLOOM = ramp("#361a5c", "#5c2e96", "#8a4fd1", "#b880f7", "#e0c2ff");
  const TWINE = ramp("#5c3124", "#8c4f3a", "#cf8763", "#f2c299", "#ffe8cc");
  const GLINT = hex("#ffe88a");
  const PEARL = hex("#f6ebff");

  const LX = -0.30, LY = 0.50, LZ = 0.81;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.28 ? 1 : 0);
  const ox = 40, oy = 59;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function drawBud(cx, cy, cz, rx, rz, id) {
    for (let ph = -Math.PI * 0.45; ph <= Math.PI * 0.45; ph += 0.35) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.5) {
        const nx = cp * Math.cos(th), ny = cp * Math.sin(th), nz = sp;
        put3(cx + nx * rx, cy + ny * rx, cz + nz * rz, BLOOM, nx, ny, nz, id);
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const sway = Math.sin(t * Math.PI * 2);

    // Three diverging lavender stems tied neatly near their middle
    const stems = [
      { topX: -12.5, topY: -4.0, h: 45.0, phase: 0.0, botX: 6.5, botY: 2.0 },
      { topX: 0.0, topY: 1.5, h: 50.0, phase: 0.8, botX: 0.0, botY: -1.0 },
      { topX: 11.8, topY: -2.0, h: 43.0, phase: 1.6, botX: -6.0, botY: 1.5 }
    ];
    const tieZ = 16.5;

    stems.forEach((st, idx) => {
      for (let z = 0; z <= st.h; z += 0.38) {
        const q = (z - tieZ) / (st.h - tieZ);
        const qCl = Math.max(0, q);
        const bend = z < tieZ ? (tieZ - z) / tieZ : q;
        const x = z < tieZ
          ? st.botX * bend
          : st.topX * Math.pow(q, 1.15) + sway * Math.pow(qCl, 1.6) * 2.1;
        const y = z < tieZ
          ? st.botY * bend
          : st.topY * Math.pow(q, 1.15) + Math.cos(t * Math.PI * 2 + st.phase) * Math.pow(qCl, 1.5) * 0.6;
        const r = z < tieZ ? 1.25 : Math.max(0.7, 1.25 - qCl * 0.45);
        for (let a = 0; a < Math.PI * 2; a += 0.65) {
          put3(x + Math.cos(a) * r, y + Math.sin(a) * r, z, STEM, Math.cos(a), Math.sin(a), 0.1, 1 + idx);
        }

        // Narrow paired green lavender leaves below bloom spike
        if (z > 6 && z < 26 && Math.abs((z % 5.5) - 2.5) < 0.25) {
          for (const side of [-1, 1]) {
            const ang = (side > 0 ? 0.4 : 2.75) + idx * 0.5;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            for (let s = 0; s <= 1.0; s += 0.08) {
              const lr = s * 8.5;
              const lw = Math.sin(s * Math.PI) * 1.3;
              for (let w = -lw; w <= lw; w += 0.4) {
                put3(x + ca * lr - sa * w, y + sa * lr + ca * w, z + lr * 0.45, STEM, -sa * w, ca * w, 0.9, 10 + idx);
              }
            }
          }
        }
      }

      // Lush tiered whorls of tiny teardrop vivid-purple lavender flower buds
      const zStart = st.h - 21.5;
      for (let tier = 0; tier < 7; tier++) {
        const tz = zStart + tier * 3.1;
        const q = (tz - tieZ) / (st.h - tieZ);
        const cx = st.topX * Math.pow(q, 1.15) + sway * Math.pow(q, 1.6) * 2.1;
        const cy = st.topY * Math.pow(q, 1.15) + Math.cos(t * Math.PI * 2 + st.phase) * Math.pow(q, 1.5) * 0.6;
        const ringR = (3.4 - tier * 0.28) * (tier === 6 ? 0.5 : 1);
        const count = tier === 6 ? 3 : (tier < 2 ? 5 : 6);
        for (let b = 0; b < count; b++) {
          const a = (b / count) * Math.PI * 2 + tier * 0.65;
          const bx = cx + Math.cos(a) * ringR;
          const by = cy + Math.sin(a) * ringR;
          drawBud(bx, by, tz, tier === 6 ? 1.5 : 1.9, 2.3, 20 + idx * 40 + tier * 6 + b);
        }
      }
      // Crown tip bud
      const tipX = st.topX + sway * 2.1;
      const tipY = st.topY + Math.cos(t * Math.PI * 2 + st.phase) * 0.6;
      drawBud(tipX, tipY, st.h + 1.2, 1.8, 2.5, 190 + idx);
    });

    // Warm rustic twine wrap binding the 3 stems tightly at waist
    for (let z = tieZ - 2.6; z <= tieZ + 2.6; z += 0.42) {
      const twist = Math.sin(z * 1.4) * 0.35;
      const r = 3.2 + twist;
      for (let a = 0; a < Math.PI * 2; a += 0.22) {
        put3(Math.cos(a) * r, Math.sin(a) * r, z, TWINE, Math.cos(a), Math.sin(a), 0.3, 200, 0.4);
      }
    }
    // Small hanging twine ribbon tails on front-left
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 1.0; s += 0.05) {
        const px = 2.8 + side * s * 4.5 + sway * s * 0.8;
        const py = 2.6 + s * 3.8;
        const pz = tieZ - 1.2 - s * 7.5;
        put3(px, py, pz, TWINE, 0, 0.7, 0.5, 201 + (side > 0 ? 1 : 0), 0.6);
        put3(px + 0.4, py, pz, TWINE, 0, 0.7, 0.5, 201 + (side > 0 ? 1 : 0), 0.6);
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 3.6) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Floating aroma light motes drifting softly around purple spikes
    const motes = [[22, 16, 0.0], [58, 19, 0.35], [37, 10, 0.68]];
    motes.forEach(([mx, my, ph], mi) => {
      const p = (t + ph) % 1;
      const gx = mx + Math.round(Math.sin(p * Math.PI * 2 + mi) * 2);
      const gy = my - Math.round(p * 6);
      if (gx >= 3 && gx < S - 3 && gy >= 3 && gy < S - 3) {
        buf[gy * S + gx] = mi === 1 ? PEARL : GLINT;
        if (p > 0.25 && p < 0.72) {
          buf[gy * S + gx - 1] = PEARL;
          buf[gy * S + gx + 1] = PEARL;
          buf[(gy - 1) * S + gx] = PEARL;
          buf[(gy + 1) * S + gx] = PEARL;
        }
      }
    });
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_lavender_sprig_iso;
},
function(){
const nat_lotus_flower_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#211629");
  const PETAL = ramp("#7d1f48", "#bd366c", "#eb6796", "#ffa1c0", "#ffd1e0");
  const PETAL_TOP = ramp("#bd366c", "#eb6796", "#ffa1c0", "#ffd1e0", "#fff0f5");
  const PAD = ramp("#143b2f", "#1f613f", "#38914f", "#6bc464", "#adeb86");
  const GOLD = ramp("#ad6d14", "#c98b1c", "#e6a825", "#ffd84d", "#fff5ad");
  const WATER = ramp("#103847", "#1a5369", "#216e8a", "#4db0cc", "#9ee8f7");
  const FOAM = hex("#ebfcff");

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.82 ? 4 : l > 0.46 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 46;
  const SC = 0.85;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const breath = Math.sin(t * Math.PI * 2);

    // Rich tranquil teal-blue pond disc with expanding animated ripple rings
    const wR = 26.8;
    for (let x = -wR; x <= wR; x += 0.5) {
      for (let y = -wR; y <= wR; y += 0.5) {
        const d = Math.hypot(x, y);
        if (d > wR) continue;
        const rip = Math.sin(d * 0.72 - t * Math.PI * 4);
        const z = -2.2 + rip * 0.25;
        const sx = Math.round(ox + (x - y) * SC);
        const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
        if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) continue;
        const i = sy * S + sx;
        const dv = x + y + z;
        if (dv <= dep[i]) continue;
        dep[i] = dv;
        oid[i] = 1;
        if (d > wR - 1.4 || (d > 20.5 && rip > 0.76)) col[i] = d > wR - 0.9 ? FOAM : WATER[4];
        else if (rip > 0.35) col[i] = WATER[3];
        else if (rip < -0.5) col[i] = WATER[1];
        else col[i] = WATER[2];
        dark[i] = WATER[0];
      }
    }

    // Large circular glossy green lotus lily pad with crisp V-notch & veins
    const padR = 20.4;
    for (let r = 0.0; r <= padR; r += 0.42) {
      const n = Math.max(8, Math.ceil(r * 7.5));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const da = Math.abs(Math.atan2(Math.sin(a - 0.35), Math.cos(a - 0.35)));
        if (da < 0.26 && r > 2.2) continue;
        const waveEdge = r > padR - 2.0 ? Math.sin(a * 10) * 0.3 : 0;
        const pz = 0.2 + (r / padR) * 0.8 + waveEdge;
        const isVein = Math.abs(Math.sin(a * 4.5)) < 0.045 && r > 3.0;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        put3(px, py, pz + breath * 0.25, PAD, Math.cos(a) * 0.1, Math.sin(a) * 0.1, 1.0, 2);
        if (isVein) {
          const sx = Math.round(ox + (px - py) * SC);
          const sy = Math.round(oy + ((px + py) * 0.5 - (pz + breath * 0.25)) * SC);
          if (sx >= 2 && sx < S - 2 && sy >= 2 && sy < S - 2) col[sy * S + sx] = PAD[4];
        }
        if (r > padR - 0.8) {
          put3(px, py, pz - 1.2 + breath * 0.25, PAD, Math.cos(a), Math.sin(a), 0.1, 2);
        }
      }
    }

    // 3 concentric tiers of gracefully cupped pointed pink lotus petals
    const rings = [
      { n: 8, len: 16.0, w: 4.8, tilt: 0.44 + breath * 0.03, h0: 1.4, off: 0.1, pal: PETAL },
      { n: 7, len: 13.4, w: 4.4, tilt: 0.78 + breath * 0.04, h0: 2.2, off: 0.52, pal: PETAL },
      { n: 6, len: 10.4, w: 3.8, tilt: 1.12 + breath * 0.04, h0: 3.0, off: 0.95, pal: PETAL_TOP }
    ];
    let pid = 10;
    rings.forEach((R, ri) => {
      for (let k = 0; k < R.n; k++) {
        pid++;
        const a = R.off + (k / R.n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px0 = -sa, py0 = ca;
        for (let s = 0; s <= 1.0; s += 0.04) {
          const dist = Math.cos(R.tilt) * R.len * s + 1.8;
          const pz = R.h0 + Math.sin(R.tilt) * R.len * s + Math.sin(s * Math.PI) * (ri === 0 ? 1.8 : 2.6) - s * s * (ri === 0 ? 2.4 : 0.8);
          const w = R.w * Math.sin(Math.pow(s, 0.78) * Math.PI);
          for (let u = -w; u <= w; u += 0.38) {
            const cup = (u * u) / (R.w * R.w + 0.1) * 1.4;
            const x = ca * dist + px0 * u;
            const y = sa * dist + py0 * u;
            const nx = -ca * 0.35 + px0 * (u / (R.w + 0.1)) * 0.4;
            const ny = -sa * 0.35 + py0 * (u / (R.w + 0.1)) * 0.4;
            put3(x, y, pz + cup + breath * 0.3, s > 0.72 ? PETAL_TOP : R.pal, nx, ny, 0.85, pid);
          }
        }
      }
    });

    // Radiant golden seed pod & crown of yellow stamens
    for (let ph = 0; ph <= Math.PI * 0.5; ph += 0.18) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.32) {
        put3(cp * Math.cos(th) * 4.1, cp * Math.sin(th) * 4.1, 5.2 + sp * 3.9 + breath * 0.3, GOLD, cp * Math.cos(th), cp * Math.sin(th), sp, 60, 0.3);
      }
    }
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      for (let h = 0; h <= 2.3; h += 0.6) {
        put3(Math.cos(a) * (4.4 + h * 0.3), Math.sin(a) * (4.4 + h * 0.3), 6.2 + h + breath * 0.3, GOLD, Math.cos(a), Math.sin(a), 1.0, 61, 0.5);
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 3.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Sparkling water glint
    const tw = (t * 2) % 1;
    if (tw < 0.4) {
      const gx = 22, gy = 54;
      buf[gy * S + gx] = FOAM;
      if (tw > 0.1 && tw < 0.3) {
        buf[gy * S + gx - 1] = WATER[4];
        buf[gy * S + gx + 1] = WATER[4];
        buf[(gy - 1) * S + gx] = WATER[4];
        buf[(gy + 1) * S + gx] = WATER[4];
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_lotus_flower_iso;
},
function(){
const nat_potted_cactus_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#24151e");
  const POT = ramp("#591c18", "#943222", "#cc5232", "#ed824e", "#ffbd80");
  const SOIL = ramp("#1d1210", "#241614", "#402821", "#634034", "#8a5c4c");
  const CACTUS = ramp("#123b26", "#1f6338", "#389648", "#6bc95e", "#b4ed8a");
  const SPINE = hex("#fffbe6");
  const PEBBLE = hex("#e6e0c3");
  const FLOWER = ramp("#6e142e", "#bd2848", "#f04d66", "#ff949e", "#ffd9db");
  const CENTER = ramp("#8f590e", "#d68e1c", "#f5be36", "#ffe059", "#fff5ad");

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 56;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const bounce = Math.sin(t * Math.PI * 2);
    const wiggle = Math.sin(t * Math.PI * 4) * 0.45;

    // Terracotta saucer tray beneath pot
    for (let z = -2.2; z <= 0.4; z += 0.4) {
      const r = 13.0 + (z + 2.2) * 0.8;
      const n = Math.ceil(r * 7);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        put3(Math.cos(a) * r, Math.sin(a) * r, z, POT, Math.cos(a), Math.sin(a), 0.2, 1);
      }
    }

    // Flared terracotta clay pot body
    for (let z = 0.0; z <= 14.5; z += 0.36) {
      const q = z / 14.5;
      const r = 10.6 + q * 4.4;
      const n = Math.ceil(r * 7.5);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        put3(Math.cos(a) * r, Math.sin(a) * r, z, POT, Math.cos(a), Math.sin(a), -0.18, 2);
      }
    }

    // Thick rounded terracotta overhang rim collar
    for (let z = 13.6; z <= 19.2; z += 0.36) {
      const r = 16.4;
      const n = Math.ceil(r * 7.5);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const nz = z > 18.4 ? 0.8 : (z < 14.4 ? -0.4 : 0.0);
        put3(Math.cos(a) * r, Math.sin(a) * r, z, POT, Math.cos(a), Math.sin(a), nz, 3);
      }
    }
    // Flat thick rim top lip
    for (let r = 13.8; r <= 16.4; r += 0.4) {
      const n = Math.ceil(r * 7.5);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        put3(Math.cos(a) * r, Math.sin(a) * r, 19.2, POT, 0, 0, 1, 3);
      }
    }

    // Dark rich grainy soil bed inside pot
    for (let x = -14.2; x <= 14.2; x += 0.45) {
      for (let y = -14.2; y <= 14.2; y += 0.45) {
        const d2 = x * x + y * y;
        if (d2 > 196) continue;
        const grain = ((Math.sin(x * 3.1) * Math.cos(y * 2.7)) > 0.55) ? 0.3 : 0;
        put3(x, y, 17.8 + grain, SOIL, x * 0.04, y * 0.04, 1.0, 4);
      }
    }
    // Small pale decorative pebbles on soil
    const pebbles = [[-8.5, 5.5], [9.2, 4.0], [-4.0, 9.8], [3.5, -8.5]];
    pebbles.forEach(([px, py]) => {
      put3(px, py, 18.2, [PEBBLE, PEBBLE, PEBBLE, PEBBLE, PEBBLE], 0, 0, 1, 5, 0.3);
      put3(px + 0.5, py, 18.2, [PEBBLE, PEBBLE, PEBBLE, PEBBLE, PEBBLE], 0, 0, 1, 5, 0.3);
    });

    // Plump ribbed globular barrel cactus body with 10 crisp vertical fleshy ridges
    const cCz = 27.6;
    const nLat = 40, nLon = 96;
    for (let i = 0; i <= nLat; i++) {
      const ph = -Math.PI * 0.46 + (i / nLat) * (Math.PI * 0.96);
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let j = 0; j < nLon; j++) {
        const th = (j / nLon) * Math.PI * 2;
        const rib = 1.0 + 0.14 * Math.pow(Math.max(0, Math.cos(th * 5)), 1.4);
        const ribDark = Math.cos(th * 5) < -0.55;
        const rx = 12.2 * rib;
        const rz = 11.4;
        const x = rx * cp * Math.cos(th);
        const y = rx * cp * Math.sin(th);
        const z = cCz + rz * sp;
        if (z < 17.4) continue;
        // Rib shadow normal modulation for crisp lush vertical flutes
        const fluteN = Math.sin(th * 10) * 0.38;
        const nx = cp * Math.cos(th) - Math.sin(th) * fluteN;
        const ny = cp * Math.sin(th) + Math.cos(th) * fluteN;
        const nz = sp;
        put3(x, y, z, CACTUS, nx, ny, nz, 7);
      }
    }

    // Crisp rows of cream spine tufts along each cactus rib crest
    for (let r = 0; r < 10; r++) {
      const th = (r / 10) * Math.PI * 2;
      const rib = 1.14;
      for (const ph of [-0.55, -0.1, 0.35, 0.78]) {
        const cp = Math.cos(ph), sp = Math.sin(ph);
        const bx = 12.2 * rib * cp * Math.cos(th);
        const by = 12.2 * rib * cp * Math.sin(th);
        const bz = cCz + 11.4 * sp;
        if (bz < 19.0) continue;
        for (let l = 0.0; l <= 1.9; l += 0.48) {
          put3(bx + Math.cos(th) * cp * l, by + Math.sin(th) * cp * l, bz + sp * l, [SPINE, SPINE, SPINE, SPINE, SPINE], 0, 0, 1, 8, 0.7);
        }
      }
    }

    // Adorable bouncing bright ruby-red 6-petal flower on top of cactus
    const fz = cCz + 11.4 + bounce * 0.65;
    const fx = wiggle;
    const fy = -wiggle * 0.4;
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2 + bounce * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      for (let s = 0.1; s <= 1.0; s += 0.06) {
        const dist = 1.4 + s * 6.2;
        const pz = fz + Math.sin(s * Math.PI * 0.72) * 3.8 + s * 1.1;
        const w = Math.sin(Math.pow(s, 0.7) * Math.PI) * 2.55;
        for (let u = -w; u <= w; u += 0.38) {
          put3(fx + ca * dist + px0 * u, fy + sa * dist + py0 * u, pz, FLOWER, ca * 0.35, sa * 0.35, 0.9, 10 + p, 0.4);
        }
      }
    }
    // Sunny yellow dome pistil in flower center
    for (let ph = 0; ph <= Math.PI * 0.5; ph += 0.25) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.4) {
        put3(fx + cp * Math.cos(th) * 2.4, fy + cp * Math.sin(th) * 2.4, fz + 1.0 + sp * 2.3, CENTER, cp * Math.cos(th), cp * Math.sin(th), sp, 20, 0.8);
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.0) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Cute flower sparkle glint
    const tw = (t * 2) % 1;
    if (tw < 0.42) {
      const sx = 50, sy = 16;
      buf[sy * S + sx] = SPINE;
      if (tw > 0.10 && tw < 0.32) {
        buf[sy * S + sx - 1] = CENTER[4];
        buf[sy * S + sx + 1] = CENTER[4];
        buf[(sy - 1) * S + sx] = CENTER[4];
        buf[(sy + 1) * S + sx] = CENTER[4];
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_potted_cactus_iso;
},
function(){
const nat_mossy_rock_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#1d1a26");
  const STONE = ramp("#2b2e42", "#444a63", "#636b87", "#8a94b0", "#bcc6db");
  const MOSS = ramp("#163d28", "#246636", "#409c44", "#78cc54", "#b8ed79");
  const SUN_MOSS = ramp("#246636", "#409c44", "#78cc54", "#b8ed79", "#ebffa8");
  const MUSH = ramp("#6e1429", "#bd283b", "#f05151", "#ff998a", "#ffd4c9");
  const STEM = ramp("#6e533e", "#9e7d63", "#d9be9c", "#fff2db", "#fffbf0");
  const SPOT = hex("#fffbf0");
  const DAPPLE = hex("#fff099");

  const LX = -0.32, LY = 0.48, LZ = 0.82;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 50;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function rockRadius(th, ph) {
    return 1.0
      + 0.10 * Math.sin(th * 3 + 0.4) * Math.cos(ph)
      + 0.06 * Math.cos(th * 5 - ph * 2)
      - 0.05 * Math.sin(ph * 3);
  }

  function drawMushroom(mx, my, mz, scale, id) {
    for (let z = 0; z <= 3.8 * scale; z += 0.38) {
      const rr = 1.15 * scale;
      for (let a = 0; a < Math.PI * 2; a += 0.55) {
        put3(mx + Math.cos(a) * rr, my + Math.sin(a) * rr, mz + z, STEM, Math.cos(a), Math.sin(a), 0.1, id);
      }
    }
    for (let ph = -0.15; ph <= Math.PI * 0.5; ph += 0.14) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.22) {
        const rr = 3.2 * scale;
        const x = mx + rr * cp * Math.cos(th);
        const y = my + rr * cp * Math.sin(th);
        const z = mz + 3.8 * scale + 2.4 * scale * sp;
        const isSpot = (Math.abs(th - 0.8) < 0.28 && Math.abs(ph - 0.72) < 0.24) ||
                       (Math.abs(th - 2.6) < 0.28 && Math.abs(ph - 0.6) < 0.24) ||
                       (Math.abs(th - 4.4) < 0.26 && Math.abs(ph - 0.82) < 0.24);
        put3(x, y, z, isSpot ? [SPOT, SPOT, SPOT, SPOT, SPOT] : MUSH, cp * Math.cos(th), cp * Math.sin(th), sp, id + 1, 0.4);
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const dappleX = Math.sin(t * Math.PI * 2) * 8.0;
    const dappleY = Math.cos(t * Math.PI * 2) * 5.0;

    // Ground grass/soil pad supporting boulder
    for (let x = -21; x <= 21; x += 0.5) {
      for (let y = -21; y <= 21; y += 0.5) {
        if (x * x + y * y > 430) continue;
        put3(x, y, -2.2, x * x + y * y < 340 ? MOSS : STONE, 0, 0, 1, 1);
      }
    }

    // Smooth dense slate-gray forest boulder with velvety plush moss cushion cap
    const nLat = 56, nLon = 104;
    for (let i = 0; i <= nLat; i++) {
      const ph = -Math.PI * 0.25 + (i / nLat) * (Math.PI * 0.75);
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let j = 0; j < nLon; j++) {
        const th = (j / nLon) * Math.PI * 2;
        const mod = rockRadius(th, ph);
        const rx = 18.6 * mod, ry = 17.4 * mod, rz = 16.0 * mod;
        const x = rx * cp * Math.cos(th);
        const y = ry * cp * Math.sin(th);
        const z = 5.2 + rz * sp;
        if (z < -2.0) continue;

        const mossWave = 0.14 + Math.sin(th * 5 + 0.5) * 0.14 + Math.cos(th * 8 - 0.3) * 0.06;
        const isMoss = sp > mossWave;
        const mThick = isMoss ? 0.9 * Math.min(1, (sp - mossWave) * 5.0) : 0;
        const px = x + cp * Math.cos(th) * mThick;
        const py = y + cp * Math.sin(th) * mThick;
        const pz = z + sp * mThick;

        const dSun = Math.hypot(px - dappleX, py - dappleY);
        const inSun = dSun < 8.5;
        let pal = STONE;
        if (isMoss) pal = inSun ? SUN_MOSS : MOSS;
        else if (inSun && sp > -0.1) pal = [STONE[1], STONE[2], STONE[3], STONE[4], hex("#e6ecf7")];

        // Unified oid=2 so no noisy speck lines appear across the smooth boulder surface
        put3(px, py, pz, pal, cp * Math.cos(th), cp * Math.sin(th), sp, 2);
      }
    }

    // Companion rounded stone beside main boulder
    for (let ph = -Math.PI * 0.3; ph <= Math.PI * 0.5; ph += 0.14) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.22) {
        const px = 14.5 + cp * Math.cos(th) * 6.0;
        const py = 9.2 + cp * Math.sin(th) * 5.2;
        const pz = 0.8 + sp * 4.4;
        put3(px, py, pz, sp > 0.45 ? MOSS : STONE, cp * Math.cos(th), cp * Math.sin(th), sp, 4);
      }
    }

    // Tiny cute red-spotted forest mushrooms
    drawMushroom(-4.5, -2.5, 20.0, 1.35, 10);
    drawMushroom(1.8, -6.5, 18.4, 0.95, 14);
    drawMushroom(-11.2, 11.8, -1.6, 1.15, 18);

    // Sprouting forest grass blades around boulder base
    const tufts = [[-13.5, 4.0], [-4.0, 15.8], [6.5, 14.5], [16.5, -1.5]];
    tufts.forEach(([gx, gy], gi) => {
      for (let k = -1; k <= 1; k++) {
        for (let s = 0; s <= 4.5; s += 0.42) {
          put3(gx + k * s * 0.35 + Math.sin(t * Math.PI * 2 + gi) * s * 0.15, gy + s * 0.25, -1.6 + s * 1.1, SUN_MOSS, 0.2, 0.4, 0.9, 25 + gi);
        }
      }
    });

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.0) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Floating dappled sunbeam motes
    for (let k = 0; k < 2; k++) {
      const p = (t + k * 0.5) % 1;
      const sx = 29 + k * 21 + Math.round(Math.sin(p * Math.PI * 2) * 3);
      const sy = 19 + k * 7 - Math.round(p * 6);
      if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) {
        buf[sy * S + sx] = DAPPLE;
        if (p > 0.2 && p < 0.7) {
          buf[sy * S + sx - 1] = MOSS[4];
          buf[sy * S + sx + 1] = MOSS[4];
        }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_mossy_rock_iso;
},
function(){
const nat_starfish_coral_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#291624");
  const SAND = ramp("#6e4725", "#8c5e34", "#c48f54", "#e8c37c", "#faeaaf");
  const STAR = ramp("#7d1f1b", "#bd3a1e", "#f06c24", "#ffa142", "#ffd97d");
  const PEARL = hex("#fffbe6");
  const SHELL = ramp("#7d2e4e", "#b85478", "#e685a3", "#ffbdcf", "#ffebf0");
  const SHELL_IN = ramp("#33121e", "#4f1c2e", "#8c3852", "#b85478", "#e685a3");
  const FOAM = ramp("#154b61", "#216e8a", "#429ec4", "#70c7e6", "#9ee8ff");
  const WHITE = hex("#ebfcff");

  const LX = -0.32, LY = 0.48, LZ = 0.82;
  const tone = l => (l > 0.82 ? 4 : l > 0.46 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 46;
  const SC = 0.87;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const tide = Math.sin(t * Math.PI * 2);

    // Coastal golden sandbank + lapping turquoise sea wave edge
    const sandR = 25.0;
    for (let x = -sandR; x <= sandR; x += 0.48) {
      for (let y = -sandR; y <= sandR; y += 0.48) {
        const d = Math.hypot(x, y);
        if (d > sandR) continue;
        const q = d / sandR;
        const shoreEdge = 9.5 + tide * 3.5;
        const isWater = (x + y) > shoreEdge && q > 0.36;
        if (isWater) {
          const isFoam = (x + y) < shoreEdge + 3.2;
          const z = -1.6 + (isFoam ? 0.35 : 0.0);
          const sx = Math.round(ox + (x - y) * SC);
          const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
          if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) continue;
          const i = sy * S + sx;
          const dv = x + y + z;
          if (dv <= dep[i]) continue;
          dep[i] = dv;
          oid[i] = isFoam ? 2 : 1;
          col[i] = isFoam ? WHITE : (d > sandR - 2.0 ? FOAM[4] : ((x + y) > shoreEdge + 9.0 ? FOAM[2] : FOAM[3]));
          dark[i] = FOAM[0];
        } else {
          const bump = Math.sin(x * 0.45 + y * 0.3) * 0.35;
          const z = -1.4 + Math.cos(q * Math.PI * 0.5) * 4.2 + bump;
          put3(x, y, z, SAND, x * 0.05, y * 0.05, 0.98, 3);
        }
      }
    }

    // Bright tangerine-orange plump 5-armed 3D starfish
    const sCx = -7.0, sCy = 5.2, sCz = 2.6;
    for (let k = 0; k < 5; k++) {
      const a = 0.25 + (k / 5) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      for (let s = 0; s <= 1.0; s += 0.025) {
        const dist = s * 14.0;
        const w = 4.5 * Math.pow(1 - s, 0.85) + 0.4;
        const h = 4.1 * Math.pow(1 - s, 0.78) + 0.4;
        const curveZ = -s * s * 1.4;
        for (let u = -1; u <= 1; u += 0.08) {
          const wu = u * w;
          const arch = Math.sqrt(Math.max(0, 1 - u * u)) * h;
          const x = sCx + ca * dist + px0 * wu;
          const y = sCy + sa * dist + py0 * wu;
          const z = sCz + arch + curveZ;
          const isBead = Math.abs(u) < 0.22 && s > 0.12 && s < 0.86 && Math.abs(((s * 6) % 1) - 0.5) < 0.14;
          put3(x, y, z, isBead ? [PEARL, PEARL, PEARL, PEARL, PEARL] : STAR, px0 * u * 0.65 + ca * 0.18, py0 * u * 0.65 + sa * 0.18, Math.sqrt(Math.max(0.1, 1 - u * u)), 10 + k, isBead ? 0.3 : 0);
        }
      }
    }
    for (let ph = 0; ph <= Math.PI * 0.5; ph += 0.16) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.25) {
        const isDot = sp > 0.82 && Math.cos(th * 5) > 0.5;
        put3(sCx + cp * Math.cos(th) * 5.0, sCy + cp * Math.sin(th) * 5.0, sCz + 1.2 + sp * 4.3, isDot ? [PEARL, PEARL, PEARL, PEARL, PEARL] : STAR, cp * Math.cos(th), cp * Math.sin(th), sp, 16);
      }
    }

    // Cute pale-pink spiraling conical seashell
    const shX = 9.0, shY = -6.0, shZ = 2.0;
    const axisX = 0.68, axisY = -0.73;
    const perpX = -axisY, perpY = axisX;
    for (let s = 0; s <= 1.0; s += 0.014) {
      const along = -9.0 + s * 21.0;
      const twist = Math.sin(s * Math.PI * 6.5) * 0.8 * (1 - s * 0.5);
      const baseR = (1 - Math.pow(s, 0.92)) * 7.6 + 0.55;
      const r = baseR + twist;
      const cx = shX + axisX * along;
      const cy = shY + axisY * along;
      const cz = shZ + baseR * 0.72;
      const n = Math.max(12, Math.ceil(r * 10));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const ridge = Math.sin(s * Math.PI * 6.5) > 0.45 ? 0.35 : -0.15;
        const x = cx + perpX * ca * r;
        const y = cy + perpY * ca * r;
        const z = cz + sa * r * 0.92;
        if (z < 0.8) continue;
        if (s < 0.22 && ca < -0.18 && sa > -0.42 && sa < 0.52) {
          put3(x * 0.98 + shX * 0.02, y * 0.98 + shY * 0.02, z, SHELL_IN, -axisX, -axisY, 0.2, 21, -0.3);
        } else {
          put3(x, y, z, SHELL, perpX * ca + ridge * axisX * 0.5, perpY * ca + ridge * axisY * 0.5, sa, 20);
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 3.6) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Shimmering tide sparkle
    const sp = (t * 2) % 1;
    if (sp < 0.42) {
      const gx = 37 + Math.round(sp * 20);
      const gy = 33 + Math.round(Math.sin(sp * Math.PI) * 3);
      if (gx >= 3 && gx < S - 3 && gy >= 3 && gy < S - 3) {
        buf[gy * S + gx] = PEARL;
        if (sp > 0.10 && sp < 0.30) {
          buf[gy * S + gx - 1] = WHITE;
          buf[gy * S + gx + 1] = WHITE;
          buf[(gy - 1) * S + gx] = WHITE;
          buf[(gy + 1) * S + gx] = WHITE;
        }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_starfish_coral_iso;
},
function(){
const terr_forest_glade_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#1d1621");
  const GRASS = ramp("#163d28", "#266b38", "#42a346", "#7ad154", "#c2f078");
  const SUN_GRASS = ramp("#266b38", "#42a346", "#7ad154", "#c2f078", "#edffa8");
  const SOIL = ramp("#291511", "#381e18", "#5c3422", "#875132", "#b87849");
  const BARK = ramp("#2b1712", "#3b2119", "#633824", "#8f5532", "#bf7d4b");
  const RINGS = ramp("#7d5024", "#a66e38", "#d9a459", "#f5d184", "#fff0b5");
  const MUSH = ramp("#6e1429", "#bd283b", "#f05151", "#ff998a", "#ffd4c9");
  const STEM = ramp("#7d6652", "#a88c73", "#e6cfa8", "#fff7e6", "#ffffff");
  const GOLD = hex("#f5be29");
  const WHITE = hex("#fff7e6");

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 47;
  const SC = 0.85;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function drawMushroom(mx, my, mz, sc, id) {
    for (let z = 0; z <= 3.6 * sc; z += 0.38) {
      for (let a = 0; a < Math.PI * 2; a += 0.6) {
        put3(mx + Math.cos(a) * 1.1 * sc, my + Math.sin(a) * 1.1 * sc, mz + z, STEM, Math.cos(a), Math.sin(a), 0.1, id);
      }
    }
    for (let ph = -0.15; ph <= Math.PI * 0.5; ph += 0.18) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.25) {
        const rr = 3.0 * sc;
        const spot = (Math.abs(th - 1.1) < 0.3 && Math.abs(ph - 0.7) < 0.25) ||
                     (Math.abs(th - 3.3) < 0.3 && Math.abs(ph - 0.65) < 0.25) ||
                     (Math.abs(th - 5.2) < 0.28 && Math.abs(ph - 0.8) < 0.22);
        put3(mx + rr * cp * Math.cos(th), my + rr * cp * Math.sin(th), mz + 3.6 * sc + 2.2 * sc * sp,
          spot ? [WHITE, WHITE, WHITE, WHITE, WHITE] : MUSH, cp * Math.cos(th), cp * Math.sin(th), sp, id + 1, 0.4);
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const sunX = Math.sin(t * Math.PI * 2) * 10.0;
    const sunY = Math.cos(t * Math.PI * 2) * 7.0;
    const sway = Math.sin(t * Math.PI * 2) * 0.9;

    const H = 19.5;
    // Cutaway soil cliff walls + lush overhanging emerald grass cap
    for (let u = -H; u <= H; u += 0.42) {
      const lip = 2.0 + Math.sin(u * 0.48) * 1.1;
      for (let z = -11.5; z <= 0.6; z += 0.42) {
        const isCap = z > -lip;
        const layer = Math.sin(z * 0.9 + u * 0.2) > 0.4;
        const m = isCap ? GRASS : (layer ? SOIL : SOIL);
        put3(u, H, z, m, 0, 1, isCap ? 0.25 : 0, isCap ? 2 : 1);
        put3(H, u, z, m, 1, 0, isCap ? 0.25 : 0, isCap ? 2 : 1);
      }
    }
    // Lush undulating top grass surface with drifting dappled sunlight
    for (let x = -H; x <= H; x += 0.44) {
      for (let y = -H; y <= H; y += 0.44) {
        const h = Math.sin(x * 0.16) * Math.cos(y * 0.16) * 0.85;
        const inSun = Math.hypot(x - sunX, y - sunY) < 9.5;
        put3(x, y, 0.8 + h, inSun ? SUN_GRASS : GRASS, Math.cos(x * 0.16) * 0.1, Math.sin(y * 0.16) * 0.1, 1.0, 2);
      }
    }

    // Large cozy tree stump in center-back with flared roots & golden growth rings
    const sx0 = -2.2, sy0 = -2.8;
    // Flared roots gripping lawn
    for (let k = 0; k < 5; k++) {
      const a = k * 1.25 + 0.45;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let s = 0; s <= 1.0; s += 0.05) {
        const r = 6.2 + s * 6.2;
        const rz = (1 - s) * 4.5 + 0.4;
        const tr = 2.6 * (1 - s * 0.55);
        for (let u = 0; u < 10; u++) {
          const ua = (u / 10) * Math.PI * 2;
          put3(sx0 + ca * r + Math.cos(ua) * tr * 0.6, sy0 + sa * r + Math.sin(ua) * tr * 0.6, rz + Math.sin(ua) * tr * 0.6, BARK, ca, sa, 0.65, 3);
        }
      }
    }
    // Grooved bark cylinder
    const stumpH = 12.6;
    for (let z = 0.0; z <= stumpH; z += 0.36) {
      const q = z / stumpH;
      const r = 9.4 - q * 1.5;
      const n = 56;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const groove = Math.sin(a * 11) * 0.42;
        put3(sx0 + Math.cos(a) * (r + groove), sy0 + Math.sin(a) * (r + groove), z, BARK, Math.cos(a), Math.sin(a), groove * 0.2, 4);
      }
    }
    // Sunlit cut stump top with concentric growth rings
    for (let r = 0.0; r <= 7.8; r += 0.38) {
      const n = Math.max(8, Math.ceil(r * 7.5));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const isRing = Math.abs(Math.sin(r * 1.7)) < 0.22;
        const px = sx0 + Math.cos(a) * r;
        const py = sy0 + Math.sin(a) * r;
        put3(px, py, stumpH + 0.1, r > 7.1 ? BARK : RINGS, Math.cos(a) * 0.1, Math.sin(a) * 0.1, 1.0, 5);
        if (isRing && r < 7.0) {
          const sx = Math.round(ox + (px - py) * SC);
          const sy = Math.round(oy + ((px + py) * 0.5 - stumpH - 0.1) * SC);
          if (sx >= 2 && sx < S - 2 && sy >= 2 && sy < S - 2) col[sy * S + sx] = RINGS[1];
        }
      }
    }

    // Two tiny red-spotted forest mushrooms nestled beside stump
    drawMushroom(-10.5, 6.2, 0.8, 1.25, 10);
    drawMushroom(-5.8, 10.6, 0.8, 0.9, 14);

    // Swaying cute white daisy flowers with golden centers around front grass
    const daisies = [[9.5, 8.2], [12.5, 1.5], [2.5, 12.8], [-12.2, -3.5]];
    daisies.forEach(([fx, fy], fi) => {
      const sw = sway * (fi % 2 === 0 ? 1 : -0.8);
      for (let z = 0.6; z <= 4.2; z += 0.45) {
        const q = (z - 0.6) / 3.6;
        put3(fx + sw * q, fy, z, GRASS, 0, 0.4, 0.9, 20 + fi);
      }
      const tx = fx + sw, ty = fy, tz = 4.6;
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        put3(tx + Math.cos(pa) * 1.5, ty + Math.sin(pa) * 1.5, tz, [WHITE, WHITE, WHITE, WHITE, WHITE], 0, 0, 1, 25 + fi, 0.4);
      }
      put3(tx, ty, tz + 0.3, [GOLD, GOLD, GOLD, GOLD, GOLD], 0, 0, 1, 30 + fi, 0.7);
    });

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.0) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Dappled sunbeam sparkle hovering over glade
    const tw = (t * 2) % 1;
    if (tw < 0.42) {
      const gx = 37 + Math.round(sunX * 0.4);
      const gy = 26 + Math.round(sunY * 0.2);
      if (gx >= 3 && gx < S - 3 && gy >= 3 && gy < S - 3) {
        buf[gy * S + gx] = RINGS[4];
        if (tw > 0.12 && tw < 0.30) {
          buf[gy * S + gx - 1] = SUN_GRASS[4];
          buf[gy * S + gx + 1] = SUN_GRASS[4];
          buf[(gy - 1) * S + gx] = SUN_GRASS[4];
          buf[(gy + 1) * S + gx] = SUN_GRASS[4];
        }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return terr_forest_glade_iso;
},
function(){
const terr_stone_path_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#1d1824");
  const GRASS = ramp("#163d28", "#266b38", "#42a346", "#7ad154", "#c2f078");
  const SOIL = ramp("#291612", "#381f1a", "#5c3624", "#875436", "#ab724e");
  const DIRT = ramp("#3d2d22", "#594233", "#85684d", "#ab8d6b", "#cfaf8a");
  const STONE = ramp("#3b4259", "#5c6580", "#828ca8", "#adb7cf", "#dce3f0");
  const STONE_HI = ramp("#5c6580", "#828ca8", "#adb7cf", "#dce3f0", "#f5f8fc");
  const PINK = ramp("#a84569", "#d46a90", "#ff9ec0", "#ffd9e6", "#ffffff");
  const YELLOW = ramp("#b88212", "#e0ab22", "#ffd43b", "#fff5ad", "#ffffff");

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.82 ? 4 : l > 0.46 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 47;
  const SC = 0.84;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  const pathCenterX = y => Math.sin(y * 0.115) * 6.5;

  // Distinct well-spaced rounded gray stepping stones along the curved trail
  const stones = [
    [-2.8, -14.8, 3.8, 2.7], [4.0, -13.6, 2.9, 2.2],
    [-4.8, -8.8, 3.9, 2.8], [2.4, -7.8, 3.1, 2.3],
    [-5.6, -2.5, 3.7, 2.8], [1.6, -1.6, 3.4, 2.5],
    [-3.8, 3.8, 3.8, 2.8], [3.5, 4.6, 3.3, 2.4],
    [-0.5, 10.2, 3.9, 2.7], [6.8, 10.8, 2.9, 2.3],
    [2.5, 16.0, 3.7, 2.5]
  ];

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const sheen = -24.0 + t * 52.0;
    const sway = Math.sin(t * Math.PI * 2) * 0.85;

    const H = 19.6;
    // Cutaway soil block walls with emerald grass turf overhang lip
    for (let u = -H; u <= H; u += 0.45) {
      const lip = 2.1 + Math.sin(u * 0.5) * 1.0;
      const inPathFront = Math.abs(u - pathCenterX(H)) < 8.6;
      for (let z = -11.0; z <= 0.6; z += 0.45) {
        const isCap = z > -lip && !inPathFront;
        const isDirtLip = z > -1.8 && inPathFront;
        put3(u, H, z, isCap ? GRASS : (isDirtLip ? DIRT : SOIL), 0, 1, isCap ? 0.25 : 0, isCap ? 2 : 1);
        const isCapR = z > -lip;
        put3(H, u, z, isCapR ? GRASS : SOIL, 1, 0, isCapR ? 0.25 : 0, isCapR ? 2 : 1);
      }
    }

    // Lush grass banks flanking warm dirt cobblestone bed
    for (let x = -H; x <= H; x += 0.48) {
      for (let y = -H; y <= H; y += 0.48) {
        const cx = pathCenterX(y);
        const dist = Math.abs(x - cx);
        if (dist < 8.4) {
          put3(x, y, 0.2, DIRT, 0, 0, 1.0, 3);
        } else {
          const edgeRise = Math.min(1, (dist - 8.4) * 0.6);
          put3(x, y, 0.4 + edgeRise * 0.7, GRASS, x > cx ? -0.15 : 0.15, 0, 1.0, 2);
        }
      }
    }

    // Distinct pillowy gray cobblestones with dark recessed mortar border
    stones.forEach(([sx0, sy0, rx, ry], idx) => {
      const diag = sx0 + sy0 * 0.5;
      const lit = Math.abs(diag - sheen) < 6.0;
      const pal = lit ? STONE_HI : STONE;
      for (let u = -rx; u <= rx; u += 0.36) {
        for (let v = -ry; v <= ry; v += 0.36) {
          const q = (u * u) / (rx * rx) + (v * v) / (ry * ry);
          if (q > 1.0) continue;
          const x = sx0 + u, y = sy0 + v;
          if (Math.abs(x) > H - 0.3 || Math.abs(y) > H - 0.3) continue;
          const bevel = q > 0.62 ? Math.sqrt(Math.max(0, 1 - (q - 0.62) / 0.38)) : 1.0;
          const z = 0.3 + bevel * 2.1;
          const nx = q > 0.62 ? (u / rx) * 0.85 : 0.0;
          const ny = q > 0.62 ? (v / ry) * 0.85 : 0.0;
          // Crisp dark rim right on cobblestone edge separates each stepping stone clearly
          put3(x, y, z, q > 0.86 ? [STONE[0], STONE[0], STONE[0], STONE[0], STONE[0]] : pal, nx, ny, 0.9, 10 + idx);
        }
      }
    });

    // Swaying wildflowers lining path banks
    const flowers = [
      [-14.2, -9.8, PINK], [-14.8, 6.2, YELLOW], [-11.8, 14.0, PINK],
      [11.2, -12.0, YELLOW], [13.0, -2.5, PINK], [14.5, 11.0, YELLOW]
    ];
    flowers.forEach(([fx, fy, fPal], fi) => {
      const sw = sway * (fi % 2 === 0 ? 1 : -0.9);
      for (let k = -1; k <= 1; k++) {
        for (let s = 0; s <= 3.6; s += 0.45) {
          put3(fx + k * s * 0.42 + sw * 0.3, fy + s * 0.2, 1.0 + s * 0.85, GRASS, 0, 0.3, 0.9, 30 + fi);
        }
      }
      const hx = fx + sw * 0.8, hy = fy, hz = 5.0;
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2 + 0.4;
        put3(hx + Math.cos(a) * 1.4, hy + Math.sin(a) * 1.4, hz, fPal, 0, 0, 1, 40 + fi, 0.5);
      }
      const cc = fPal === PINK ? YELLOW[3] : PINK[3];
      put3(hx, hy, hz + 0.3, [cc, cc, cc, cc, cc], 0, 0, 1, 50 + fi, 0.7);
    });

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 2.8) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return terr_stone_path_iso;
},
function(){
const terr_desert_dune_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#2b1819");
  const SAND = ramp("#7d3d1e", "#b86327", "#de8f31", "#f5bd45", "#ffde73");
  const SAND_HI = ramp("#b86327", "#de8f31", "#f5bd45", "#ffde73", "#fff2ad");
  const CACTUS = ramp("#143b28", "#206338", "#3b9649", "#70cc5c", "#b8ed85");
  const BLOOM = ramp("#8f1e36", "#bd2848", "#f04d66", "#ff99a8", "#ffd9df");
  const DUST = ramp("#de8f31", "#f5bd45", "#ffd447", "#ffe899", "#fff6d1");

  const LX = -0.35, LY = 0.52, LZ = 0.78;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 47;
  const SC = 0.84;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  // Sweeping S-curve desert sand dune ridge crest
  function duneZ(x, y) {
    const ridge = -2.2 + Math.sin(y * 0.12) * 5.2;
    const d = x - ridge;
    const peak = d < 0
      ? 14.5 * Math.exp(-(d * d) / 210)
      : 14.5 * Math.exp(-(d * d) / 68);
    const ripple = Math.sin(x * 0.78 + y * 0.25) * 0.42;
    return 0.5 + peak + ripple;
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const H = 20.0;

    // Cutaway sandstone/sand block flanks with subtle strata lines
    for (let u = -H; u <= H; u += 0.52) {
      const zTopL = duneZ(u, H);
      for (let z = -10.5; z <= zTopL; z += 0.52) {
        const strata = Math.sin(z * 0.85 + u * 0.12) > 0.35;
        put3(u, H, z, strata ? SAND_HI : SAND, 0, 1, strata ? 0.12 : -0.1, 1);
      }
      const zTopR = duneZ(H, u);
      for (let z = -10.5; z <= zTopR; z += 0.52) {
        const strata = Math.sin(z * 0.85 - u * 0.12) > 0.35;
        put3(H, u, z, strata ? SAND_HI : SAND, 1, 0, strata ? 0.12 : -0.1, 1);
      }
    }

    // Golden rippled wind-carved sand dune top surface
    for (let x = -H; x <= H; x += 0.52) {
      for (let y = -H; y <= H; y += 0.52) {
        const z = duneZ(x, y);
        const zx = duneZ(x + 0.5, y) - duneZ(x - 0.5, y);
        const zy = duneZ(x, y + 0.5) - duneZ(x, y - 0.5);
        const ridgeDist = Math.abs(x - (-2.2 + Math.sin(y * 0.12) * 5.2));
        const isCrest = ridgeDist < 1.6;
        const pal = isCrest ? SAND_HI : (zx < -0.15 ? SAND_HI : SAND);
        put3(x, y, z, pal, -zx * 0.95, -zy * 0.95, 1.0, isCrest ? 3 : 2);
      }
    }

    // Charming ribbed green saguaro cactus with two side arms & pink flower
    const cx = -7.5, cy = -3.8, cz = duneZ(cx, cy) - 0.8;
    // Main trunk
    for (let z = 0; z <= 18.5; z += 0.36) {
      const topRound = z > 15.8 ? Math.sqrt(Math.max(0.05, 1 - Math.pow((z - 15.8) / 2.9, 2))) : 1.0;
      const r = 3.2 * topRound;
      const n = Math.max(10, Math.ceil(r * 7.5));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const flute = 1 + 0.12 * Math.cos(a * 6);
        put3(cx + Math.cos(a) * r * flute, cy + Math.sin(a) * r * flute, cz + z, CACTUS, Math.cos(a), Math.sin(a), z > 16 ? 0.6 : 0.1, 10);
      }
    }
    // Left arm curving outward & upward
    for (let s = 0; s <= 1.0; s += 0.04) {
      const ax = cx - 2.6 - Math.sin(s * Math.PI * 0.5) * 4.2;
      const az = cz + 6.8 + s * s * 6.5;
      const r = 1.9 * (s > 0.88 ? Math.max(0.3, (1 - s) * 6) : 1.0);
      for (let a = 0; a < Math.PI * 2; a += 0.45) {
        put3(ax + Math.cos(a) * r, cy + Math.sin(a) * r, az, CACTUS, Math.cos(a), Math.sin(a), 0.25, 11);
      }
    }
    // Right arm curving outward & upward
    for (let s = 0; s <= 1.0; s += 0.04) {
      const ax = cx + 2.6 + Math.sin(s * Math.PI * 0.5) * 3.8;
      const az = cz + 9.2 + s * s * 5.2;
      const r = 1.75 * (s > 0.88 ? Math.max(0.3, (1 - s) * 6) : 1.0);
      for (let a = 0; a < Math.PI * 2; a += 0.45) {
        put3(ax + Math.cos(a) * r, cy + Math.sin(a) * r, az, CACTUS, Math.cos(a), Math.sin(a), 0.25, 12);
      }
    }
    // Tiny rosy desert flower perched on top of cactus
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      put3(cx + Math.cos(pa) * 1.4, cy + Math.sin(pa) * 1.4, cz + 19.2, BLOOM, Math.cos(pa) * 0.3, Math.sin(pa) * 0.3, 1.0, 13, 0.4);
    }
    put3(cx, cy, cz + 19.6, DUST, 0, 0, 1, 14, 0.6);

    // Animated golden wind-blown sand streaks drifting off the dune crest
    for (let k = 0; k < 5; k++) {
      const p = (t * 2 + k * 0.2) % 1;
      const y0 = -13.0 + k * 6.5;
      const rx = -2.2 + Math.sin(y0 * 0.12) * 5.2;
      const rz = duneZ(rx, y0) + 1.2 + Math.sin(p * Math.PI) * 1.8;
      const len = 6.5 * Math.sin(p * Math.PI);
      for (let s = 0; s <= len; s += 0.55) {
        const px = rx + p * 12.0 + s;
        if (px > 21) continue;
        put3(px, y0 - p * 2.0, rz + s * 0.08, DUST, -0.3, 0.5, 1.0, 30 + k, 1.2);
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return terr_desert_dune_iso;
},
function(){
const terr_magma_spring_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#170d1a");
  const ROCK = ramp("#1c1724", "#2e2638", "#453b54", "#635675", "#86769c");
  const CRUST = ramp("#3b1218", "#5c1d24", "#9e2e24", "#e05a28", "#ff8a1f");
  const LAVA = [hex("#78111c"), hex("#bd2222"), hex("#eb4d1e"), hex("#ff8a1f"), hex("#ffd138"), hex("#fff4a3")];

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 47;
  const SC = 0.84;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function putGlow(x, y, z, c, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    col[i] = c;
    dark[i] = LAVA[0];
  }

  function rimRadius(a) {
    return 14.5 + Math.sin(a * 4 + 0.3) * 1.4 + Math.cos(a * 7 - 0.5) * 0.9;
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const H = 20.0;

    // Jagged dark basalt cutaway cliff walls with thin glowing lava fissures
    for (let u = -H; u <= H; u += 0.48) {
      for (let z = -11.5; z <= 1.2; z += 0.48) {
        const crackL = Math.abs(u - Math.sin(z * 0.55) * 2.2 + 3.0) < 0.55 && z > -8.0;
        if (crackL) {
          putGlow(u, H, z, z > -3.5 ? LAVA[4] : LAVA[3], 3, 0.2);
        } else {
          put3(u, H, z, ROCK, 0, 1, Math.sin(u * 0.65 + z * 0.45) * 0.16, 1);
        }
        const crackR = Math.abs(u - 5.0 - Math.cos(z * 0.6) * 2.0) < 0.5 && z > -7.0;
        if (crackR) {
          putGlow(H, u, z, z > -2.5 ? LAVA[3] : LAVA[2], 3, 0.2);
        } else {
          put3(H, u, z, ROCK, 1, 0, Math.sin(u * 0.7) * 0.2, 1);
        }
      }
    }

    // Volcanic basalt rim & sunken churning glowing magma spring
    for (let x = -H; x <= H; x += 0.48) {
      for (let y = -H; y <= H; y += 0.48) {
        const d = Math.hypot(x, y);
        const a = Math.atan2(y, x);
        const rIn = rimRadius(a);
        if (d < rIn - 0.5) {
          // Churning incandescent magma surface glowing hottest near center
          const q = d / (rIn - 0.5);
          const swirl = Math.sin(d * 0.7 - t * Math.PI * 2 + Math.sin(a * 3) * 0.8);
          const heat = (1 - q * 0.85) + swirl * 0.22;
          const idx = heat > 0.92 ? 5 : heat > 0.74 ? 4 : heat > 0.52 ? 3 : heat > 0.30 ? 2 : heat > 0.14 ? 1 : 0;
          putGlow(x, y, -0.8 + swirl * 0.25, LAVA[idx], 2);
        } else if (d < rIn + 4.8) {
          // Raised craggy dark basalt crater lip with warm orange inner underglow
          const q = (d - (rIn - 0.5)) / 5.3;
          const arch = Math.sin(q * Math.PI);
          const crag = Math.sin(a * 9 + d * 0.4) * 0.9;
          const z = 1.0 + arch * 4.6 + crag;
          const pal = q < 0.28 ? CRUST : ROCK;
          const nx = -Math.cos(a) * Math.cos(q * Math.PI) * 0.7;
          const ny = -Math.sin(a) * Math.cos(q * Math.PI) * 0.7;
          put3(x, y, z, pal, nx, ny, 0.85, q < 0.28 ? 4 : 5);
        } else {
          // Outer rocky volcanic apron
          const h = Math.sin(x * 0.45) * Math.cos(y * 0.45) * 1.1;
          put3(x, y, 0.8 + h, ROCK, Math.cos(x * 0.45) * 0.25, Math.sin(y * 0.45) * 0.25, 0.95, 5);
        }
      }
    }

    // Small craggy basalt boulders framing back-left ridge
    const rocks = [[-13.5, -13.0, 4.5, 5.2], [11.5, -13.5, 3.8, 4.2]];
    rocks.forEach(([rx, ry, rad, hh], ri) => {
      for (let ph = -0.15; ph <= Math.PI * 0.5; ph += 0.22) {
        const cp = Math.cos(ph), sp = Math.sin(ph);
        for (let th = 0; th < Math.PI * 2; th += 0.3) {
          const jagged = 1 + Math.sin(th * 4 + ri) * 0.14;
          put3(rx + rad * cp * Math.cos(th) * jagged, ry + rad * cp * Math.sin(th) * jagged, 1.5 + hh * sp * jagged,
            ROCK, cp * Math.cos(th), cp * Math.sin(th), sp, 8 + ri);
        }
      }
    });

    // 3 staggered inflating & popping molten magma bubbles
    const bubbles = [
      { x: -3.5, y: 2.2, phase: 0.0, maxR: 4.1 },
      { x: 4.8, y: -3.5, phase: 0.36, maxR: 3.5 },
      { x: -1.2, y: -6.2, phase: 0.70, maxR: 3.0 }
    ];
    bubbles.forEach((b, bi) => {
      const p = (t + b.phase) % 1;
      if (p < 0.76) {
        // Inflate smoothly from small dome to taut bright yellow bubble
        const grow = p / 0.76;
        const rr = 0.8 + Math.sin(grow * Math.PI * 0.5) * b.maxR;
        const nLat = 12, nLon = 18;
        for (let i = 0; i <= nLat; i++) {
          const ph = (i / nLat) * Math.PI * 0.55;
          const cp = Math.cos(ph), sp = Math.sin(ph);
          for (let j = 0; j < nLon; j++) {
            const th = (j / nLon) * Math.PI * 2;
            const px = b.x + rr * cp * Math.cos(th);
            const py = b.y + rr * cp * Math.sin(th);
            const pz = -0.6 + rr * sp;
            const idx = sp > 0.72 || grow > 0.82 ? 5 : sp > 0.42 ? 4 : 3;
            putGlow(px, py, pz, LAVA[idx], 20 + bi, 0.5);
          }
        }
      } else {
        // Pop burst into tiny rising glowing ember sparks
        const burst = (p - 0.76) / 0.24;
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + bi;
          const ex = b.x + Math.cos(a) * (1.5 + burst * 4.5);
          const ey = b.y + Math.sin(a) * (1.5 + burst * 4.5);
          const ez = 1.5 + Math.sin(burst * Math.PI) * 7.5;
          putGlow(ex, ey, ez, burst < 0.5 ? LAVA[5] : LAVA[4], 30 + bi, 1.0);
        }
      }
    });

    // Ambient floating fiery sparks drifting gently upward
    for (let k = 0; k < 3; k++) {
      const p = (t + k * 0.33) % 1;
      const sx = -8 + k * 8 + Math.sin(p * Math.PI * 2 + k) * 3.0;
      const sy = 4 - k * 4;
      const sz = 4 + p * 21;
      putGlow(sx, sy, sz, p < 0.5 ? LAVA[5] : LAVA[3], 40 + k, 1.5);
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return terr_magma_spring_iso;
}
]);
