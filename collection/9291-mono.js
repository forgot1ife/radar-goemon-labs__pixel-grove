window.pixelBatch("9291-mono",[
function(){
const daily_umbrella_fold_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy) { return (((x * dx + y * dy) % gap) + gap) % gap === 0; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function drawUmbrella(ang) {
    const px = 78, py = 74;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const toWorld = (lx, ly) => [px + lx * ca - ly * sa, py + lx * sa + ly * ca];

    // 1. Dangling wrist strap loop under handle
    clearL();
    for (let i = 0; i <= 38; i++) {
      const a = i / 38 * Math.PI * 2;
      const sx = -2 + Math.cos(a) * 6;
      const sy = 56 + Math.sin(a) * 10;
      const [wx, wy] = toWorld(sx, sy);
      putL(wx, wy, 1); putL(wx + 1, wy, 1); putL(wx, wy + 1, 2);
    }
    commit(main, 1);

    // 2. Central thin steel shaft & ribbed compact handle grip
    clearL();
    for (let ly = -12; ly <= 52; ly++) {
      const isGrip = ly >= 29;
      const hw = isGrip ? 5.2 : 1.8;
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        const [wx, wy] = toWorld(lx, ly);
        let ink = 1;
        if (!isGrip) ink = lx < 0 ? 0 : 1;
        else {
          if (ly % 6 === 0) ink = 1;
          else if (lx < -1.2) ink = 0;
          else ink = bayer(wx, wy) < 0.78 ? 1 : 0;
        }
        putL(wx, wy, ink ? 1 : 2);
      }
    }
    commit(main, 2);

    // Tiny metal collar ferrule above grip
    clearL();
    for (let ly = 26; ly <= 30; ly++) {
      for (let lx = -3.8; lx <= 3.8; lx += 0.6) {
        const [wx, wy] = toWorld(lx, ly);
        putL(wx, wy, lx < 0 ? 2 : 1);
      }
    }
    commit(main, 1);

    // 3. Dark underside ribs peeking under scalloped rim
    clearL();
    for (let ly = -14; ly <= 2; ly++) {
      const halfW = 55 - Math.max(0, ly + 8) * 1.1;
      for (let lx = -halfW; lx <= halfW; lx += 0.7) {
        const u = lx / 56;
        const arch = -Math.sqrt(Math.max(0, 1 - u * u)) * 8;
        if (ly < arch - 6 || ly > arch + 5) continue;
        const [wx, wy] = toWorld(lx, ly);
        putL(wx, wy, bayer(wx, wy) < 0.88 ? 1 : 2);
      }
    }
    commit(main, 1);

    // 4. Umbrella ferrule tip pin at crown
    clearL();
    for (let ly = -60; ly <= -48; ly++) {
      for (let lx = -2.2; lx <= 2.2; lx += 0.6) {
        const [wx, wy] = toWorld(lx, ly);
        putL(wx, wy, lx < 0 ? 2 : 1);
      }
    }
    commit(main, 2);

    // 5. Lush curved 5-gore canopy dome (rich mid-dark blue analog with glossy sunlit panel highlights!)
    clearL();
    for (let ly = -52; ly <= 4; ly++) {
      for (let lx = -58; lx <= 58; lx++) {
        const u = lx / 56;
        const v = (ly + 4) / 53; // 0 at rim, -1 at crown
        if (Math.abs(u) > 1.0) continue;
        const domeTop = -Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 2.0))) * 48;
        if (ly < domeTop) continue;
        // 5 scalloped canopy gore arches along bottom edge!
        const goreIdx = clamp(Math.floor((u + 1.0) * 2.5), 0, 4);
        const goreCenter = -0.8 + goreIdx * 0.4;
        const gu = (u - goreCenter) / 0.2;
        const scallop = -Math.sqrt(Math.max(0, 1 - gu * gu)) * 8.5 + (1 - u * u) * 2.5;
        if (ly > scallop) continue;

        const [wx, wy] = toWorld(lx, ly);
        const wxI = Math.round(wx), wyI = Math.round(wy);
        // Check proximity to curved gore seam ribs (converging at crown [0, -48])
        const ribU = u / Math.max(0.18, Math.sqrt(Math.max(0, 1 - Math.pow(clamp(v, -1, 0), 2))));
        const isRib = Math.abs(((ribU + 1.0) * 2.5) - Math.round((ribU + 1.0) * 2.5)) < 0.065 && ly > -46;

        let dark = 0.34 + (u + 0.6) * 0.32 + (ly - domeTop) * 0.008;
        if (goreIdx % 2 === 1) dark += 0.14; // alternating gore panel depth contrast
        if (isRib) {
          // Crisp white rib stitch with fine dark inner crease
          putL(wxI, wyI, u < 0.35 ? 2 : 1);
          continue;
        }
        let ink = bayer(wxI, wyI) < clamp(dark, 0.12, 0.90) ? 1 : 0;
        if (!ink && u > 0.1 && hatch(wxI, wyI, 4, 1, -1)) ink = 1;
        // Bright curved glossy specular sheen on sunlit left-front gore panels
        const hu = (u + 0.42) / 0.22;
        const hv = (ly + 24) / 14;
        if (hu * hu + hv * hv < 1.0 && Math.abs(hu + hv * 0.5) < 0.65) ink = 0;
        // Snowy rim edge on sunlit left scallops
        if (ly > scallop - 2.6 && u < 0.2) ink = 0;
        putL(wxI, wyI, ink ? 1 : 2);
      }
    }
    commit(main, 3);
  }

  function drawDrop(cx, cy, size) {
    const xi = Math.round(cx), yi = Math.round(cy);
    if (size <= 1) {
      dot(main, xi, yi, 2);
      dot(main, xi - 1, yi, 1); dot(main, xi + 1, yi, 1);
      dot(main, xi, yi - 1, 1); dot(main, xi, yi + 1, 1);
      return;
    }
    for (let dy = -size - 2; dy <= size + 1; dy++) {
      const r = dy < 0 ? Math.max(0.5, (size + 2 + dy) * 0.65) : Math.sqrt(Math.max(0, size * size - dy * dy));
      const ri = Math.ceil(r + 1);
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.abs(dx) <= r + 1.1 && dy <= size + 1) {
          dot(main, xi + dx, yi + dy, Math.abs(dx) <= r - 0.1 && dy < size ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    const ang = -0.32 + Math.sin(p) * 0.08;
    main.fill(0);
    drawUmbrella(ang);

    // Sparkling raindrops dripping gracefully from scalloped tips
    const tips = [[26, 98], [122, 62], [72, 86]];
    for (let i = 0; i < tips.length; i++) {
      const f = ((t + i * 12) % 36) / 36;
      if (f > 0.85) continue;
      const dx = tips[i][0] + Math.sin(p) * 2;
      const dy = tips[i][1] + f * f * 26;
      if (dy < 142) drawDrop(dx, dy, f < 0.4 ? 3 : 2);
    }

    // Crisp raindrop sparkle glint on canopy highlight
    const sp = Math.max(0, Math.sin(p * 2));
    if (sp > 0.35) {
      const r = Math.round(2 + sp * 3.5);
      for (let i = -r; i <= r; i++) {
        dot(main, 52 + i, 44, 2); dot(main, 52, 44 + i, 2);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_umbrella_fold_mono;
},
function(){
const daily_bath_towel_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function drawFoldedTowel(cx, cy, hw, hh, topH, mode, sqX, sqY, dxOff) {
    const w = hw * sqX;
    const h = hh * sqY;
    const cxW = cx + dxOff;
    const yTop = cy - h;
    const yCrease = yTop + topH * sqY;
    const yBot = cy + h;

    clearL();
    for (let y = Math.floor(yTop - 3); y <= Math.ceil(yBot + 3); y++) {
      for (let x = Math.floor(cxW - w - 3); x <= Math.ceil(cxW + w + 3); x++) {
        // Gentle tapered perspective top plane + fluffy rounded front face
        const topFrac = y < yCrease ? clamp((yCrease - y) / (topH * sqY), 0, 1) : 0;
        const localW = w - topFrac * 13;
        const u = (x - cxW) / localW;
        if (Math.abs(u) > 1.0) continue;

        // Soft organic terrycloth edge puff wobble
        const fluff = (hash(x >> 1, y >> 1) - 0.5) * 0.04;
        if (y < yTop + Math.pow(Math.abs(u), 3) * 4 + fluff * 14) continue;
        if (y > yBot - Math.pow(Math.abs(u), 4) * 3 - fluff * 12) continue;

        const isTop = y < yCrease;
        let ink = 0;

        if (isTop) {
          // Sunlit pillowy top plane of folded towel
          const tShade = mode === "blue" ? 0.20 : 0.03;
          let dark = tShade + Math.abs(u) * 0.08 + (topFrac * 0.08);
          if (mode === "white") {
            // Crisp snowy top surface with subtle decorative dobby stripe near right
            if (x > cxW + localW * 0.42 && x < cxW + localW * 0.58) {
              dark = (Math.floor(y) % 2 === 0) ? 0.28 : 0.06;
            }
          }
          // Subtle soft depression shadow from upper towel resting above
          if (mode === "blue" && Math.abs(u) < 0.85 && y > yTop + 4) {
            dark += 0.36;
          }
          ink = bayer(x, y) < clamp(dark, 0, 0.85) ? 1 : 0;
          // Crisp bright highlight along front fold lip!
          if (y > yCrease - 3.5 && mode === "white") ink = 0;
        } else {
          // Front stacked folded layers showing plump U-fold & distinct horizontal fabric strata
          const fv = (y - yCrease) / Math.max(1, yBot - yCrease);
          // 2 stacked folded plies separated by a crisp dark shadow seam
          const isMidSeam = Math.abs(fv - 0.48) < 0.08;
          const isDobbyBand = (fv > 0.20 && fv < 0.28) || (fv > 0.72 && fv < 0.80);

          if (mode === "blue") {
            // Pastel blue analog: balanced soft horizontal weft Bayer texture + cozy dark fold seam
            let dark = 0.26 + fv * 0.22 + Math.max(0, u) * 0.22;
            if (isMidSeam) dark = 0.84;
            else if (isDobbyBand) dark = ((x % 3 === 0) ? 0.65 : 0.12);
            else if (y % 4 === 0 && bayer(x, y) < 0.42) dark += 0.16;
            ink = bayer(x, y) < clamp(dark, 0.08, 0.94) ? 1 : 0;
          } else {
            // Pure snowy white top towel: airy terrycloth dimples + clear shadow under lip
            let dark = 0.06 + fv * 0.16 + Math.max(0, u - 0.1) * 0.26;
            if (isMidSeam) dark = 0.78;
            else if (isDobbyBand) dark = ((x % 4 < 2) ? 0.58 : 0.06);
            ink = bayer(x, y) < clamp(dark, 0, 0.90) ? 1 : 0;
            // Bright upper sunlit cushion roll
            if (fv < 0.15 && u < 0.55) ink = 0;
          }

          // Cute tiny terrycloth dimple specks
          if (hash(x, y) > 0.93 && !isMidSeam) ink = 1;
          // Crisp dark crease tucking round the left fold edge
          if (u < -0.82 && Math.abs(fv - 0.48) < 0.24) {
            ink = Math.abs(fv - 0.48) < 0.09 ? 1 : ink;
          }
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(main, 3);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(main, xi + i, yi - 1, 1); dot(main, xi + i, yi + 1, 1);
      dot(main, xi - 1, yi + i, 1); dot(main, xi + 1, yi + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(main, xi + i, yi, 2); dot(main, xi, yi + i, 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    const b1 = Math.sin(p);
    const b2 = Math.sin(p - 0.9);

    main.fill(0);
    // Soft ground contact shadow
    for (let y = 123; y <= 135; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 54, v = (y - 129) / 4.8;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(main, x, y, 1);
      }
    }

    // Bottom pastel-blue bath towel (heavier, plush)
    drawFoldedTowel(78, 102, 54, 24, 15, "blue", 1 + b1 * 0.02, 1 - b1 * 0.03, Math.round(b1 * 1.2));
    // Top snowy-white bath towel resting cleanly atop
    drawFoldedTowel(78, 60, 48, 28, 26, "white", 1 + b2 * 0.025, 1 - b2 * 0.035, Math.round(b2 * 1.8));

    // Tiny fresh-laundry twinkle stars
    const s1 = Math.max(0, Math.sin(p * 2));
    const s2 = Math.max(0, Math.sin(p * 2 - 2.6));
    if (s1 > 0.35) sparkle(124, 34, Math.round(2 + s1 * 3.5));
    if (s2 > 0.4) sparkle(28, 72, Math.round(2 + s2 * 2.8));

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_bath_towel_mono;
},
function(){
const daily_soap_bar_pink_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildStaticSoapAndFoam() {
    // Contact shadow
    for (let y = 123; y <= 135; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 54, v = (y - 129) / 4.8;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }

    // Thick pillowy tilted bar of pink soap
    const cx = 78, cy = 83;
    const ca = Math.cos(-0.24), sa = Math.sin(-0.24);

    // Lower beveled skirt of bar for chunky 3D height
    clearL();
    for (let y = 55; y <= 122; y++) {
      for (let x = 24; x <= 132; x++) {
        const lx = (x - cx) * ca + (y - (cy + 14)) * sa;
        const ly = -(x - cx) * sa + (y - (cy + 14)) * ca;
        const d = Math.pow(Math.abs(lx / 46), 2.4) + Math.pow(Math.abs(ly / 25), 2.4);
        if (d > 1.0) continue;
        // Rich shaded rose underside bevel
        const dark = clamp(0.54 + (lx / 46) * 0.25 + (ly / 25) * 0.20, 0.35, 0.90);
        putL(x, y, bayer(x, y) < dark ? 1 : 2);
      }
    }
    commit(base, 3);

    // Upper smooth rounded soap top surface
    clearL();
    for (let y = 45; y <= 112; y++) {
      for (let x = 24; x <= 132; x++) {
        const lx = (x - cx) * ca + (y - cy) * sa;
        const ly = -(x - cx) * sa + (y - cy) * ca;
        const u = lx / 46, v = ly / 25;
        const d = Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), 2.4);
        if (d > 1.0) continue;
        // Soft delicate pink-analog Bayer top face
        let dark = clamp(0.14 + u * 0.14 + v * 0.18, 0.02, 0.42);
        // Subtle recessed oval embossed groove in center of bar
        const emb = Math.hypot(u / 0.56, v / 0.52);
        if (emb > 0.88 && emb < 1.04) {
          dark = u + v > 0 ? 0.02 : 0.72;
        }
        // Crisp curved glossy specular sheen on upper-left shoulder
        const hu = (u + 0.36) / 0.38, hv = (v + 0.36) / 0.20;
        if (hu * hu + hv * hv < 1.0 && emb > 1.04) dark = 0.0;
        if (d > 0.86 && u < 0.2 && v < 0.2) dark = 0.0;
        putL(x, y, bayer(x, y) < dark ? 1 : 2);
      }
    }
    commit(base, 2);

    // Lush fluffy mounds of white soap foam suds cradling the bar
    const suds = [
      [34, 96, 13], [48, 108, 15], [64, 114, 14], [38, 112, 11],
      [96, 108, 16], [116, 102, 14], [122, 86, 11], [108, 116, 12],
      [82, 117, 13], [48, 70, 8], [108, 56, 7]
    ];
    for (let pass = 0; pass < 2; pass++) {
      for (const [fx, fy, fr] of suds) {
        const rad = pass === 0 ? fr + 2.5 : fr;
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = (dx * dx + dy * dy) / (rad * rad);
            if (d2 > 1.0) continue;
            if (pass === 0) {
              dot(base, fx + dx, fy + dy, 1);
            } else {
              const v = dy / rad, u = dx / rad;
              const shade = (v > 0.36 || u > 0.45) && bayer(fx + dx, fy + dy) < (Math.max(0, v - 0.3) + Math.max(0, u - 0.3)) * 0.55;
              dot(base, fx + dx, fy + dy, shade ? 1 : 2);
            }
          }
        }
      }
    }
  }

  function drawBubble(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    const ri = Math.ceil(r + 1.5);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > r + 1.2) continue;
        if (dist >= r - 0.7) dot(main, xi + dx, yi + dy, 1);
        else {
          // Delicate white glossy crescent inside floating bubble
          const hi = (dx < -r * 0.15 && dy < -r * 0.15 && dist > r * 0.25 && dist < r * 0.72);
          const botShade = (dy > r * 0.4 && bayer(xi + dx, yi + dy) < 0.25);
          dot(main, xi + dx, yi + dy, hi ? 2 : (botShade ? 1 : 2));
        }
      }
    }
    // Tiny specular dot
    dot(main, xi - Math.round(r * 0.4), yi - Math.round(r * 0.4), 2);
    if (r >= 6) {
      dot(main, xi + Math.round(r * 0.45), yi + Math.round(r * 0.42), 1);
    }
  }

  function drawPop(cx, cy) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (const [ox, oy] of [[-6, -4], [6, -4], [-7, 2], [7, 2], [0, -7], [0, 7]]) {
      dot(main, xi + ox, yi + oy, 1);
      dot(main, xi + Math.round(ox * 0.7), yi + Math.round(oy * 0.7), 2);
    }
  }

  buildStaticSoapAndFoam();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.set(base);

    // Three floating soap bubbles drifting gracefully upward & popping cleanly!
    const bubbles = [
      [54, 58, 7.5, 0],
      [96, 48, 9.2, 12],
      [78, 52, 5.5, 24]
    ];
    for (const [bx, by, maxR, lag] of bubbles) {
      const f = ((t + lag) % 36) / 36;
      const y = by - f * 34;
      const x = bx + Math.sin(f * Math.PI * 2) * 5;
      if (f < 0.80) {
        const r = Math.max(3, maxR * (0.45 + f * 0.65));
        drawBubble(x, y, r);
      } else if (f < 0.94) {
        drawPop(x, y);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_soap_bar_pink_mono;
},
function(){
const daily_tooth_cup_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const baseCup = new Uint8Array(N);
  const backRim = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildCup() {
    // Contact shadow
    for (let y = 131; y <= 141; y++) {
      for (let x = 36; x <= 116; x++) {
        const u = (x - 76) / 38, v = (y - 136) / 4.2;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(baseCup, x, y, 1);
      }
    }

    // Back dark mouth ellipse of cup (drawn behind brush & tube)
    clearL();
    for (let y = 62; y <= 78; y++) {
      for (let x = 40; x <= 112; x++) {
        const u = (x - 76) / 36, v = (y - 70) / 8;
        if (u * u + v * v <= 1.0) putL(x, y, 1);
      }
    }
    commit(backRim, 2);

    // Cute C-shaped right plastic handle
    clearL();
    for (let y = 78; y <= 122; y++) {
      const v = (y - 100) / 22;
      const archX = 112 + Math.cos(v * Math.PI * 0.5) * 16;
      for (let x = 104; x <= Math.round(archX); x++) {
        if (x < archX - 8.5 && y > 86 && y < 114) continue;
        putL(x, y, bayer(x, y) < (x > archX - 3.5 ? 0.12 : 0.48) ? 1 : 2);
      }
    }
    commit(baseCup, 3);

    // Front flared translucent plastic cup body
    clearL();
    for (let y = 69; y <= 134; y++) {
      const v = (y - 69) / 65;
      const halfW = 36 - v * 7;
      for (let x = Math.round(76 - halfW); x <= Math.round(76 + halfW); x++) {
        const u = (x - 76) / halfW;
        if (y > 129 && Math.abs(u) > 0.88) continue;
        // Airy light sky-blue plastic tone curving smoothly to mid-dither right side
        let dark = clamp(0.16 + Math.pow(Math.max(0, u + 0.16), 1.45) * 0.48 + v * 0.14, 0.04, 0.72);
        let ink = bayer(x, y) < dark ? 1 : 0;
        // Crisp thick bright sunlit specular band
        if (u > -0.68 && u < -0.34 && y > 74 && y < 126) ink = 0;
        // Flared rolled top lip rim
        if (y <= 75) ink = (y <= 71 || y === 75) ? 1 : (u < 0.35 ? 0 : ink);
        // Subtle base rim bevel
        if (y >= 129) ink = 1;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(baseCup, 3);
  }

  function drawToothbrush(ang) {
    const px = 66, py = 72;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const toW = (lx, ly) => [px + lx * ca - ly * sa, py + lx * sa + ly * ca];

    clearL();
    // Long angled red-analog toothbrush handle
    for (let ly = -56; ly <= 12; ly++) {
      const hw = ly < -34 ? 5.0 : 4.2;
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        const [wx, wy] = toW(lx, ly);
        let ink = 1;
        if (ly >= -34 && ly <= -26) {
          // Crisp white rubber neck grip stripe
          ink = 0;
        } else {
          ink = bayer(wx, wy) < clamp(0.68 + lx * 0.08, 0.35, 0.92) ? 1 : 0;
          if (lx < -1.8) ink = 0;
        }
        putL(wx, wy, ink ? 1 : 2);
      }
    }
    // Crisp fluffy white comb-like bristles jutting out left side of brush head!
    for (let ly = -55; ly <= -36; ly++) {
      for (let lx = -14; lx <= -5; lx += 0.7) {
        const [wx, wy] = toW(lx, ly);
        const tuft = Math.abs((ly + 55) % 4 - 1.5);
        putL(wx, wy, tuft > 1.25 ? 1 : 2);
      }
    }
    commit(main, 2);
  }

  function drawToothpasteTube() {
    const cx = 92, cy = 48;
    const ca = Math.cos(0.24), sa = Math.sin(0.24);
    const toW = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    clearL();
    for (let ly = -28; ly <= 32; ly++) {
      const v = (ly + 28) / 60;
      const hw = 14 - v * 2.5;
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        const [wx, wy] = toW(lx, ly);
        let ink = 0;
        if (ly < -22) {
          // Crimped flat sealed tube end at top
          ink = (Math.floor(lx) % 3 === 0 || ly < -25) ? 1 : 0;
        } else if (ly > -8 && ly < 10) {
          // Bold dark diagonal brand graphic band (zero text!)
          const diag = ly + lx * 0.35;
          ink = Math.abs(diag) < 4.5 ? 1 : (Math.abs(diag - 8) < 2.2 ? 1 : 0);
          if (ink === 1 && lx < -7) ink = bayer(wx, wy) < 0.7 ? 1 : 0;
        } else {
          // Crisp snowy white squeezed tube body curving darker right
          ink = bayer(wx, wy) < clamp(0.03 + Math.max(0, lx / hw) * 0.35, 0, 0.5) ? 1 : 0;
        }
        putL(wx, wy, ink ? 1 : 2);
      }
    }
    commit(main, 3);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(main, xi + i, yi - 1, 1); dot(main, xi + i, yi + 1, 1);
      dot(main, xi - 1, yi + i, 1); dot(main, xi + 1, yi + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(main, xi + i, yi, 2); dot(main, xi, yi + i, 2);
    }
  }

  buildCup();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    const brushAng = -0.32 + Math.sin(p) * 0.08;

    main.set(backRim);
    drawToothpasteTube();
    drawToothbrush(brushAng);
    // Stamp front cup body overlapping stems cleanly
    for (let i = 0; i < N; i++) {
      if (baseCup[i]) main[i] = baseCup[i];
    }

    // Crisp clean-mint sparkle stars twinkling around bristles & cup rim!
    const s1 = Math.max(0, Math.sin(p * 2 - 0.3));
    const s2 = Math.max(0, Math.sin(p * 2 - 3.0));
    if (s1 > 0.3) sparkle(34, 28, Math.round(2 + s1 * 4));
    if (s2 > 0.35) sparkle(120, 62, Math.round(2 + s2 * 3));

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_tooth_cup_mono;
},
function(){
const daily_clothes_hanger_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function drawHanger(ang, gleamF) {
    const pivX = 78, pivY = 30;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const toW = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];

    // 1. Curved metal swivel hook above wooden neck (pivoting from tip!)
    clearL();
    // Upper hook arch
    for (let i = 0; i <= 42; i++) {
      const a = -Math.PI * 1.15 + (i / 42) * Math.PI * 1.65;
      const hx = Math.cos(a) * 10;
      const hy = 9 + Math.sin(a) * 10;
      const glint = Math.abs(i / 42 - gleamF) < 0.14;
      for (let r = 0; r < 6; r++) {
        const rr = r / 5 * 3.0;
        const [wx, wy] = toW(hx + Math.cos(a) * (rr - 1.5), hy + Math.sin(a) * (rr - 1.5));
        putL(wx, wy, (glint || rr < 1.2) ? 2 : 1);
      }
    }
    // Vertical neck stem connecting arch into wood collar
    for (let ly = 18; ly <= 32; ly += 0.6) {
      for (let lx = -2.2; lx <= 2.2; lx += 0.6) {
        const [wx, wy] = toW(lx, ly);
        putL(wx, wy, lx < 0.2 ? 2 : 1);
      }
    }
    // Little ball finial tip at open hook left
    const [fx, fy] = toW(-9, 13);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) putL(fx + dx, fy + dy, dx < 0 ? 2 : 1);
      }
    }
    commit(main, 2);

    // 2. Horizontal wooden trouser crossbar connecting both lower shoulder corners
    clearL();
    for (let lx = -50; lx <= 50; lx += 0.6) {
      for (let ly = 79; ly <= 88; ly += 0.6) {
        const [wx, wy] = toW(lx, ly);
        const v = (ly - 79) / 9;
        const grain = Math.sin(lx * 0.12 + ly * 0.9);
        let ink = bayer(wx, wy) < clamp(0.18 + v * 0.42 + (grain > 0.72 ? 0.3 : 0), 0.05, 0.85) ? 1 : 0;
        if (ly < 81.5) ink = 0; // crisp sunlit upper bar edge
        putL(wx, wy, ink ? 1 : 2);
      }
    }
    commit(main, 2);

    // 3. Classic carved wooden curved shoulders & central yoke triangle
    clearL();
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * 2 - 1; // -1 = left shoulder, +1 = right shoulder
      const au = Math.abs(u);
      const cx = u * 52;
      // Graceful curved arch descending toward shoulder tips & joining crossbar cleanly
      const cy = 34 + Math.pow(au, 1.32) * 48;
      const halfThick = au < 0.15 ? 9.0 : (au > 0.84 ? 7.2 : 6.4 + au * 1.4);
      // Small carved strap-holder notch near each shoulder
      const isNotch = Math.abs(au - 0.62) < 0.05;

      for (let o = -halfThick; o <= halfThick; o += 0.55) {
        if (isNotch && o < -halfThick + 2.6) continue;
        // Normal direction along arch
        const sign = u < 0 ? -1 : 1;
        const nx = -sign * 0.46;
        const ny = 0.89;
        const [wx, wy] = toW(cx + nx * o, cy + ny * o);
        const wxI = Math.round(wx), wyI = Math.round(wy);
        // Classic woodcut grain lines running along shoulder curve
        const grain = Math.sin(o * 0.95 + u * 5.0 + Math.sin(u * 9) * 0.7);
        let dark = 0.16 + ((o + halfThick) / (halfThick * 2)) * 0.46 + Math.max(0, u) * 0.16;
        if (grain > 0.76) dark += 0.36;
        // Crisp bright sunlit bevel highlight along top edge of left shoulder
        if (o < -halfThick + 2.5 && u < 0.65) dark = 0.0;
        putL(wxI, wyI, bayer(wxI, wyI) < clamp(dark, 0, 0.92) ? 1 : 2);
      }
    }
    commit(main, 3);

    // Subtle brass collar washer ring where swivel hook enters wood yoke
    const [cx, cy] = toW(0, 31);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx * dx) / 25 + (dy * dy) / 9 <= 1.0) {
          dot(main, cx + dx, cy + dy, dx < 1 && dy < 1 ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    const swing = Math.sin(p) * 0.065;
    const gleamF = (t % 36) / 36;

    main.fill(0);
    drawHanger(swing, gleamF);

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_clothes_hanger_mono;
},
function(){
const daily_laundry_basket_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy) { return (((x * dx + y * dy) % gap) + gap) % gap === 0; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function drawGarment(cx, cy, rx, ry, style) {
    clearL();
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const l = clamp(0.62 - 0.32 * u - 0.42 * v, 0, 1);
        let ink = 0;
        if (style === "dark") {
          ink = bayer(x, y) < clamp(0.84 - l * 0.42, 0.25, 0.92) ? 1 : 0;
          if (!ink && hatch(x, y, 4, 1, -1)) ink = 1;
          if (u < -0.2 && v < -0.35 && d < 0.72) ink = 0;
        } else if (style === "mid") {
          ink = bayer(x, y) < clamp(0.58 - l * 0.38, 0.14, 0.76) ? 1 : 0;
          if (v > -0.2 && hatch(x, y, 5, 1, 1)) ink = 1;
        } else if (style === "stripe") {
          const band = (Math.floor((y - cy + x * 0.22) / 5) % 2 === 0);
          ink = band ? (bayer(x, y) < 0.78 ? 1 : 0) : (bayer(x, y) < 0.12 ? 1 : 0);
        } else {
          // Bright airy garment with crisp light folds
          ink = bayer(x, y) < clamp(0.28 - l * 0.26, 0, 0.45) ? 1 : 0;
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);
  }

  function buildBasket() {
    // Mounded pile of varied colorful folded clothes peeking over rim!
    drawGarment(78, 42, 22, 16, "dark");    // top-back red-analog bundle
    drawGarment(52, 54, 21, 17, "light");   // left soft-blue/white sweater
    drawGarment(104, 52, 20, 17, "stripe"); // right striped shirt
    drawGarment(78, 56, 25, 17, "mid");     // front-center warm yellow towel

    // Side curved carry handles protruding on basket rim
    for (const side of [-1, 1]) {
      clearL();
      const hx = 78 + side * 52;
      for (let y = 58; y <= 76; y++) {
        for (let x = hx - 9; x <= hx + 9; x++) {
          const u = (x - hx) / 9, v = (y - 67) / 9;
          const d = u * u + v * v;
          if (d <= 1.0 && d >= 0.22 && (side < 0 ? u < 0.35 : u > -0.35)) {
            putL(x, y, y < 64 ? 2 : 1);
          }
        }
      }
      commit(base, 3);
    }

    // Main flared white plastic laundry basket body
    clearL();
    for (let y = 66; y <= 132; y++) {
      const v = (y - 66) / 66;
      const halfW = 54 - v * 12;
      for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
        const u = (x - 78) / halfW;
        if (y > 128 && Math.abs(u) > 0.90) continue;
        // Clean snowy white curved plastic shell
        let dark = clamp(0.03 + Math.pow(Math.max(0, u + 0.14), 1.6) * 0.42 + v * 0.14, 0, 0.62);
        let ink = bayer(x, y) < dark ? 1 : 0;
        if (u > -0.78 && u < -0.35 && y > 74) ink = 0;

        // Ventilation grid holes arranged in crisp perspective rows!
        if (y >= 78 && y <= 119 && Math.abs(u) < 0.86) {
          const row = Math.floor((y - 78) / 10);
          const ry = (y - 78) % 10;
          const cols = 9;
          const gridU = (u + 0.86) / 1.72 * cols;
          const col = Math.floor(gridU);
          const rx = gridU - col;
          if (ry >= 2 && ry <= 7 && rx >= 0.18 && rx <= 0.82) {
            // Varied subtle fills inside holes to hint at colorful laundry stacked inside!
            const slotTone = (row * 5 + col * 3) % 4;
            if (ry === 2 || rx < 0.25) ink = 1; // crisp hole rim shadow
            else if (slotTone === 0) ink = 1;
            else if (slotTone === 1) ink = bayer(x, y) < 0.62 ? 1 : 0;
            else if (slotTone === 2) ink = 0;
            else ink = ((x + y) % 3 === 0) ? 1 : 0;
          }
        }
        // Bottom solid base rim band
        if (y >= 122) ink = (y === 122 || y >= 129) ? 1 : (u > 0.35 && bayer(x, y) < 0.5 ? 1 : 0);
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Thick rolled white top rim collar framing basket mouth
    clearL();
    for (let y = 63; y <= 73; y++) {
      for (let x = 21; x <= 135; x++) {
        const u = (x - 78) / 57;
        const curve = (1 - u * u) * 2.5;
        if (y < 64 + curve || y > 71 + curve) continue;
        const ink = (y > 69 + curve || (u > 0.55 && bayer(x, y) < 0.45)) ? 1 : 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(main, xi + i, yi - 1, 1); dot(main, xi + i, yi + 1, 1);
      dot(main, xi - 1, yi + i, 1); dot(main, xi + 1, yi + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(main, xi + i, yi, 2); dot(main, xi, yi + i, 2);
    }
  }

  buildBasket();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    const hop = Math.round(Math.sin(p) * 2.6);

    main.fill(0);
    // Soft ground contact shadow widening slightly when basket bounces down
    for (let y = 130; y <= 141; y++) {
      for (let x = 32; x <= 124; x++) {
        const u = (x - 78) / (43 + hop * 1.4), v = (y - 135) / 4.2;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(main, x, y, 1);
      }
    }

    // Blit bouncy laundry basket cleanly
    for (let y = 0; y < S; y++) {
      const sy = y - hop;
      if (sy < 0 || sy >= S) continue;
      for (let x = 0; x < S; x++) {
        const v = base[sy * S + x];
        if (v) main[y * S + x] = v;
      }
    }

    // Crisp laundry-fresh sparkle stars twinkling around the mounded garments
    const s1 = Math.max(0, Math.sin(p * 2));
    const s2 = Math.max(0, Math.sin(p * 2 - 2.6));
    if (s1 > 0.3) sparkle(42, 30, Math.round(2 + s1 * 4));
    if (s2 > 0.35) sparkle(122, 38, Math.round(2 + s2 * 3.5));

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_laundry_basket_mono;
},
function(){
const daily_broom_dustpan_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const baseDustpan = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildDustpan() {
    // Ground contact shadow across whole duo
    for (let y = 123; y <= 136; y++) {
      for (let x = 22; x <= 136; x++) {
        const u = (x - 79) / 56, v = (y - 129) / 4.8;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(baseDustpan, x, y, 1);
      }
    }

    // Tilted plastic handle rising behind dustpan scoop
    clearL();
    for (let k = 0; k <= 36; k++) {
      const f = k / 36;
      const hx = 104 + f * 9;
      const hy = 78 - f * 31;
      const r = f > 0.85 ? 5.6 : 4.5;
      for (let dy = -r; dy <= r; dy += 0.6) {
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy <= r * r) {
            putL(hx + dx, hy + dy, dx < -1.2 ? 2 : (bayer(hx + dx, hy + dy) < 0.72 ? 1 : 2));
          }
        }
      }
    }
    commit(baseDustpan, 3);
    // Tiny hanging eye hole in handle tip
    dot(baseDustpan, 112, 48, 2); dot(baseDustpan, 113, 48, 2); dot(baseDustpan, 112, 49, 2);

    // Sturdy angled blue-analog plastic dustpan scoop pan
    clearL();
    for (let y = 76; y <= 126; y++) {
      const v = (y - 76) / 50;
      const xL = Math.round(80 - v * 14);
      const xR = Math.round(130 + v * 2);
      for (let x = xL; x <= xR; x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        let ink = 0;
        if (y > 119) {
          // Flat dark front lip edge sweeping the floor
          ink = (y === 120 && u < 0.85) ? 0 : 1;
        } else if (x > xR - 8) {
          // Shaded curved right outer wall of scoop
          ink = bayer(x, y) < 0.86 ? 1 : 0;
        } else if (y < 82) {
          // Crisp bright upper back rim highlight
          ink = y < 79 ? 0 : 1;
        } else {
          // Deep recessed interior pan curving lighter toward lip
          const panTone = clamp(0.76 - v * 0.28 + Math.abs(u - 0.5) * 0.25, 0.35, 0.90);
          ink = bayer(x, y) < panTone ? 1 : 0;
          if (x < xL + 4) ink = 0; // crisp left inner rim highlight
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(baseDustpan, 3);
  }

  function drawBroom(sweepAng) {
    const pivX = 56, pivY = 24;
    const ca = Math.cos(sweepAng), sa = Math.sin(sweepAng);
    const toW = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];

    // 1. Slender wooden broom handle with hanging cap at top
    clearL();
    for (let ly = 0; ly <= 70; ly += 0.6) {
      const hw = ly < 5 ? 5.2 : 4.2;
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        const [wx, wy] = toW(lx, ly);
        let ink = bayer(wx, wy) < clamp(0.28 + (lx / hw) * 0.38, 0.05, 0.78) ? 1 : 0;
        if (lx < -1.8) ink = 0; // crisp sunlit wood bevel
        if (ly % 16 === 0 && lx > -1) ink = 1; // subtle wood grain tick
        putL(wx, wy, ink ? 1 : 2);
      }
    }
    commit(main, 3);
    // Little hanging eye hole near top of wooden handle
    const [hx, hy] = toW(0, 5);
    dot(main, hx, hy, 1); dot(main, hx + 1, hy, 1);

    // 2. Classic lush fanned straw bristle broomhead
    clearL();
    for (let ly = 66; ly <= 106; ly++) {
      const v = (ly - 66) / 40;
      const halfW = 7 + Math.pow(v, 0.85) * 20;
      // Subtle flexible flick sway at bristle tips!
      const flex = sweepAng * v * v * 28;
      for (let lx = -halfW; lx <= halfW; lx += 0.6) {
        const u = lx / halfW;
        // Organic stepped straw tip notches at very bottom edge
        const notch = Math.sin(u * 18) * 1.8 + Math.cos(u * 29) * 1.2;
        if (ly > 103 + notch) continue;
        const [wx, wy] = toW(lx + flex, ly);
        const wxI = Math.round(wx), wyI = Math.round(wy);
        // Fine engraved straw bristle strokes fanning outward
        const fiber = Math.sin(u * 24);
        let ink = 0;
        if (ly < 79) {
          // Stitched dark cord binding wrap at flared broom neck
          ink = (ly % 4 === 0 || Math.abs(u) > 0.65) ? 1 : 0;
        } else {
          let dark = 0.22 + v * 0.22 + Math.max(0, u) * 0.28;
          if (fiber > 0.62) dark += 0.42;
          else if (fiber < -0.78) dark = 0.0;
          // Dark crisp outer tips & bright sunlit shoulder
          if (ly > 98) dark += 0.25;
          ink = bayer(wxI, wyI) < clamp(dark, 0, 0.94) ? 1 : 0;
        }
        putL(wxI, wyI, ink ? 1 : 2);
      }
    }
    commit(main, 3);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(main, xi + i, yi - 1, 1); dot(main, xi + i, yi + 1, 1);
      dot(main, xi - 1, yi + i, 1); dot(main, xi + 1, yi + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(main, xi + i, yi, 2); dot(main, xi, yi + i, 2);
    }
  }

  buildDustpan();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    // Playful brisk side-to-side sweeping motion
    const sweep = Math.sin(p * 2) * 0.13 + 0.04;

    main.set(baseDustpan);
    drawBroom(sweep);

    // Cute clean sparkle near freshly swept floor corner
    const s = Math.max(0, Math.sin(p * 2 - 0.5));
    if (s > 0.35) sparkle(28, 118, Math.round(2 + s * 3.5));

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_broom_dustpan_mono;
},
function(){
const daily_sponge_yellow_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  const dOff3 = [];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if ((dx || dy) && dx * dx + dy * dy <= 9.5) dOff3.push([dx, dy]);
  function commit(dest) {
    if (bx1 < bx0) return;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const v = layer[i];
        if (!v) continue;
        dest[i] = v;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < dOff3.length; k++) {
          const xx = x + dOff3[k][0], yy = y + dOff3[k][1];
          const j = yy * S + xx;
          if (!layer[j] && xx >= 2 && yy >= 2 && xx <= S - 3 && yy <= S - 3) dest[j] = 1;
        }
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }

  const pores = [
    [42, 92, 4.0, 2.8], [56, 102, 5.2, 3.6], [70, 96, 3.4, 2.4],
    [48, 112, 3.5, 2.5], [76, 114, 4.6, 3.0], [92, 98, 4.2, 3.2],
    [108, 92, 3.8, 2.8], [102, 110, 4.4, 2.8], [118, 98, 3.2, 2.4],
    [62, 116, 2.8, 2.0], [86, 106, 2.6, 2.0], [116, 86, 2.5, 2.0]
  ];

  const base = new Uint8Array(N);

  function buildStaticSponge() {
    const T = [78, 48];
    const L = [26, 69];
    const R = [130, 66];
    const F = [76, 92];
    const LM = [26, 85];
    const RM = [130, 82];
    const FM = [76, 107];
    const LB = [28, 108];
    const RB = [128, 106];
    const FB = [76, 129];

    // Bottom thick porous yellow foam layer (front-left & front-right)
    clearL();
    const yL = [LM, FM, FB, LB];
    const yR = [FM, RM, RB, FB];
    for (let y = 78; y <= 134; y++) {
      for (let x = 22; x <= 134; x++) {
        const inL = inPoly(x, y, yL);
        const inR = inPoly(x, y, yR);
        if (!inL && !inR) continue;
        let dark = inL ? 0.14 + (y - 84) * 0.005 : 0.42 + (y - 84) * 0.006;
        let ink = bayer(x, y) < clamp(dark, 0.04, 0.72) ? 1 : 0;
        for (const [ox, oy, rx, ry] of pores) {
          const u = (x - ox) / rx, v = (y - oy) / ry;
          const d = u * u + v * v;
          if (d <= 1.0) {
            ink = (v < 0.18 || d > 0.72) ? 1 : (inR ? 1 : 0);
            break;
          }
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base);

    // Top dark-green abrasive scouring pad layer
    clearL();
    const gT = [T, R, F, L];
    const gL = [L, F, FM, LM];
    const gR = [F, R, RM, FM];
    for (let y = 44; y <= 110; y++) {
      for (let x = 22; x <= 134; x++) {
        const inT = inPoly(x, y, gT);
        const inL = inPoly(x, y, gL);
        const inR = inPoly(x, y, gR);
        if (!inT && !inL && !inR) continue;
        let ink = 0;
        if (inT) {
          const dense = clamp(0.56 + (x - 78) * 0.002 + (y - 70) * 0.002, 0.42, 0.74);
          ink = bayer(x, y) < dense ? 1 : 0;
          if (!ink && ((x + y) % 4 === 0)) ink = 1;
        } else if (inL) {
          ink = bayer(x, y) < 0.78 ? 1 : 0;
        } else {
          ink = bayer(x, y) < 0.90 ? 1 : 0;
        }
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base);

    // Fluffy heaped dish-soap foam suds mounded playfully atop sponge
    const suds = [
      [54, 62, 13], [70, 56, 15], [88, 59, 14], [102, 65, 11],
      [62, 70, 12], [78, 72, 13], [94, 70, 10], [42, 70, 9]
    ];
    for (let pass = 0; pass < 2; pass++) {
      for (const [fx, fy, br] of suds) {
        const rad = br + (pass === 0 ? 2.5 : 0);
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = (dx * dx + dy * dy) / (rad * rad);
            if (d2 > 1.0) continue;
            if (pass === 0) dot(base, fx + dx, fy + dy, 1);
            else {
              const v = dy / rad;
              const shade = v > 0.35 && bayer(fx + dx, fy + dy) < (v - 0.3) * 0.55;
              dot(base, fx + dx, fy + dy, shade ? 1 : 2);
            }
          }
        }
      }
    }
  }

  function blitSquashed(sqX, sqY, dyOff) {
    const cx = 78, cy = 88;
    const invX = 1 / sqX, invY = 1 / sqY;
    for (let y = 34; y <= 136; y++) {
      const sy = Math.round((y - dyOff - cy) * invY + cy);
      if (sy < 30 || sy > 136) continue;
      const dRow = y * S, sRow = sy * S;
      for (let x = 18; x <= 138; x++) {
        const sx = Math.round((x - cx) * invX + cx);
        if (sx >= 18 && sx <= 138) {
          const v = base[sRow + sx];
          if (v) main[dRow + x] = v;
        }
      }
    }
  }

  buildStaticSponge();

  function drawBubble(cx, cy, r) {
    const xi = Math.round(cx), yi = Math.round(cy);
    const ri = Math.ceil(r + 1.2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.1) dot(main, xi + dx, yi + dy, d >= r - 0.7 ? 1 : 2);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(main, xi + i, yi - 1, 1); dot(main, xi + i, yi + 1, 1);
      dot(main, xi - 1, yi + i, 1); dot(main, xi + 1, yi + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      dot(main, xi + i, yi, 2); dot(main, xi, yi + i, 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    const bounce = Math.sin(p * 2);

    main.fill(0);
    // Soft contact shadow
    for (let y = 123; y <= 135; y++) {
      for (let x = 24; x <= 132; x++) {
        const u = (x - 78) / (50 + bounce * 2), v = (y - 129) / 4.5;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(main, x, y, 1);
      }
    }

    blitSquashed(1 + bounce * 0.04, 1 - bounce * 0.06, Math.round(bounce * 2.2));

    // Tiny rising dish-soap bubbles floating above suds!
    const bubs = [[112, 46, 5.2, 0], [42, 46, 4.0, 14], [96, 36, 3.6, 26]];
    for (const [bx, by, br, lag] of bubs) {
      const f = ((t + lag) % 36) / 36;
      const y = by - f * 18;
      const x = bx + Math.sin(f * Math.PI * 2) * 3.5;
      if (f < 0.85 && y > 8) drawBubble(x, y, br * (0.65 + f * 0.4));
    }

    // Crisp gleam stars on fluffy white foam
    const sp = Math.max(0, Math.sin(p * 2));
    if (sp > 0.35) sparkle(66, 50, Math.round(2 + sp * 3.5));

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_sponge_yellow_mono;
},
function(){
const daily_mug_cup_red_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const layer = new Uint8Array(N);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy) { return (((x * dx + y * dy) % gap) + gap) % gap === 0; }

  function clearL() { layer.fill(0); bx0 = by0 = S; bx1 = by1 = 0; }
  function putL(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    layer[yi * S + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function commit(dest, thick) {
    if (bx1 < bx0) return;
    const t = thick | 0;
    const x0 = Math.max(2, bx0 - t), x1 = Math.min(S - 3, bx1 + t);
    const y0 = Math.max(2, by0 - t), y1 = Math.min(S - 3, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) { dest[i] = layer[i]; continue; }
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy > t * t + 0.5) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && layer[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) dest[i] = 1;
      }
    }
  }
  function dot(dest, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function buildMug() {
    // Ground contact shadow
    for (let y = 128; y <= 140; y++) {
      for (let x = 32; x <= 116; x++) {
        const u = (x - 74) / 40, v = (y - 134) / 4.5;
        const d = u * u + v * v;
        if (d < 1.0 && bayer(x, y) < (1 - d) * 0.72) dot(base, x, y, 1);
      }
    }

    // Generous rounded ceramic C-handle on right
    clearL();
    for (let y = 66; y <= 118; y++) {
      const v = (y - 92) / 26;
      const archX = 112 + Math.cos(v * Math.PI * 0.5) * 22;
      for (let x = 104; x <= Math.round(archX); x++) {
        if (x < archX - 10.5 && y > 76 && y < 108) continue;
        let ink = bayer(x, y) < clamp(0.68 + v * 0.18, 0.45, 0.90) ? 1 : 0;
        // Crisp glossy ceramic rim highlight along handle crest
        if (x > archX - 4.0 && y < 96) ink = 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Plump rounded red-analog glazed ceramic mug body
    clearL();
    for (let y = 50; y <= 133; y++) {
      const v = (y - 50) / 83;
      const bulge = Math.sin(v * Math.PI) * 5;
      const halfW = 36 + bulge - (v > 0.75 ? (v - 0.75) * 26 : 0);
      for (let x = Math.round(74 - halfW); x <= Math.round(74 + halfW); x++) {
        const u = (x - 74) / halfW;
        if (y > 128 && Math.abs(u) > 0.85) continue;
        // Deep rich cross-hatched ceramic glaze with strong cylindrical shading!
        let dark = clamp(0.46 + (u + 0.25) * 0.42 + Math.max(0, v - 0.65) * 0.42, 0.28, 0.94);
        let ink = bayer(x, y) < dark ? 1 : 0;
        if (!ink && u > 0.05 && hatch(x, y, 4, 1, -1)) ink = 1;
        // Crisp bold vertical glossy ceramic highlight ribbon on sunlit left side
        if (u > -0.72 && u < -0.44 && y > 68 && y < 118) ink = 0;
        if (u > -0.34 && u < -0.26 && y > 74 && y < 104) ink = 0;
        // Clean rim lip highlight at bottom of front mouth curve
        const mouthEdge = 57 + Math.sqrt(Math.max(0, 1 - u * u)) * 10;
        if (y < mouthEdge && y >= mouthEdge - 3.2) ink = 0;
        putL(x, y, ink ? 1 : 2);
      }
    }
    commit(base, 3);

    // Top oval mug mouth showing hot dark coffee inside!
    clearL();
    for (let y = 44; y <= 68; y++) {
      for (let x = 36; x <= 112; x++) {
        const u = (x - 74) / 38, v = (y - 56) / 12;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        if (d > 0.78) {
          // Thick glazed ceramic rim lip
          putL(x, y, (v > 0.3 || u < -0.5) ? 2 : 1);
        } else {
          // Rich dark coffee surface with delicate crema swirl highlight
          let ink = bayer(x, y) < 0.88 ? 1 : 0;
          if (Math.abs(Math.hypot(u * 0.9, v * 1.1) - 0.56) < 0.09 && v < 0.3) ink = 0;
          putL(x, y, ink ? 1 : 2);
        }
      }
    }
    commit(base, 2);
  }

  function drawSteam(t) {
    const p = t / 36 * Math.PI * 2;
    const wisps = [[60, 0], [75, 12], [90, 24]];
    for (let pass = 0; pass < 2; pass++) {
      for (const [wx, lag] of wisps) {
        const shift = (t + lag) % 36;
        for (let step = 0; step <= 20; step++) {
          const f = step / 20;
          // Smooth dashed rising ribbon cycle
          if (((f * 14 + shift * 0.38) % 14) > 9.5) continue;
          const x = wx + Math.sin(f * 5.2 - p * 2 + lag) * (3.2 + f * 3.0);
          const y = 51 - f * 35;
          if (y < 7) continue;
          const r = pass === 0 ? 3.2 : (f < 0.7 ? 1.8 : 1.0);
          const ri = Math.ceil(r);
          for (let dy = -ri; dy <= ri; dy++) {
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy <= r * r + 0.1) {
                dot(main, Math.round(x) + dx, Math.round(y) + dy, pass === 0 ? 1 : 2);
              }
            }
          }
        }
      }
    }
  }

  buildMug();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const p = t / 36 * Math.PI * 2;
    main.set(base);

    // Subtle gliding gleam along ceramic left specular highlight
    const sheenY = 74 + Math.round((0.5 + 0.5 * Math.sin(p)) * 32);
    for (let dy = -5; dy <= 5; dy++) {
      const y = sheenY + dy;
      if (y > 68 && y < 120) {
        dot(main, 46, y, 2); dot(main, 47, y, 2); dot(main, 48, y, 2);
      }
    }

    // Gentle rising cozy coffee steam wisps
    drawSteam(t);

    // Tiny ceramic glaze sparkle
    const sp = Math.max(0, Math.sin(p * 2));
    if (sp > 0.35) {
      const r = Math.round(2 + sp * 3.5);
      for (let i = -r; i <= r; i++) {
        dot(main, 52 + i, 80, 2); dot(main, 52, 80 + i, 2);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_mug_cup_red_mono;
},
function(){
const daily_wall_clock_round_mono = (() => {
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(N);
  const base = new Uint8Array(N);
  const cx = 78, cy = 78;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dot(dest, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) dest[yi * S + xi] = v;
  }

  function thickLine(dest, x0, y0, x1, y1, r, col) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const ri = Math.ceil(r + 0.2);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const px = x0 + (x1 - x0) * f;
      const py = y0 + (y1 - y0) * f;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.25) dot(dest, px + dx, py + dy, col);
        }
      }
    }
  }

  function buildClockBase() {
    // Drop shadow behind round wall clock rim
    for (let y = 26; y <= 140; y++) {
      for (let x = 26; x <= 140; x++) {
        const d = Math.hypot(x - 81, y - 82);
        if (d > 56 && d <= 63 && bayer(x, y) < (63 - d) / 7 * 0.68) {
          dot(base, x, y, 1);
        }
      }
    }

    // Thick dark wood round clock bezel + recessed snowy white dial face!
    for (let y = 18; y <= 138; y++) {
      for (let x = 18; x <= 138; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 60) continue;

        if (r >= 57) {
          // Outer crisp black contour
          dot(base, x, y, 1);
        } else if (r >= 44) {
          // Rich dark walnut wood frame with circular grain engraving & bright sunlit bevel!
          const u = dx / 58, v = dy / 58;
          const grain = Math.sin(r * 1.35 + Math.atan2(dy, dx) * 2.0);
          let dark = clamp(0.62 + (u * 0.22 + v * 0.28) + (grain > 0.62 ? 0.28 : 0), 0.35, 0.96);
          // Crisp highlight arc on upper-left wooden rim
          if (r >= 52 && r <= 55 && u < 0.2 && v < 0.2) dark = 0.0;
          // Recessed inner bevel shadow casting softly onto clock dial edge
          if (r < 46.5) dark = (u + v > 0) ? 0.0 : 0.95;
          dot(base, x, y, bayer(x, y) < dark ? 1 : 2);
        } else {
          // Clean snowy white clock face with delicate upper-left shadow arc from deep bezel
          const u = dx / 44, v = dy / 44;
          let dark = 0.0;
          if (r > 39 && u + v < -0.25) dark = (r - 39) * 0.06;
          // Subtle decorative inner minute ring groove
          if (Math.abs(r - 39.2) < 0.65 && (x + y) % 2 === 0) dark = 0.45;
          dot(base, x, y, bayer(x, y) < dark ? 1 : 2);
        }
      }
    }

    // Crisp minimalist tick marks (ZERO numbers or text!)
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 - Math.PI / 2;
      const isMajor = (i % 3 === 0);
      const rIn = isMajor ? 31 : 34.5;
      const rOut = 38.5;
      const rad = isMajor ? 2.1 : 1.1;
      thickLine(base, cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, rad, 1);
    }

    // Subtle glass reflection glint lines across dial upper-left
    for (let i = 0; i < 18; i++) {
      const gx = 52 + i * 0.7;
      const gy = 68 - i * 0.85;
      if (Math.hypot(gx - cx, gy - cy) < 34 && i % 4 !== 0) {
        dot(base, gx, gy, 2); dot(base, gx + 1, gy, 2);
      }
    }
  }

  function drawHands(t) {
    // Rhythmic ticking second hand: 12 crisp mechanical ticks across 48 frames (4f per tick)!
    const tickIdx = Math.floor(t / 4); // 0..11
    const sub = t % 4;                 // 0..3
    // Crisp slight mechanical overshoot bounce right on each tick
    const snap = sub === 0 ? 0.09 : (sub === 1 ? -0.03 : 0);
    const secAng = (tickIdx / 12) * Math.PI * 2 - Math.PI / 2 + snap;

    // Hour hand near 10 o'clock & Minute hand near 2 o'clock (iconic welcoming smile V-shape!)
    const hrAng = -Math.PI * 0.84;
    const minAng = -Math.PI * 0.16;

    // Hour hand (thick bold black blade with crisp tiny white accent ridge)
    thickLine(main, cx, cy, cx + Math.cos(hrAng) * 20, cy + Math.sin(hrAng) * 20, 2.8, 1);
    thickLine(main, cx + Math.cos(hrAng) * 6, cy + Math.sin(hrAng) * 6, cx + Math.cos(hrAng) * 14, cy + Math.sin(hrAng) * 14, 0.7, 2);

    // Minute hand (longer sleek blade)
    thickLine(main, cx, cy, cx + Math.cos(minAng) * 30, cy + Math.sin(minAng) * 30, 2.2, 1);
    thickLine(main, cx + Math.cos(minAng) * 8, cy + Math.sin(minAng) * 8, cx + Math.cos(minAng) * 23, cy + Math.sin(minAng) * 23, 0.6, 2);

    // Second hand (contrasting haloed slender red-analog ticking hand with ring counterbalance & diamond tip!)
    const sxEnd = cx + Math.cos(secAng) * 34;
    const syEnd = cy + Math.sin(secAng) * 34;
    const sxTail = cx - Math.cos(secAng) * 11;
    const syTail = cy - Math.sin(secAng) * 11;
    // White ink halo underneath so ticking hand stays razor-clear crossing dark hour/minute blades
    thickLine(main, sxTail, syTail, sxEnd, syEnd, 1.9, 2);
    thickLine(main, sxTail, syTail, sxEnd, syEnd, 0.85, 1);
    // Open circle counterbalance near tail
    const bx = cx - Math.cos(secAng) * 7.5;
    const by = cy - Math.sin(secAng) * 7.5;
    thickLine(main, bx, by, bx, by, 3.2, 1);
    thickLine(main, bx, by, bx, by, 1.6, 2);
    // Tiny tip marker diamond
    thickLine(main, cx + Math.cos(secAng) * 28, cy + Math.sin(secAng) * 28, cx + Math.cos(secAng) * 28, cy + Math.sin(secAng) * 28, 2.0, 1);
    dot(main, cx + Math.cos(secAng) * 28, cy + Math.sin(secAng) * 28, 2);

    // Center brass/chrome boss rivet cap
    thickLine(main, cx, cy, cx, cy, 4.4, 1);
    thickLine(main, cx, cy, cx, cy, 2.3, 2);
    dot(main, cx, cy, 1);

    // Subtle crisp tick-pulse dot highlighting the active hour bar right as second hand lands!
    if (sub < 2) {
      const a = (tickIdx / 12) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * 41.8;
      const py = cy + Math.sin(a) * 41.8;
      dot(main, px, py, 2);
      dot(main, px + 1, py, 1); dot(main, px - 1, py, 1);
    }
  }

  buildClockBase();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    drawHands(t);
    for (let i = 0; i < N; i++) {
      const v = main[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_wall_clock_round_mono;
}
]);
