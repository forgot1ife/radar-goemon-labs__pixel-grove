window.pixelBatch("9311-iso",[
function(){
const stat_notebook_spiral_iso = (() => {
  // リングノート　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 44, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [22, 26, 56], L = [235, 246, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#19182b"), W = hx("#ffffff"), GLEAM = hx("#bfe2ff");
  const cover = ramp("#3876cf", 0.56);
  const coverD = ramp("#20498c", 0.58);
  const coverSheen = ramp("#7fc2ff", 0.28);
  const paper = ramp("#f4f7fc", 0.30);
  const paperEdge = ramp("#dce3f0", 0.36);
  const ruleLine = flat("#9ec0e8");
  const metal = ramp("#b8c2d6", 0.54);
  const metalHi = flat("#f5f9ff");
  const label = ramp("#f4f7fc", 0.22);
  const acc = ramp("#f2c14e", 0.38);
  const hole = flat("#151c33");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const curl = Math.pow(Math.max(0, Math.sin(ph - 0.3)), 1.5);
    const curlSize = curl * 13.5;
    const sheen = -26 + (t / P) * 60;

    // Notebook lies flat-isometric: spine along x=-14, cover extends x=-14..14, y=-19..19, thickness z=-3..4.2
    const x0 = -14.5, x1 = 14.5, y0 = -19.5, y1 = 19.5;
    const zBot = -3.8, zTop = 3.2;

    // 1. Back blue hard cover bottom plate (slightly wider overhang at right/front)
    for (let y = y0; y <= y1 + 0.8; y += 0.45) {
      for (let z = zBot - 1.2; z <= zBot; z += 0.45) {
        plot(x1 + 0.8, y, z, 1, 0, 0, coverD, 1, 1);
      }
    }
    for (let x = x0; x <= x1 + 0.8; x += 0.45) {
      for (let z = zBot - 1.2; z <= zBot; z += 0.45) {
        plot(x, y1 + 0.8, z, 0, 1, 0, coverD, 1, 1);
      }
    }

    // 2. Thick cream/white paper page stack (right & front faces visible)
    for (let y = y0 + 0.3; y <= y1; y += 0.45) {
      for (let z = zBot; z <= zTop - 0.4; z += 0.42) {
        const stripe = ((Math.round(z * 1.8) & 1) === 0) ? paper : paperEdge;
        plot(x1, y, z, 1, 0, 0, stripe, 2);
      }
    }
    for (let x = x0 + 0.3; x <= x1; x += 0.45) {
      for (let z = zBot; z <= zTop - 0.4; z += 0.42) {
        const stripe = ((Math.round(z * 1.8) & 1) === 0) ? paper : paperEdge;
        plot(x, y1, z, 0, 1, 0, stripe, 2);
      }
    }

    // 3. Revealed white ruled page surface underneath curling bottom-right corner (+x, +y)
    const cutVal = (x1 + y1) - curlSize;
    if (curlSize > 0.8) {
      for (let y = y0; y <= y1; y += 0.42) {
        for (let x = x0; x <= x1; x += 0.42) {
          if (x + y <= cutVal) continue;
          const isLine = ((Math.floor((y - y0) / 3.2) !== Math.floor((y - 0.42 - y0) / 3.2))) && y > y0 + 3;
          const sh = (x + y < cutVal + 2.2) ? paperEdge : (isLine ? ruleLine : paper);
          plot(x, y, zTop - 0.3, 0, 0, 1, sh, 3);
        }
      }
    }

    // 4. Front blue textured cover with corner curl cut & blank label plaque
    for (let y = y0; y <= y1 + 0.6; y += 0.42) {
      for (let x = x0; x <= x1 + 0.6; x += 0.42) {
        const s = x + y;
        if (curlSize > 1.2 && s > cutVal) continue;
        let mat = cover;
        // Spine groove near spiral rings
        if (x > x0 + 3.8 && x < x0 + 4.7) mat = coverD;
        else if (x >= x0 + 4.7 && x < x0 + 5.6) mat = coverSheen;
        // Diagonal glossy sheen sweep
        else if (Math.abs((x * 0.7 + y * 0.85) - sheen) < 2.2 && x > x0 + 5.8) mat = coverSheen;
        // Blank white geometric label plaque with gold bottom stripe (no text!)
        if (x >= -4.5 && x <= 9.5 && y >= -12.5 && y <= -2.5) {
          const rim = x < -3.7 || x > 8.7 || y < -11.7 || y > -3.3;
          if (rim) mat = coverD;
          else if (y > -5.5 && y < -4.0) mat = acc;
          else mat = label;
        }
        // Subtle gold accent corner band at top-right (-y, +x)
        if (x - y > 24 && x - y < 26.8 && x > 6 && y < -10) mat = acc;
        // Clean subtle woven blue cover (no noisy checkerboard specks)
        plot(x, y, zTop + 0.6, 0, 0, 1, mat, 4, 1);
      }
    }
    // Thin blue cover bevel edge along visible right & front borders
    for (let y = y0; y <= y1 + 0.6; y += 0.42) {
      if (curlSize > 1.2 && x1 + 0.6 + y > cutVal) continue;
      plot(x1 + 0.6, y, zTop + 0.1, 1, 0, 0, coverD, 4, 1);
    }
    for (let x = x0; x <= x1 + 0.6; x += 0.42) {
      if (curlSize > 1.2 && x + y1 + 0.6 > cutVal) continue;
      plot(x, y1 + 0.6, zTop + 0.1, 0, 1, 0, coverD, 4, 1);
    }

    // 5. Physically curling 3D cover corner triangle lifting smoothly upward!
    if (curlSize > 1.2) {
      for (let d = 0; d <= curlSize; d += 0.42) {
        const sOrig = cutVal + d;
        const frac = d / curlSize;
        // Curve corner upward & back along normal (-1,-1)
        const liftX = -frac * curlSize * 0.72;
        const liftY = -frac * curlSize * 0.72;
        const liftZ = Math.sin(frac * Math.PI * 0.62) * curlSize * 0.75 + 0.75;
        const span = curlSize - d;
        for (let k = -span; k <= span; k += 0.42) {
          const ox = (sOrig + k) * 0.5;
          const oy = (sOrig - k) * 0.5;
          if (ox > x1 + 0.5 || oy > y1 + 0.5) continue;
          const nx = 0.55 * frac, ny = 0.55 * frac, nz = 0.85 - frac * 0.5;
          plot(ox + liftX, oy + liftY, zTop + liftZ, nx, ny, nz, frac < 0.12 ? coverSheen : paper, 5, 1);
        }
      }
    }

    // 6. Punched dark spiral holes + 9 gleaming 3D silver spiral wire rings along left spine (x = x0)
    for (let i = 0; i < 9; i++) {
      const ry = -16.0 + i * 4.0;
      // Dark punched hole on top cover
      for (let dy = -0.7; dy <= 0.7; dy += 0.4) {
        for (let dx = -0.7; dx <= 0.7; dx += 0.4) {
          plot(x0 + 2.0 + dx, ry + dy, zTop + 0.68, 0, 0, 1, hole, 6);
        }
      }
      // 3D curved twin-wire silver ring arching over spine edge
      const ringGlint = Math.abs(ry - (sheen - 4)) < 5.0;
      for (let a = -0.5; a <= Math.PI * 1.45; a += 0.16) {
        const rx = x0 + 0.2 + Math.cos(a + Math.PI * 0.5) * 3.0;
        const rz = 0.0 + Math.sin(a + Math.PI * 0.5) * 5.2;
        const mat = (ringGlint || (rz > 3.5 && rx < x0)) ? metalHi : metal;
        const rWire = 0.72;
        for (let wy = -0.5; wy <= 0.5; wy += 0.5) {
          plot(rx, ry + wy, rz, -Math.sin(a), 0, Math.cos(a), typeof mat === "number" ? [mat, mat, mat, mat, mat] : mat, 7 + i, 1);
          plot(rx, ry + wy, rz + rWire * 0.5, 0, 0, 1, typeof mat === "number" ? [mat, mat, mat, mat, mat] : mat, 7 + i, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Crisp corner twinkle when curl peaks
    const curl = Math.pow(Math.max(0, Math.sin((t / P) * Math.PI * 2 - 0.3)), 1.5);
    if (curl > 0.72) {
      const gx = 40, gy = 54;
      buf[gy * S + gx] = W;
      buf[gy * S + gx - 1] = GLEAM; buf[gy * S + gx + 1] = GLEAM;
      buf[(gy - 1) * S + gx] = GLEAM; buf[(gy + 1) * S + gx] = GLEAM;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_notebook_spiral_iso;
},
function(){
const stat_crayon_box_iso = (() => {
  // クレヨン箱　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [44, 24, 22], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#261a14");
  const boxY = ramp("#f0b82e", 0.50);
  const boxD = ramp("#c9891e", 0.54);
  const stripeR = ramp("#d93e2b", 0.50);
  const stripeW = ramp("#f5ead3", 0.30);
  const inner = flat("#593716");
  const wrapW = ramp("#f5efe2", 0.28);

  const CRAYONS = [
    ramp("#e03840", 0.52), // Red
    ramp("#f57c20", 0.50), // Orange
    ramp("#f5cc27", 0.44), // Yellow
    ramp("#34ad54", 0.52), // Green
    ramp("#3482e0", 0.52), // Blue
    ramp("#8f46c9", 0.54)  // Purple
  ];

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function drawCrayon(cx, cy, zBase, mat, id) {
    const r = 3.05, bodyH = 26.0, tipH = 8.5;
    // Cylindrical waxy barrel with crisp white wrapper collar band
    for (let z = zBase; z <= zBase + bodyH; z += 0.5) {
      const h = z - zBase;
      const isBand = h > 19.5 && h < 23.0;
      const isLine = h > 18.7 && h <= 19.5;
      for (let k = 0; k < 28; k++) {
        const a = (k / 28) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.32) continue;
        plot(cx + ca * r, cy + sa * r, z, ca, sa, 0.08, isBand ? wrapW : (isLine ? [OUT, OUT, OUT, OUT, OUT] : mat), id);
      }
    }
    // Conical waxy crayon tip
    for (let dz = 0; dz <= tipH; dz += 0.45) {
      const u = dz / tipH;
      const rr = Math.max(0.25, r * (1 - u * 0.88));
      const n = Math.max(10, Math.ceil(rr * 9));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        plot(cx + ca * rr, cy + sa * rr, zBase + bodyH + dz, ca * 0.88, sa * 0.88, 0.46, mat, id);
      }
    }
    // Rounded flat tip cap
    plot(cx, cy, zBase + bodyH + tipH + 0.1, 0, 0, 1, mat, id);
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const x0 = -21.5, x1 = 21.5, y0 = -6.8, y1 = 6.8;
    const zBot = -4.0, zBack = 25.0, zFront = 19.5;

    // 1. Back wall & dark interior cardboard cavity
    for (let z = zBot; z <= zBack; z += 0.48) {
      for (let x = x0; x <= x1; x += 0.48) {
        plot(x, y0, z, 0, 1, 0, z > zBack - 1.5 ? boxY : inner, 1);
        plot(x, y0 - 0.9, z, 0, -1, 0, boxD, 1);
      }
    }
    for (let x = x0; x <= x1; x += 0.48) {
      plot(x, y0 - 0.45, zBack, 0, 0, 1, boxY, 1, 1);
    }

    // 2. Left & right outer/inner folded box side walls
    for (let z = zBot; z <= zBack; z += 0.48) {
      for (let y = y0; y <= y1; y += 0.48) {
        // Right visible side wall (+x)
        const u = (z - zBot) / (zBack - zBot);
        const topSlope = zBack - (y - y0) / (y1 - y0) * (zBack - zFront);
        if (z <= topSlope) {
          let mat = boxY;
          if (z > 4.0 && z < 10.5) mat = stripeR;
          else if (z >= 10.5 && z < 11.8) mat = stripeW;
          else if (z > topSlope - 0.9) mat = boxD;
          plot(x1, y, z, 1, 0, 0, mat, 2, 1);
          void u;
        }
        // Left interior wall (-x)
        if (z <= zBack - 0.5) plot(x0, y, z, 1, 0, 0, inner, 3);
      }
    }

    // 3. Six round 3D rainbow crayons rising in a smooth left-to-right wave!
    for (let i = 0; i < 6; i++) {
      const cx = -16.8 + i * 6.72;
      const wave = Math.sin(ph - i * 0.72) * 3.8;
      drawCrayon(cx, -0.2, 6.0 + wave, CRAYONS[i], 10 + i);
    }

    // 4. Front yellow paper box face (+y) with scalloped cutout & chevron stripes (NO text!)
    for (let x = x0; x <= x1; x += 0.44) {
      const u = (x - x0) / (x1 - x0);
      const dip = Math.sin(u * Math.PI) * 5.0;
      const topZ = zFront - dip;
      for (let z = zBot; z <= topZ; z += 0.44) {
        let mat = boxY;
        if (z > topZ - 1.1) mat = boxY;
        else if (z < zBot + 1.0) mat = boxD;
        else if (z >= 4.2 && z <= 10.2) {
          // Bold playful chevron zigzag stripe band
          const chev = Math.abs((((x - x0) % 7.2) + 7.2) % 7.2 - 3.6);
          const cy = 6.2 + chev * 0.72;
          if (Math.abs(z - cy) < 1.35) mat = stripeR;
          else if (z < 5.6) mat = stripeW;
        } else if (z >= 1.8 && z < 3.0) {
          mat = stripeR;
        }
        plot(x, y1, z, 0, 1, 0, mat, 4, 1);
      }
      // Subtle top cardboard lip thickness
      plot(x, y1 - 0.35, topZ + 0.1, 0, 0, 1, boxY, 4, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_crayon_box_iso;
},
function(){
const stat_scissors_blue_iso = (() => {
  // 青い工作ばさみ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 41, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [22, 24, 52], L = [235, 246, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#181929"), W = hx("#ffffff"), M4 = hx("#e8f2ff");
  const blue = ramp("#2e78db", 0.56);
  const metal = ramp("#b8c2d8", 0.54);
  const metalHi = flat("#f5f9ff");
  const pivotG = ramp("#e0be63", 0.45);
  const slot = flat("#181929");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function drawHalf(ang, isTop, sheenPos, id) {
    const side = isTop ? 1 : -1;
    const zBase = isTop ? 1.8 : -0.6;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const put = (lx, ly, lz, nx, ny, nz, mat, h = 0, partOff = 0) => {
      const wx = lx * ca - ly * sa;
      const wy = lx * sa + ly * ca;
      plot(wx, wy, zBase + lz, nx * ca - ny * sa, nx * sa + ny * ca, nz, mat, id + partOff, h);
    };

    // 1. Silver tapered blade with rounded safety tip (lx: -2 .. 23)
    const thick = 1.6;
    for (let lx = -2.5; lx <= 23.2; lx += 0.44) {
      const t = Math.max(0, lx / 21.5);
      const yEdge = side * (-2.2 + t * 0.85);
      const ySpine = side * (3.2 - t * 1.9);
      const yMin = Math.min(yEdge, ySpine), yMax = Math.max(yEdge, ySpine);
      const yMid = (yMin + yMax) * 0.5;
      const tipR = (yMax - yMin) * 0.5 + 0.5;
      for (let ly = yMin; ly <= yMax; ly += 0.42) {
        if (lx > 19.2 && ((lx - 19.2) ** 2 + (ly - yMid) ** 2) > tipR * tipR) continue;
        const dS = Math.abs(lx - sheenPos);
        const mat = (dS < 2.2 && isTop) ? metalHi : metal;
        put(lx, ly, thick, 0, side * 0.12, 1, mat, 1, 0);
        // Side bevel wall of steel blade
        if (Math.abs(ly - yMax) < 0.5 || Math.abs(ly - yMin) < 0.5 || lx > 19.2) {
          for (let lz = 0; lz <= thick; lz += 0.45) {
            put(lx, ly, lz, lx > 19 ? 0.6 : 0, ly > yMid ? 1 : -1, 0.2, metal, 1, 0);
          }
        }
      }
    }

    // 2. Blue plastic handle neck & ergonomic rounded 3D torus finger loop
    for (let lx = -11.5; lx <= 0.6; lx += 0.44) {
      const yA = side > 0 ? -1.4 : -5.0;
      const yB = side > 0 ? 5.0 : 1.4;
      for (let ly = yA; ly <= yB; ly += 0.44) {
        for (let lz = 0; lz <= 3.1; lz += 0.55) {
          put(lx, ly, lz, 0, (ly > (yA + yB) * 0.5 ? 0.5 : -0.5), lz > 2.4 ? 1 : 0.15, blue, 1, 10);
        }
      }
    }
    // Chunky 3D torus finger handle loop
    const lcx = isTop ? -16.8 : -17.6;
    const lcy = isTop ? 5.6 : -6.2;
    const Rx = isTop ? 7.2 : 8.0, Ry = isTop ? 6.2 : 6.6;
    const rTube = 2.45;
    for (let u = 0; u < 80; u++) {
      const th = (u / 80) * Math.PI * 2;
      const ct = Math.cos(th), st = Math.sin(th);
      const bx = lcx + ct * Rx, by = lcy + st * Ry;
      for (let v = 0; v < 26; v++) {
        const ph = (v / 26) * Math.PI * 2;
        const cp = Math.cos(ph), sp = Math.sin(ph);
        if (sp < -0.45) continue;
        const px0 = bx + ct * cp * rTube;
        const py0 = by + st * cp * rTube;
        const pz0 = 1.6 + sp * rTube;
        put(px0, py0, pz0, ct * cp, st * cp, sp, blue, 0, 10);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    const cycle = t % 24;
    let spread;
    if (cycle < 10) spread = 0.08 + Math.sin((cycle / 10) * Math.PI * 0.5) * 0.36;
    else if (cycle < 15) spread = 0.44 - ((cycle - 10) / 5) * 0.38;
    else spread = 0.06 + Math.sin(((cycle - 15) / 9) * Math.PI) * 0.14;

    const baseAng = -0.35;
    const sheenPos = -2 + ((t % 24) / 24) * 26;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    drawHalf(baseAng - spread, false, sheenPos, 1);
    drawHalf(baseAng + spread, true, sheenPos, 30);

    // 3D brass central pivot screw cap
    for (let z = 3.2; z <= 5.4; z += 0.4) {
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        plot(Math.cos(a) * 2.1, Math.sin(a) * 2.1, z, Math.cos(a), Math.sin(a), 0.15, pivotG, 60, 1);
      }
    }
    for (let y = -1.9; y <= 1.9; y += 0.42) {
      for (let x = -1.9; x <= 1.9; x += 0.42) {
        if (x * x + y * y > 3.8) continue;
        plot(x, y, 5.45, 0, 0, 1, Math.abs(y) < 0.35 ? slot : pivotG, 60, 1);
      }
    }

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Metallic snip spark right when blades close!
    if (cycle === 14 || cycle === 15) {
      const gx = 61, gy = 38;
      buf[gy * S + gx] = W;
      for (let k = 1; k <= 2; k++) {
        const c = k === 2 ? M4 : W;
        buf[gy * S + gx - k] = c; buf[gy * S + gx + k] = c;
        buf[(gy - k) * S + gx] = c; buf[(gy + k) * S + gx] = c;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_scissors_blue_iso;
},
function(){
const stat_stapler_red_iso = (() => {
  // 赤いホッチキス　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [36, 16, 28], L = [255, 224, 212];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#211419"), W = hx("#ffffff"), SPARK = hx("#ffe278");
  const red = ramp("#d9323a", 0.56);
  const redGloss = flat("#ffebe6");
  const rubber = ramp("#323647", 0.58);
  const metal = ramp("#b4bed4", 0.54);
  const metalHi = flat("#f5f9ff");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  // Axis-aligned 3D rounded box sampler
  function box(x0, x1, y0, y1, z0, z1, matFn, id, h = 1) {
    for (let x = x0; x <= x1; x += 0.44) {
      for (let y = y0; y <= y1; y += 0.44) {
        plot(x, y, z1, 0, 0, 1, matFn(x, y, z1, 0, 0, 1), id, h);
      }
      for (let z = z0; z <= z1; z += 0.44) {
        plot(x, y1, z, 0, 1, 0, matFn(x, y1, z, 0, 1, 0), id, h);
      }
    }
    for (let y = y0; y <= y1; y += 0.44) {
      for (let z = z0; z <= z1; z += 0.44) {
        plot(x1, y, z, 1, 0, 0, matFn(x1, y, z, 1, 0, 0), id, h);
      }
    }
  }

  function build(t) {
    const c = t % 24;
    let press;
    if (c < 7) press = 0;
    else if (c < 11) press = (c - 6) / 4;
    else if (c < 13) press = 1;
    else if (c < 19) press = 1 - Math.sin(((c - 12) / 7) * Math.PI * 0.5);
    else press = 0;

    const sq = press > 0.85 ? -0.7 : 0;

    // 1. Dark rubber base pad + red molded lower chassis
    box(-21, 21, -7.5, 7.5, -5.5 + sq, -1.8 + sq, () => rubber, 1, 1);
    box(-20.5, 20.5, -7.0, 7.0, -1.8 + sq, 2.2 + sq, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 && x > 8.5 && x < 18.5 && Math.abs(y) < 4.5) {
        return Math.abs(y) < 0.7 && x > 11 && x < 16 ? rubber : metal;
      }
      return red;
    }, 2, 1);

    // 2. Rear vertical pivot hinge column + silver rivet bolt
    box(-20.5, -13.5, -6.8, 6.8, 2.2 + sq, 11.2 + sq, () => red, 3, 1);
    for (let dy = -1.2; dy <= 1.2; dy += 0.4) {
      for (let dx = -1.2; dx <= 1.2; dx += 0.4) {
        if (dx * dx + dy * dy > 1.5) continue;
        plot(-17.0 + dx, 7.1, 7.8 + sq + dy, 0, 1, 0, metalHi, 4, 1);
      }
    }

    // 3. Hinged interior silver staple track rail (pivots around x = -17, z = 7.8)
    const railAng = 0.22 - press * 0.17;
    const caR = Math.cos(railAng), saR = Math.sin(railAng);
    for (let lx = 0; lx <= 36; lx += 0.46) {
      for (let ly = -4.6; ly <= 4.6; ly += 0.46) {
        const rx = -17 + lx * caR;
        const rz = 6.2 + sq + lx * saR;
        plot(rx, ly, rz + 2.4, -saR, 0, caR, lx > 6 && lx < 30 && Math.abs(ly) < 2.2 ? metalHi : metal, 5, 1);
      }
      for (let lz = 0; lz <= 2.4; lz += 0.46) {
        const rx = -17 + lx * caR - lz * saR;
        const rz = 6.2 + sq + lx * saR + lz * caR;
        plot(rx, 4.6, rz, 0, 1, 0, metal, 5, 1);
        if (lx > 35.4) {
          for (let ly = -4.6; ly <= 4.6; ly += 0.46) {
            plot(rx, ly, rz, caR, 0, saR, metal, 5, 1);
          }
        }
      }
    }

    // 4. Glossy rounded candy-apple red upper cover arm
    const topAng = 0.42 - press * 0.36;
    const caT = Math.cos(topAng), saT = Math.sin(topAng);
    const sheenX = -10 + ((t % 24) / 24) * 52;
    const putArm = (lx, ly, lz, nx, ny, nz, mat) => {
      const wx = -17 + lx * caT - lz * saT;
      const wz = 8.4 + sq + lx * saT + lz * caT;
      const wnx = nx * caT - nz * saT;
      const wnz = nx * saT + nz * caT;
      plot(wx, ly, wz, wnx, ny, wnz, mat, 6, 0);
    };
    for (let lx = -3.0; lx <= 39.5; lx += 0.44) {
      const u = (lx + 3.0) / 42.5;
      const arch = Math.sin(Math.min(1, u * 1.1) * Math.PI) * 2.8;
      const hArm = 8.2 + arch - (lx > 35 ? (lx - 35) * 0.55 : 0) - (lx < 0 ? (-lx) * 0.5 : 0);
      // Rounded glossy top surface
      for (let ly = -6.8; ly <= 6.8; ly += 0.44) {
        const yCurve = Math.sqrt(Math.max(0.0, 1 - (ly / 7.2) ** 2));
        const lz = hArm * (0.68 + yCurve * 0.32);
        const isGloss = Math.abs(lx - sheenX) < 3.2 && Math.abs(ly + 1.8) < 2.8 && lx > 4 && lx < 32;
        putArm(lx, ly, lz, 0, ly / 9.5, 0.92, isGloss ? redGloss : red);
      }
      // Left-front side face (+y)
      for (let lz = 0; lz <= hArm * 0.68; lz += 0.44) {
        putArm(lx, 6.8, lz, 0, 1, 0, lx > 37 && lz < 4 ? rubber : red);
      }
      // Nose cap (+x)
      if (lx > 39.0) {
        for (let ly = -6.8; ly <= 6.8; ly += 0.44) {
          for (let lz = 0; lz <= hArm * 0.72; lz += 0.44) {
            putArm(lx, ly, lz, 1, 0, 0, lz < 3.6 ? rubber : red);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    const c = t % 24;
    const press = c >= 10 && c <= 12;

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let ch = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { ch = lin[j]; break; }
        }
        buf[i] = ch;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Crisp click spark burst when stapler presses down!
    if (press) {
      const gx = 61, gy = 54;
      buf[gy * S + gx] = SPARK;
      buf[(gy - 2) * S + gx + 1] = W;
      buf[(gy - 3) * S + gx + 3] = SPARK;
      buf[(gy - 1) * S + gx + 4] = W;
      buf[(gy - 4) * S + gx - 1] = SPARK;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_stapler_red_iso;
},
function(){
const stat_pen_case_zip_iso = (() => {
  // ファスナー筆箱　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 56, K = 1.16;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [26, 36, 72], L = [235, 250, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#1b2033");
  const bag = ramp("#76b7e3", 0.52);
  const bagD = ramp("#4e8cb8", 0.54);
  const stitch = flat("#d9f2ff");
  const inner = flat("#1c2b47");
  const metal = ramp("#b4bed4", 0.54);
  const metalHi = flat("#ffffff");
  const tag = ramp("#e8eef7", 0.30);
  const yellow = ramp("#ffd23a", 0.46);
  const wood = ramp("#e0be94", 0.42);
  const pink = ramp("#f594a8", 0.42);
  const red = ramp("#e3424a", 0.52);
  const lead = flat("#202438");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  // Oriented 3D cylindrical writing utensil (pencil or red pen)
  function utensil(p0, dir, lenU, r, isRed, id) {
    const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const ax = dir[0] / dl, ay = dir[1] / dl, az = dir[2] / dl;
    let ux = ay, uy = -ax, uz = 0;
    const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const dist = t * lenU;
      let rr = r, mat;
      if (isRed) {
        if (t > 0.84) { rr = r * Math.max(0.2, 1 - (t - 0.84) / 0.16 * 0.8); mat = metal; }
        else mat = red;
      } else {
        if (t < 0.12) mat = pink;
        else if (t < 0.22) mat = metal;
        else if (t < 0.78) mat = yellow;
        else if (t < 0.92) { rr = r * (1 - (t - 0.78) / 0.22); mat = wood; }
        else { rr = r * Math.max(0.15, 1 - (t - 0.78) / 0.22); mat = lead; }
      }
      const cx = p0[0] + ax * dist, cy = p0[1] + ay * dist, cz = p0[2] + az * dist;
      for (let k = 0; k < 22; k++) {
        const a = (k / 22) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa, ny = uy * ca + vy * sa, nz = uz * ca + vz * sa;
        const clip = isRed && t > 0.35 && t < 0.7 && sa > 0.85;
        plot(cx + nx * (clip ? rr + 0.6 : rr), cy + ny * (clip ? rr + 0.6 : rr), cz + nz * (clip ? rr + 0.6 : rr), nx, ny, nz, clip ? metalHi : mat, id, clip ? 1 : 0);
      }
    }
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const penBob = Math.sin(ph) * 0.9;
    const redBob = Math.sin(ph - 1.1) * 1.0;
    const pullAng = Math.sin(ph) * 0.35;

    // 1. Peeking yellow wooden pencil & glossy red ballpoint pen rising proudly from open mouth!
    utensil([3.5, -1.0, 8.2 + penBob], [0.22, -0.22, 0.95], 21.5, 2.35, false, 10);
    utensil([10.0, 0.5, 7.6 + redBob], [0.50, -0.25, 0.83], 20.5, 2.15, true, 12);

    // 2. Plump rounded 3D sky-blue canvas pouch (super-ellipsoid body along x: -19..19, y: -9..9, z: 0..14)
    for (let x = -19.5; x <= 19.5; x += 0.40) {
      const xn = x / 20.0;
      const cap = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(xn), 3.2)), 0.34);
      const ry = 9.0 * cap, rz = 7.4 * cap;
      // Zipper opens cleanly along top ridge between x = -1.5 and x = 14.5 (closed rounded right cap!)
      const openAmt = (x > -1.5 && x < 14.5) ? Math.sin(((x + 1.5) / 16.0) * Math.PI) * 0.58 : 0;
      for (let k = 0; k < 68; k++) {
        const a = (k / 68) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (openAmt > 0.05 && sa > 1.0 - openAmt) continue;
        const y = ca * ry;
        const z = 7.0 + sa * rz;
        if (ca + sa * 0.6 < -0.58 && Math.abs(xn) < 0.8) continue;

        let mat = bag;
        // Clean woven cloth tag on front-left (+y, -x)
        if (x > -13.0 && x < -7.0 && ca > 0.65 && z > 3.2 && z < 7.2) {
          const rim = x < -12.2 || x > -7.8 || z < 3.8 || z > 6.6;
          mat = rim ? bagD : tag;
        } else if (Math.abs(z - 1.5) < 0.7 && ca > 0.5 && ((Math.round(x) & 1) === 0)) {
          mat = bagD;
        }
        plot(x, y, z, xn * 0.55, ca / Math.max(1, ry), sa / Math.max(1, rz), mat, 1);
      }
      // Dark interior floor inside open zipper mouth
      if (openAmt > 0.08) {
        for (let y = -ry * 0.68; y <= ry * 0.68; y += 0.65) {
          plot(x, y, 8.2, 0, 0, 1, inner, 2);
        }
      }
      // Gleaming silver metal zipper teeth lining both rims of top opening!
      const tooth = ((Math.round(x * 1.6) & 1) === 0) ? metalHi : metal;
      if (openAmt <= 0.05) {
        plot(x, -0.45, 7.0 + rz + 0.3, 0, 0, 1, tooth, 3, 1);
        plot(x, 0.45, 7.0 + rz + 0.3, 0, 0, 1, tooth, 3, 1);
      } else {
        const yGap = Math.sqrt(Math.max(0, 1 - (1 - openAmt) ** 2)) * ry;
        const zGap = 7.0 + (1 - openAmt) * rz;
        plot(x, yGap, zGap + 0.25, 0, 0.7, 0.7, tooth, 3, 1);
        plot(x, -yGap, zGap + 0.25, 0, -0.7, 0.7, tooth, 3, 1);
      }
    }

    // 3. Silver zipper slider body & swinging pendulum pull tab
    for (let dx = -1.6; dx <= 1.6; dx += 0.40) {
      for (let dy = -1.3; dy <= 1.3; dy += 0.40) {
        plot(-1.5 + dx, dy, 14.9, 0, 0, 1, metalHi, 5, 1);
      }
    }
    const px0 = -1.5, py0 = 1.6, pz0 = 14.4;
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const lx = Math.sin(pullAng) * u * 7.8;
      const lz = -Math.cos(pullAng) * u * 7.8;
      const hw = u < 0.35 ? 1.0 : 1.75;
      for (let w = -hw; w <= hw; w += 0.45) {
        if (u > 0.5 && u < 0.78 && Math.abs(w) < 0.6) continue;
        plot(px0 + lx + w, py0 + u * 2.5 + 7.2 * Math.sin(u * 0.7), pz0 + lz - u * 1.4, 0, 1, 0.2, w < 0 ? metalHi : metal, 6, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let ch = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { ch = lin[j]; break; }
        }
        buf[i] = ch;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Subtle sparkle on silver pen tip
    const sp = t % 24;
    if (sp < 7) {
      const r = [0, 1, 2, 1, 0, 0, 0][sp];
      if (r > 0) {
        buf[16 * S + 56] = metalHi[0];
        for (let k = 1; k <= r; k++) {
          buf[16 * S + 56 - k] = stitch[0]; buf[16 * S + 56 + k] = stitch[0];
          buf[(16 - k) * S + 56] = stitch[0]; buf[(16 + k) * S + 56] = stitch[0];
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pen_case_zip_iso;
},
function(){
const stat_whiteboard_mini_iso = (() => {
  // ミニホワイトボード　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [44, 52, 82], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#202438"), W = hx("#ffffff"), SH0 = hx("#cce8ff"), SH1 = hx("#e8f6ff");
  const frameR = ramp("#d8e0ef", 0.46);
  const board = ramp("#f5f9fc", 0.24);
  const sheenA = flat("#d4edff");
  const sheenB = flat("#ffffff");
  const steel = ramp("#94a2ba", 0.54);
  const rubber = flat("#2d3548");
  const blue = ramp("#296cd9", 0.54);
  const markerW = ramp("#f2f6fc", 0.28);
  const wood = ramp("#c9884c", 0.50);
  const felt = ramp("#2c384e", 0.54);
  const acc = flat("#ffab52");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function box(x0, x1, y0, y1, z0, z1, matFn, id, h = 1) {
    const st = 0.62;
    for (let x = x0; x <= x1; x += st) {
      for (let y = y0; y <= y1; y += st) plot(x, y, z1, 0, 0, 1, matFn(x, y, z1, 0, 0, 1), id, h);
      for (let z = z0; z <= z1; z += st) plot(x, y1, z, 0, 1, 0, matFn(x, y1, z, 0, 1, 0), id, h);
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) plot(x1, y, z, 1, 0, 0, matFn(x1, y, z, 1, 0, 0), id, h);
    }
  }

  function build(t) {
    const sheenPos = -24 + (t / P) * 62;
    const markerBob = Math.sin((t / P) * Math.PI * 2) * 0.35;

    // 1. A-frame gray metal stand legs + rubber feet + crossbar
    for (const sx of [-15.5, 15.5]) {
      for (let s = 0; s <= 14; s++) {
        const u = s / 14;
        const yf = -1.0 + u * 6.5, yb = -1.0 - u * 7.0, z = 8.0 - u * 11.5;
        box(sx - 1.1, sx + 1.1, yf - 0.9, yf + 0.9, z - 0.7, z + 0.7, () => steel, 1, 0);
        box(sx - 1.1, sx + 1.1, yb - 0.9, yb + 0.9, z - 0.7, z + 0.7, () => steel, 2, 0);
      }
      box(sx - 1.6, sx + 1.6, -8.5, 6.8, -4.4, -2.9, () => [rubber, rubber, rubber, rubber, rubber], 3, 1);
    }
    box(-16.0, 16.0, 1.0, 2.8, 0.8, 2.4, () => steel, 4, 1);

    // 2. Crisp beveled white frame panel (x: -19.5..19.5, y: -2.2..1.5, z: 7.5..33.5) with solid closed corners
    const lean = 0.14;
    const putTilted = (lx, ly, lz, nx, ny, nz, mat, id, h = 1) => {
      const dz = lz - 10;
      plot(lx, ly - dz * lean, 10 + dz, nx, ny + nz * lean * 0.2, nz, mat, id, h);
    };
    for (let x = -19.5; x <= 19.5; x += 0.56) {
      for (let z = 7.5; z <= 33.5; z += 0.56) {
        const inBoard = x >= -16.8 && x <= 16.8 && z >= 10.5 && z <= 30.8;
        let mat = frameR;
        if (inBoard) {
          if (x < -16.0 || z > 30.0) mat = steel;
          else {
            const dS = Math.abs((x + z * 0.65) - sheenPos);
            mat = dS < 2.2 ? sheenB : (dS < 4.8 ? sheenA : board);
          }
        }
        putTilted(x, 1.5, z, 0, 1, 0, mat, inBoard ? 6 : 5, inBoard ? 0 : 1);
      }
      for (let y = -2.2; y <= 1.5; y += 0.56) putTilted(x, y, 33.5, 0, 0, 1, frameR, 5, 1);
    }
    for (let z = 7.5; z <= 33.5; z += 0.56) {
      for (let y = -2.2; y <= 1.5; y += 0.56) putTilted(19.5, y, z, 1, 0, 0, frameR, 5, 1);
    }

    // 3. Bottom aluminum/white marker tray shelf extending forward (+y)
    box(-18.5, 18.5, 1.2, 7.6, 7.0, 9.2, (x, y, z, nx, ny, nz) => nz > 0.5 ? frameR : (z < 7.8 ? steel : frameR), 7, 1);

    // 4. Tiny wooden-top felt eraser resting on left side of tray
    box(-14.2, -5.8, 2.2, 6.2, 9.2, 11.4, () => felt, 8, 1);
    box(-14.2, -5.8, 2.2, 6.2, 11.4, 13.8, (x, y, z) => z < 12.1 ? [acc, acc, acc, acc, acc] : wood, 9, 1);

    // 5. Royal-blue & white dry-erase marker resting cleanly along tray
    const rM = 1.65;
    for (let x = -1.5; x <= 14.5; x += 0.46) {
      const isCap = x < 4.5;
      const isBand = x > 6.2 && x < 7.6;
      const isEnd = x > 13.0;
      const mat = isCap || isBand || isEnd ? blue : markerW;
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.3) continue;
        plot(x, 4.4 + ca * rM, 10.9 + sa * rM + markerBob, 0, ca, sa, mat, 10, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let ch = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { ch = lin[j]; break; }
        }
        buf[i] = ch;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Crisp sparkle popping at top-right corner when sheen passes
    const sp = (t + 14) % P;
    if (sp < 10) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0, 0][sp];
      if (r > 0) {
        buf[22 * S + 56] = W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? SH0 : SH1;
          buf[22 * S + 56 - k] = c; buf[22 * S + 56 + k] = c;
          buf[(22 - k) * S + 56] = c; buf[(22 + k) * S + 56] = c;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_whiteboard_mini_iso;
},
function(){
const stat_memo_pad_ring_iso = (() => {
  // 卓上メモ帳　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [36, 20, 32], L = [255, 240, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#21161e"), W = hx("#ffffff"), RL = hx("#a8c4e6");
  const red = ramp("#d93842", 0.56);
  const paper = ramp("#f5f8fc", 0.28);
  const paperEdge = ramp("#d8e0ef", 0.36);
  const ruleLine = flat("#a8c4e6");
  const metal = ramp("#b4bed4", 0.54);
  const metalHi = flat("#ffffff");
  const hole = flat("#21161e");
  const yellow = ramp("#ffd23a", 0.46);
  const wood = ramp("#e0be94", 0.42);
  const pink = ramp("#f594a8", 0.42);
  const lead = flat("#202438");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const lift = Math.pow(Math.max(0, Math.sin(ph - 0.3)), 1.45);
    const curlAmt = lift * 0.78;

    const x0 = -15.5, x1 = 9.5, y0 = -14.5, y1 = 15.5;
    const zBot = -4.2, zTop = 1.8;

    // 1. Red hard back cover base plate (overhangs slightly)
    for (let x = x0 - 0.8; x <= x1 + 0.9; x += 0.45) {
      for (let y = y0 - 2.2; y <= y1 + 0.9; y += 0.45) {
        if (y < y0 - 0.2) plot(x, y, zTop + 0.4, 0, 0, 1, red, 1, 1);
      }
      for (let z = zBot - 1.2; z <= zBot; z += 0.45) plot(x, y1 + 0.9, z, 0, 1, 0, red, 1, 1);
    }
    for (let y = y0 - 2.2; y <= y1 + 0.9; y += 0.45) {
      for (let z = zBot - 1.2; z <= zBot; z += 0.45) plot(x1 + 0.9, y, z, 1, 0, 0, red, 1, 1);
    }

    // 2. Thick cream/white paper pad stack (right & front faces)
    for (let x = x0; x <= x1; x += 0.45) {
      for (let z = zBot; z <= zTop; z += 0.44) {
        plot(x, y1, z, 0, 1, 0, ((Math.round(z * 1.8) & 1) === 0) ? paper : paperEdge, 2);
      }
    }
    for (let y = y0; y <= y1; y += 0.45) {
      for (let z = zBot; z <= zTop; z += 0.44) {
        plot(x1, y, z, 1, 0, 0, ((Math.round(z * 1.8) & 1) === 0) ? paper : paperEdge, 2);
      }
    }

    // 3. Static underlying ruled white paper sheet (NO text!)
    for (let y = y0; y <= y1; y += 0.44) {
      const isLine = Math.floor((y - y0) / 3.4) !== Math.floor((y - 0.44 - y0) / 3.4) && y > y0 + 2.5 && y < y1 - 1.0;
      for (let x = x0; x <= x1; x += 0.44) {
        plot(x, y, zTop + 0.1, 0, 0, 1, isLine ? ruleLine : (y < y0 + 4 && lift > 0.15 ? paperEdge : paper), 3);
      }
    }

    // 4. Top ruled sheet curling gracefully upward from bottom edge (+y) anchored at top spine (y0)
    for (let s = 0; s <= 62; s++) {
      const u = s / 62; // 0 at top rings, 1 at bottom lip
      const isLine = (s % 7 === 0) && s > 6 && s < 59;
      // Smooth upward page flip curve
      const bend = Math.pow(u, 1.85) * curlAmt * 1.65;
      const y = y0 + (y1 - y0) * (u - Math.pow(u, 2.3) * curlAmt * 0.42);
      const z = zTop + 0.45 + Math.sin(bend) * 18.0;
      const ny = -Math.sin(bend * 1.1) * 0.7;
      const nz = Math.cos(bend * 1.1);
      for (let x = x0; x <= x1; x += 0.44) {
        plot(x, y, z, 0, ny, nz, u > 0.94 && lift > 0.1 ? paperEdge : (isLine ? ruleLine : paper), 4, 1);
      }
    }

    // 5. Red top fold-over band strip + punched spiral holes & 7 gleaming silver top rings!
    for (let x = x0 - 0.7; x <= x1 + 0.8; x += 0.44) {
      for (let y = y0 - 2.3; y <= y0 + 1.0; y += 0.44) {
        plot(x, y, zTop + 0.8, 0, 0, 1, red, 5, 1);
      }
      plot(x1 + 0.8, y0 - 0.7, zTop, 1, 0, 0, red, 5, 1);
    }
    for (let i = 0; i < 7; i++) {
      const rx = x0 + 2.2 + i * 3.4;
      plot(rx, y0 + 1.5, zTop + 0.55, 0, 0, 1, hole, 6);
      for (let a = -0.35; a <= Math.PI * 1.4; a += 0.18) {
        const ry = y0 - 0.4 + Math.cos(a) * 2.6;
        const rz = zTop + 0.6 + Math.sin(a) * 3.8;
        const mat = rz > zTop + 2.6 ? metalHi : metal;
        const mR = typeof mat === "number" ? [mat, mat, mat, mat, mat] : mat;
        for (let wx = -0.45; wx <= 0.45; wx += 0.45) {
          plot(rx + wx, ry, rz, 0, Math.cos(a), Math.sin(a), mR, 7 + i, 1);
        }
      }
    }

    // 6. Short stubby yellow wooden pencil resting diagonally beside pad (+x side)
    const pAng = Math.sin(ph) * 0.04;
    const ca = Math.cos(pAng), sa = Math.sin(pAng);
    const px0 = 15.8, py0 = 0.0, pz0 = -1.2;
    for (let s = -14; s <= 14; s += 0.48) {
      let rr = 2.15, mat;
      if (s < -10.5) mat = pink;
      else if (s < -7.8) mat = metal;
      else if (s < 8.0) mat = yellow;
      else if (s < 12.2) { rr = 2.15 * (1 - (s - 8.0) / 6.2); mat = wood; }
      else { rr = Math.max(0.25, 2.15 * (1 - (s - 8.0) / 6.2)); mat = lead; }
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const lx = ca0 * rr, ly = s, lz = sa0 * rr;
        plot(px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca, pz0 + lz, ca0, 0, sa0, mat, 20, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    const lift = Math.pow(Math.max(0, Math.sin((t / P) * Math.PI * 2 - 0.3)), 1.45);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let ch = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { ch = lin[j]; break; }
        }
        buf[i] = ch;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    if (lift > 0.6) {
      buf[46 * S + 22] = W;
      buf[46 * S + 21] = RL; buf[46 * S + 23] = RL;
      buf[45 * S + 22] = RL; buf[47 * S + 22] = RL;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_memo_pad_ring_iso;
},
function(){
const stat_stamp_seal_iso = (() => {
  // 木のスタンプ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 54, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [44, 20, 22], L = [255, 232, 188];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#241518"), W = hx("#ffffff"), Y0 = hx("#ffd952"), R3 = hx("#ff736b");
  const wood = ramp("#c98344", 0.58);
  const woodD = ramp("#9c5d2e", 0.58);
  const rubber = ramp("#df3842", 0.52);
  const starR = flat("#e63b42");
  const starHi = flat("#ff8a7d");
  const starW = flat("#ffe0d6");
  const knobGloss = flat("#ffe9bd");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function sparkle(cx, cy, r, c) {
    if (r < 1) return;
    buf[cy * S + cx] = W;
    for (let k = 1; k <= r; k++) {
      const colP = k === r ? c : W;
      buf[cy * S + cx - k] = colP; buf[cy * S + cx + k] = colP;
      buf[(cy - k) * S + cx] = colP; buf[(cy + k) * S + cx] = colP;
    }
  }

  function build(t) {
    const c = t % 24;
    let hopZ, tilt;
    if (c < 10) {
      const u = c / 10;
      hopZ = Math.sin(u * Math.PI) * 10.5;
      tilt = Math.sin(u * Math.PI) * 0.16;
    } else if (c < 14) {
      hopZ = -0.6;
      tilt = 0;
    } else {
      const u = (c - 14) / 10;
      hopZ = Math.sin(u * Math.PI) * 3.5;
      tilt = Math.sin(u * Math.PI) * -0.07;
    }
    const glow = c >= 10 && c <= 20;
    const starScale = c < 10 ? 0.85 : (c < 14 ? 1.08 : 1.0);

    // 1. Flat 3D-projected glowing crimson star imprint on the desk plane (z = -3.8)
    const sx0 = 11.5, sy0 = 10.5;
    for (let dy = -12; dy <= 12; dy += 0.44) {
      for (let dx = -12; dx <= 12; dx += 0.44) {
        const dist = Math.hypot(dx, dy) / starScale;
        const ang = Math.atan2(dy, dx) + Math.PI * 0.5;
        const sec = ((ang % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
        const half = Math.PI / 5;
        const frac = Math.abs(sec - half) / half;
        const rad = 4.6 + 6.8 * (1 - Math.pow(frac, 0.85));
        if (dist > rad) continue;
        const mat = (glow && dist < rad * 0.45) ? starW : ((glow || dist < rad * 0.65) ? starHi : starR);
        plot(sx0 + dx, sy0 + dy, -3.6, 0, 0, 1, mat, 1, 0);
      }
    }

    // 2. Wooden rubber stamp body pivoted & hopping at (-4.5, -3.5, hopZ)
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const ox = -5.5, oy = -4.5;
    const put = (lx, ly, lz, nx, ny, nz, mat, id, h = 0) => {
      const rx = lx * ca + lz * sa;
      const rz = -lx * sa + lz * ca;
      const rnx = nx * ca + nz * sa;
      const rnz = -nx * sa + nz * ca;
      plot(ox + rx, oy + ly, hopZ + rz, rnx, ny, rnz, mat, id, h);
    };

    // Crimson rubber die pad base (z: -3.2 .. 0.6)
    const bw = 11.2;
    for (let x = -bw; x <= bw; x += 0.44) {
      for (let z = -3.2; z <= 0.6; z += 0.44) put(x, bw, z, 0, 1, 0, rubber, 2, 1);
    }
    for (let y = -bw; y <= bw; y += 0.44) {
      for (let z = -3.2; z <= 0.6; z += 0.44) put(bw, y, z, 1, 0, 0, rubber, 2, 1);
    }

    // Beveled wooden mount block (z: 0.6 .. 9.5)
    for (let x = -bw; x <= bw; x += 0.44) {
      for (let z = 0.6; z <= 7.6; z += 0.44) {
        const grain = (Math.floor(x + 20) % 5 === 0) ? woodD : wood;
        put(x, bw, z, 0, 1, 0, grain, 3, 1);
      }
      for (let y = -bw; y <= bw; y += 0.44) {
        const grain = (Math.floor(x + 20) % 5 === 0) ? woodD : wood;
        put(x, y, 7.6, 0, 0, 1, grain, 3, 1);
      }
    }
    for (let y = -bw; y <= bw; y += 0.44) {
      for (let z = 0.6; z <= 7.6; z += 0.44) {
        const grain = (Math.floor(y + 20) % 5 === 0) ? woodD : wood;
        put(bw, y, z, 1, 0, 0, grain, 3, 1);
      }
    }
    // Tapered upper chamfer on wooden block (z: 7.6 .. 10.6)
    for (let z = 7.6; z <= 10.6; z += 0.42) {
      const u = (z - 7.6) / 3.0;
      const hw = bw - u * 3.0;
      for (let x = -hw; x <= hw; x += 0.44) put(x, hw, z, 0, 0.72, 0.68, wood, 3, 0);
      for (let y = -hw; y <= hw; y += 0.44) put(hw, y, z, 0.72, 0, 0.68, wood, 3, 0);
    }

    // 3. Turned-wood lathe concave neck (z: 10.4..20.5) & smooth spherical glossy knob (center z=27.5, r=9.5)
    for (let z = 10.4; z <= 20.6; z += 0.42) {
      const u = (z - 10.4) / 10.2;
      const r = 7.2 - Math.sin(u * Math.PI) * 3.1;
      const nzSlope = -Math.cos(u * Math.PI) * 0.55;
      const n = Math.max(18, Math.ceil(r * 6.5));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        if (ca0 + sa0 + nzSlope * 0.6 < -0.35) continue;
        const ring = Math.abs(z - 14.5) < 0.45 || Math.abs(z - 19.6) < 0.45;
        put(ca0 * r, sa0 * r, z, ca0, sa0, nzSlope, ring ? woodD : wood, 4, 0);
      }
    }
    // Smooth spherical knob using polar (phi, theta) rings for zero top-pole gap!
    for (let phi = 0; phi <= Math.PI * 0.92; phi += 0.048) {
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const r = sp * 9.6;
      const z = 27.5 + cp * 8.4;
      const n = Math.max(10, Math.ceil(r * 7.2));
      for (let k = 0; k < n; k++) {
        const th = (k / n) * Math.PI * 2;
        const nx = sp * Math.cos(th), ny = sp * Math.sin(th), nz = cp;
        if (nx + ny + nz < -0.35) continue;
        const gloss = nz > 0.25 && nz < 0.78 && nx < -0.05 && ny > 0.30;
        const ring = Math.abs(z - 20.6) < 0.45;
        put(nx * 9.6, ny * 9.6, z, nx, ny, nz, gloss ? knobGloss : (ring ? woodD : wood), 4, 0);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    const c = t % 24;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let ch = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { ch = lin[j]; break; }
        }
        buf[i] = ch;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    if (c >= 10 && c < 20) {
      const r1 = [0, 2, 3, 2, 1, 0, 1, 2, 1, 0][c - 10];
      const r2 = [0, 1, 2, 2, 1, 0, 0, 1, 1, 0][c - 10];
      sparkle(58, 52, r1, R3);
      sparkle(52, 65, r2, Y0);
      sparkle(56, 22, r2, Y0);
    }
    if (c >= 2 && c <= 9) {
      sparkle(16, 20, [0, 1, 2, 2, 1, 1, 0, 0][c - 2], Y0);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_stamp_seal_iso;
},
function(){
const stat_compass_draw_iso = (() => {
  // 学習用コンパス　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [22, 26, 56], L = [235, 246, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#191b2e"), W = hx("#ffffff"), B4 = hx("#b0d8ff");
  const blue = ramp("#337de0", 0.56);
  const metal = ramp("#b4bed4", 0.54);
  const metalHi = flat("#ffffff");
  const yellow = ramp("#ffd23a", 0.46);
  const wood = ramp("#e0be94", 0.42);
  const pink = ramp("#f594a8", 0.42);
  const arcC = flat("#5aa8f2");
  const arcHi = flat("#9ad4ff");
  const lead = flat("#202438");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function tube(p0, p1, r0, r1, matFn, id, h = 0) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const ls = Math.hypot(dx, dy, dz) || 1;
    const ax = dx / ls, ay = dy / ls, az = dz / ls;
    let ux = ay, uy = -ax, uz = 0;
    const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    const steps = Math.max(12, Math.ceil(ls * 2.1));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const rad = r0 + (r1 - r0) * t;
      const cx = p0[0] + dx * t, cy = p0[1] + dy * t, cz = p0[2] + dz * t;
      const n = Math.max(10, Math.ceil(rad * 8));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ux * ca + vx * sa, ny = uy * ca + vy * sa, nz = uz * ca + vz * sa;
        if (nx + ny + nz < -0.32) continue;
        plot(cx + nx * rad, cy + ny * rad, cz + nz * rad, nx, ny, nz, matFn(t, sa), id, h);
      }
    }
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const yaw = Math.sin(ph) * 0.42;
    const spread = 14.5 + Math.sin(ph * 2) * 1.4;
    const headX = Math.sin(ph) * 2.5, headY = 0, headZ = 34.0;

    // 1. Delicate 3D-projected dashed blue circle arc drawn on the desk plane (z = -4.2)
    const arcProg = Math.floor((t / P) * 32);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      if ((i & 1) !== 0) continue;
      const d = ((i - arcProg) % 32 + 32) % 32;
      if (d > 18) continue;
      const mat = d < 5 ? arcHi : arcC;
      const rx = Math.cos(a) * 16.5, ry = Math.sin(a) * 16.5;
      for (let dd = -0.6; dd <= 0.6; dd += 0.6) {
        plot(rx + dd, ry, -4.2, 0, 0, 1, mat, 1, 0);
      }
    }

    // Leg endpoints swinging smoothly around center needle!
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const lTip = [-spread * 0.55 * cyaw - 4.0, -spread * 0.55 * syaw + 2.0, -4.0];
    const rTip = [spread * cyaw * 0.72, spread * syaw * 0.72, -4.0];
    const rClamp = [
      headX + (rTip[0] - headX) * 0.62,
      headY + (rTip[1] - headY) * 0.62,
      headZ + (rTip[2] - headZ) * 0.62
    ];

    // 2. Curved metal adjuster arc between legs
    for (let s = 0; s <= 28; s++) {
      const u = s / 28;
      const px0 = headX + (lTip[0] - headX) * 0.42;
      const py0 = headY + (lTip[1] - headY) * 0.42;
      const pz0 = headZ + (lTip[2] - headZ) * 0.42;
      const px1 = headX + (rClamp[0] - headX) * 0.68;
      const py1 = headY + (rClamp[1] - headY) * 0.68;
      const pz1 = headZ + (rClamp[2] - headZ) * 0.68;
      const ax = px0 + (px1 - px0) * u;
      const ay = py0 + (py1 - py0) * u;
      const az = pz0 + (pz1 - pz0) * u - Math.sin(u * Math.PI) * 1.8;
      plot(ax, ay, az, 0, 1, 0.3, metal, 2, 1);
      plot(ax, ay, az + 0.9, 0, 0.3, 1, metalHi, 2, 1);
    }

    // 3. Left silver tapered needle leg
    tube([headX - 1.5, headY, headZ - 1.5], lTip, 2.2, 0.35, (u) => u > 0.75 ? metalHi : metal, 3, 1);

    // 4. Right silver leg down to clamp collar
    tube([headX + 1.5, headY, headZ - 1.5], rClamp, 2.2, 1.9, () => metal, 4, 1);

    // 5. Yellow wooden pencil clamped cleanly into right leg!
    const pdx = rTip[0] - rClamp[0], pdy = rTip[1] - rClamp[1], pdz = rTip[2] - rClamp[2];
    const pTop = [rClamp[0] - pdx * 0.85, rClamp[1] - pdy * 0.85, rClamp[2] - pdz * 0.85];
    tube(pTop, rTip, 2.15, 0.25, (u) => {
      if (u < 0.14) return pink;
      if (u < 0.24) return metal;
      if (u < 0.78) return yellow;
      if (u < 0.92) return wood;
      return lead;
    }, 5, 1);

    // Blue clamping screw holder collar around pencil + silver thumbscrew
    for (let z = rClamp[2] - 2.2; z <= rClamp[2] + 2.2; z += 0.45) {
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        plot(rClamp[0] + Math.cos(a) * 3.1, rClamp[1] + Math.sin(a) * 3.1, z, Math.cos(a), Math.sin(a), 0.1, blue, 6, 1);
      }
    }
    tube([rClamp[0] + 3.0, rClamp[1], rClamp[2]], [rClamp[0] + 5.2, rClamp[1], rClamp[2]], 1.2, 1.5, () => metalHi, 7, 1);

    // 6. Cobalt-blue rounded hinge head + knurled top grip knob + pivot bolt
    for (let phi = 0; phi <= Math.PI; phi += 0.12) {
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const n = Math.max(12, Math.ceil(sp * 32));
      for (let k = 0; k < n; k++) {
        const th = (k / n) * Math.PI * 2;
        const nx = sp * Math.cos(th), ny = sp * Math.sin(th), nz = cp;
        if (nx + ny + nz < -0.3) continue;
        plot(headX + nx * 4.8, headY + ny * 3.4, headZ + nz * 4.2, nx, ny, nz, blue, 8, 1);
      }
    }
    // Silver pivot screw on front face
    plot(headX, headY + 3.6, headZ, 0, 1, 0, metalHi, 9, 1);
    plot(headX + 0.6, headY + 3.6, headZ, 0, 1, 0, metalHi, 9, 1);
    // Top blue knurled grip handle
    tube([headX, headY, headZ + 3.8], [headX, headY, headZ + 11.2], 2.4, 2.0, (u, sa) => ((Math.round(u * 12) & 1) === 0 && sa < 0.3) ? blue : blue, 10, 1);
    for (let r = 0.2; r <= 2.0; r += 0.5) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        plot(headX + Math.cos(a) * r, headY + Math.sin(a) * r, headZ + 11.3, 0, 0, 1, blue, 10, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let ch = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { ch = lin[j]; break; }
        }
        buf[i] = ch;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    const sp = t % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][sp];
      if (r > 0) {
        buf[56 * S + 56] = W;
        for (let k = 1; k <= r; k++) {
          buf[56 * S + 56 - k] = B4; buf[56 * S + 56 + k] = B4;
          buf[(56 - k) * S + 56] = B4; buf[(56 + k) * S + 56] = B4;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_compass_draw_iso;
},
function(){
const stat_book_stand_iso = (() => {
  // 青いブックエンド　12fps・48コマ（2:1アイソメ立体）
  const S = 80, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [22, 22, 48], L = [245, 245, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#18192b"), W = hx("#ffffff"), B4 = hx("#a8d4ff");
  const blue = ramp("#2f74de", 0.56);
  const blueSheen = flat("#e8f4ff");
  const paper = ramp("#f7f2e4", 0.30);
  const paperD = ramp("#dfd7c4", 0.38);
  const red = ramp("#cc343c", 0.56);
  const gold = ramp("#ebb22a", 0.48);
  const green = ramp("#2ead88", 0.56);
  const ribbon = ramp("#f55858", 0.46);
  const pad = flat("#1e2030");

  const LX = -0.32, LY = 0.55, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.32 ? 1 : 0; }

  function plot(x, y, z, nx, ny, nz, r, id, h = 0) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = x + y + z;
    if (d <= dep[i]) return;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lv = (nx * LX + ny * LY + nz * LZ) / (nl * LL);
    dep[i] = d; oid[i] = id; hard[i] = h;
    col[i] = r[shade(lv)]; lin[i] = r[0];
  }

  function box(x0, x1, y0, y1, z0, z1, matFn, id, h = 1) {
    for (let x = x0; x <= x1; x += 0.46) {
      for (let y = y0; y <= y1; y += 0.46) plot(x, y, z1, 0, 0, 1, matFn(x, y, z1, 0, 0, 1), id, h);
      for (let z = z0; z <= z1; z += 0.46) plot(x, y1, z, 0, 1, 0, matFn(x, y1, z, 0, 1, 0), id, h);
    }
    for (let y = y0; y <= y1; y += 0.46) {
      for (let z = z0; z <= z1; z += 0.46) plot(x1, y, z, 1, 0, 0, matFn(x1, y, z, 1, 0, 0), id, h);
    }
  }

  // Leaning 3D hardcover book with curved spine, recessed cream pages, and binding bands (no text!)
  function drawBook(xBase, hBook, thick, depth, lean, mat, bandType, id) {
    const zBase = 0.0;
    const y0 = -depth * 0.5, y1 = depth * 0.5;
    for (let z = zBase; z <= zBase + hBook; z += 0.44) {
      const t = (z - zBase) / hBook;
      const sx = t * lean;
      const isTopPage = z > zBase + hBook - 1.2;
      // Front spine face (+y)
      for (let dx = 0; dx <= thick; dx += 0.44) {
        let m = mat;
        if (dx > 1.0 && dx < thick - 1.0) {
          if (isTopPage) m = ((Math.round(dx * 1.8) & 1) === 0) ? paper : paperD;
          else if (bandType === 0 && (Math.abs(z - 22) < 1.0 || Math.abs(z - 6) < 1.0)) m = gold;
          else if (bandType === 1 && (Math.abs(z - 26) < 1.0 || Math.abs(z - 8) < 1.0 || (z > 15 && z < 21 && dx > 2.2 && dx < thick - 2.2))) m = paper;
          else if (bandType === 2 && (Math.abs(z - 24) < 1.0 || Math.abs(z - 7) < 1.0)) m = gold;
        }
        plot(xBase + sx + dx, y1, z, (dx / thick - 0.5) * 0.4, 1, 0.05, m, id, 1);
      }
      // Side hard cover face (+x)
      for (let y = y0; y <= y1; y += 0.44) {
        const coverMat = (y > y1 - 1.4 || y < y0 + 1.4) ? mat : (isTopPage ? paper : mat);
        plot(xBase + sx + thick, y, z, 1, 0, 0, coverMat, id, 1);
      }
    }
    // Top cream paper block recessed neatly between front & back covers
    const sxTop = lean;
    for (let dx = 0; dx <= thick; dx += 0.44) {
      const isCover = dx < 1.2 || dx > thick - 1.2;
      for (let y = y0; y <= y1; y += 0.44) {
        const m = isCover ? mat : (((Math.round(dx * 1.8) & 1) === 0) ? paper : paperD);
        plot(xBase + sxTop + dx, y, zBase + hBook, 0, 0, 1, m, id, 1);
      }
    }
  }

  function build(t) {
    const ph = (t / P) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.4;
    const sheenPos = -18 + (t / P) * 56;

    // 1. Blue L-shaped steel bookend bottom flange plate + rubber feet pads
    box(-18.5, 16.5, -13.0, 13.0, -3.2, -0.2, (x, y, z) => {
      const dS = Math.abs((x + y * 0.4) - sheenPos);
      return dS < 2.2 ? blueSheen : blue;
    }, 1, 1);
    for (const px0 of [-15, 0, 13]) {
      box(px0 - 1.4, px0 + 1.4, -12, 12, -4.2, -3.2, () => [pad, pad, pad, pad, pad], 2, 1);
    }

    // 2. Three colorful books standing neatly side-by-side leaning gently right against the steel wall!
    // Right emerald book (snug against stand)
    drawBook(5.4, 30.0, 7.2, 21.0, -0.6 + sway * 0.3, green, 2, 10);
    // Middle sunny gold book (tallest!)
    drawBook(-3.6, 35.0, 8.2, 22.0, -1.8 + sway * 0.65, gold, 1, 11);
    // Left warm crimson book
    drawBook(-13.6, 28.0, 8.4, 21.0, -2.8 + sway * 1.0, red, 0, 12);

    // Dangling red bookmark ribbon peeking cleanly over middle gold book
    const ribW = Math.sin(ph - 0.8) * 1.2;
    const rx = -1.2 + sway * 0.65;
    for (let s = 0; s <= 10; s++) {
      const u = s / 10;
      const rz = 35.2 - u * 6.5;
      const ry = 11.2 + u * 1.2;
      for (let w = -0.7; w <= 0.7; w += 0.45) {
        plot(rx + ribW * u + w, ry, rz, 0, 1, 0.2, ribbon, 14, 1);
      }
    }

    // 3. Upright royal-blue ribbed steel L-wall (+x side) with glossy metal sweep!
    box(13.2, 16.5, -13.0, 13.0, -0.2, 31.0, (x, y, z, nx, ny, nz) => {
      const dS = Math.abs((y * 0.6 + z * 0.7) - (sheenPos + 14));
      if (nz > 0.5 || dS < 2.2) return nz > 0.5 ? blue : blueSheen;
      if (nx > 0.5 && (Math.abs(z - 10) < 0.8 || Math.abs(z - 21) < 0.8) && Math.abs(y) < 8.5) return blueSheen;
      return blue;
    }, 3, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    build(t);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let ch = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { ch = lin[j]; break; }
        }
        buf[i] = ch;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }
    // Crisp metallic sparkle off top corner of blue steel bookend
    const sp = t % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][sp];
      if (r > 0) {
        buf[16 * S + 56] = W;
        for (let k = 1; k <= r; k++) {
          const c = k === r ? B4 : W;
          buf[16 * S + 56 - k] = c; buf[16 * S + 56 + k] = c;
          buf[(16 - k) * S + 56] = c; buf[(16 + k) * S + 56] = c;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_book_stand_iso;
}
]);
