window.pixelBatch("6901-mono",[
function(){
const collarbone_ribbon_neck_mono = (() => {
  // 鎖骨が美しい首元　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }
  function stroke(ax, ay, bx, by, w, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      disc(ax + (bx - ax) * t, ay + (by - ay) * t, w * 0.5, c);
    }
  }

  function bustBounds(y) {
    if (y < 14 || y > 140) return null;
    if (y <= 21) {
      const t = (y - 14) / 7;
      const hw = 17 + 4.5 * Math.sqrt(t);
      return [78 - hw, 78 + hw];
    }
    if (y <= 47) {
      const t = (y - 21) / 26;
      const hw = 21.5 - 3.0 * Math.sin(t * Math.PI * 0.85) + t * 2.5;
      return [78 - hw, 78 + hw];
    }
    if (y <= 82) {
      const t = (y - 47) / 35;
      const hw = 21 + 38.5 * Math.pow(t, 0.72);
      return [78 - hw, 78 + hw];
    }
    if (y <= 114) {
      const t = (y - 82) / 32;
      const hw = 59.5 - 3.5 * Math.sin(t * Math.PI * 0.5) + 4.0 * Math.sin(t * Math.PI);
      return [78 - hw, 78 + hw];
    }
    const t = (y - 114) / 26;
    const hw = 56 * Math.sqrt(Math.max(0, 1 - t * t * 0.72)) - t * 6;
    return [78 - Math.max(0, hw), 78 + Math.max(0, hw)];
  }
  function necklineY(x) {
    const u = (x - 78) / 56;
    return 107 - 15 * Math.pow(Math.min(1, Math.abs(u)), 1.65) + Math.cos(u * Math.PI * 1.1) * 3;
  }

  // Bake static sculptural bust, neck, collarbones, lace neckline, and cross-hatched bodice
  function clavArc(dir) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      pts.push([78 + dir * (6 + t * 38), 81 - Math.sin(t * Math.PI * 0.88) * 5.2 - t * 4.5 + Math.pow(t, 2.2) * 3]);
    }
    return pts;
  }
  const leftClav = clavArc(-1);
  const rightClav = clavArc(1);

  for (let y = 14; y <= 140; y++) {
    const b = bustBounds(y);
    if (!b) continue;
    const x0 = Math.floor(b[0]), x1 = Math.ceil(b[1]);
    for (let x = x0; x <= x1; x++) {
      const dEdge = Math.min(x - x0, x1 - x);
      const thick = y > 96 ? 3 : 2;
      if (dEdge < thick || y <= 16 || y >= 138) { setBase(x, y, 2); continue; }

      const u = (x - 78) / Math.max(1, (x1 - x0) * 0.5);
      const nLine = necklineY(x);

      if (y < 23) {
        const chinD = Math.hypot((x - 78) / 18, (y - 11) / 10);
        if (chinD < 1.15) {
          setBase(x, y, chinD < 0.88 || bayer(x, y) < 0.65 ? 2 : 1);
          continue;
        }
        const dens = 0.28 + Math.max(0, u) * 0.35 + (23 - y) * 0.05;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
        continue;
      }

      if (y >= nLine) {
        const dy = y - nLine;
        if (dy < 3.0) { setBase(x, y, 2); continue; }
        if (dy < 7.5) {
          const scallop = ((x + 120) % 8) < 4 && dy > 4.6;
          const dot = ((x + 120) % 8) === 2 && dy > 5.0;
          setBase(x, y, scallop && dot ? 2 : dy > 5.8 && (x & 1) === 0 ? 2 : 1);
          continue;
        }
        if (dy < 9.8) { setBase(x, y, 2); continue; }
        const v = clamp((y - (nLine + 10)) / 36, 0, 1);
        let dens = 0.44 + v * 0.30 + u * 0.16 + Math.abs(u) * 0.18;
        if (v < 0.35 && u > -0.6 && u < 0.15) dens -= 0.22;
        const h1 = ((x + y) % 4) === 0;
        const h2 = ((x - y + 400) % 5) === 0;
        let ink = bayer(x, y) < dens;
        if (v > 0.55 || u > 0.45) {
          if (h1 && bayer(x, y) < dens + 0.12) ink = true;
          if (v > 0.72 && h2 && (x & 1) === 0) ink = true;
        } else if (v < 0.3 && h2 && bayer(x, y) < dens - 0.1) {
          ink = false;
        }
        if (Math.abs(Math.abs(x - 78) - 24) < 1.2 && dy > 14 && (y % 4 !== 0)) ink = true;
        if (Math.abs(x - 78) < 0.9 && dy > 16 && dy < 34) ink = bayer(x, y) < 0.7;
        if (v > 0.85 && y < 137) ink = (y % 2 === 0) || bayer(x, y) < 0.85;
        setBase(x, y, ink ? 2 : 1);
        continue;
      }

      let dens = 0.04;
      if (y < 49) {
        const neckLit = -0.35 - u * 0.45;
        dens = 0.06 + Math.max(0, 0.35 - neckLit) * 0.28;
        if (u > 0.25) dens += (u - 0.25) * 0.48;
        if (y < 33) dens += (33 - y) * 0.032;
        if (distSeg(x, y, 93, 25, 84, 66) < 2.2) dens += 0.24;
        if (distSeg(x, y, 63, 25, 72, 66) < 1.8) dens += 0.12;
      } else {
        const rightShade = Math.max(0, u - 0.12) * 0.38;
        const underNeck = Math.max(0, 1 - Math.abs(x - 78) / 28) * Math.max(0, 1 - Math.abs(y - 68) / 22) * 0.16;
        const belowRim = Math.max(0, (y - 76) / 34) * 0.12;
        dens = 0.03 + rightShade + underNeck + belowRim;
        const hollowD = Math.hypot((x - 78) / 9.5, (y - 74) / 6.2);
        if (hollowD < 1.25) dens += (1.25 - hollowD) * 0.42;

        let dClav = 99, isAbove = false;
        const arr = x < 78 ? leftClav : rightClav;
        for (let i = 1; i < arr.length; i++) {
          const sd = distSeg(x, y, arr[i - 1][0], arr[i - 1][1], arr[i][0], arr[i][1]);
          if (sd < dClav) {
            dClav = sd;
            isAbove = y < (arr[i - 1][1] + arr[i][1]) * 0.5;
          }
        }
        if (dClav < 10 && Math.abs(x - 78) > 6 && Math.abs(x - 78) < 48) {
          if (!isAbove) {
            dens += Math.max(0, 1 - dClav / 10) * 0.52;
            if (dClav < 2.2) dens = 0.94;
          } else {
            if (dClav < 3.8) dens = 0.0;
            else if (dClav < 7.5) dens += 0.16 * (1 - dClav / 8);
          }
        }
        if (y > 54 && y < 78 && Math.abs(x - 78) < 32) {
          dens += Math.max(0, 1 - Math.abs(x - 78) / 30) * Math.max(0, 1 - (y - 54) / 22) * 0.24;
        }
        if (u > 0.58 && (x + y) % 4 === 0 && hash2(x >> 1, y >> 1) > 0.25) dens += 0.28;
        if (u < -0.78 && dEdge >= thick && dEdge < thick + 3.5) dens = 0.0;
      }
      setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }

  // Bake engraved chin line, static clavicle contours, and suprasternal U-notch into base
  for (let i = -14; i <= 14; i++) {
    const x = 78 + i, y = Math.round(23 + (1 - (i / 14) * (i / 14)) * 3.5);
    setBase(x, y, 2);
    if (Math.abs(i) < 11) setBase(x, y + 1, 2);
  }
  for (const arr of [leftClav, rightClav]) {
    for (let i = 1; i < arr.length; i++) {
      const n = Math.max(1, Math.ceil(Math.hypot(arr[i][0] - arr[i - 1][0], arr[i][1] - arr[i - 1][1])));
      for (let k = 0; k <= n; k++) {
        const px = arr[i - 1][0] + (arr[i][0] - arr[i - 1][0]) * (k / n);
        const py = arr[i - 1][1] + (arr[i][1] - arr[i - 1][1]) * (k / n);
        setBase(Math.round(px), Math.round(py), 2);
        setBase(Math.round(px), Math.round(py + 1), 2);
        if (i >= 2 && i <= 17) setBase(Math.round(px), Math.round(py - 2), 1);
      }
    }
  }
  for (let i = -5; i <= 5; i++) {
    setBase(78 + i, Math.round(77 - (i / 5) * (i / 5) * 2.5), 2);
  }

  // Fast choker band bake (y: 46..55)
  for (let y = 46; y <= 55; y++) {
    const b = bustBounds(y);
    if (!b) continue;
    for (let x = Math.floor(b[0] - 1); x <= Math.ceil(b[1] + 1); x++) {
      const edgeY = y === 46 || y === 55 || y === 47;
      const edgeX = x < b[0] + 2 || x > b[1] - 2;
      if (edgeY || edgeX) { setBase(x, y, 2); continue; }
      const ux = (x - 78) / 21;
      const shade = 0.25 + 0.52 * ux * ux + (y - 51) * 0.08 + ((x + y * 2) % 5 === 0 ? 0.16 : 0);
      setBase(x, y, bayer(x, y) < shade ? 2 : 1);
    }
  }

  // Pre-bake fast static ribbon loops (center bow moves up/down ±1px on breath!)
  const bowL = new Uint8Array(N * N);
  const bowLeftPoly = [[75, 51], [64, 41], [50, 44], [46, 53], [53, 62], [67, 61], [75, 56]];
  const bowRightPoly = [[81, 51], [92, 41], [106, 44], [110, 53], [103, 62], [89, 61], [81, 56]];
  const tailLPoly = [[73, 53], [65, 69], [58, 83], [66, 79], [74, 84], [77, 58]];
  const tailRPoly = [[83, 53], [91, 69], [98, 83], [90, 79], [82, 84], [79, 58]];

  for (let y = 38; y <= 88; y++) {
    for (let x = 44; x <= 112; x++) {
      for (const [poly, isR, isTail] of [[tailLPoly, false, true], [tailRPoly, true, true], [bowLeftPoly, false, false], [bowRightPoly, true, false]]) {
        const d = polySdf(x, y, poly);
        if (d < -0.1) continue;
        if (d < 2.3) { bowL[y * N + x] = 2; continue; }
        let dens = 0.35;
        if (isTail) {
          const v = clamp((y - 51) / 32, 0, 1);
          dens = (isR ? 0.62 : 0.36) + v * 0.22 + (((x - y) % 5 === 0 && v > 0.2) ? 0.18 : 0);
          if (d < 4.0 && !isR && x < 72) dens = 0.08;
        } else {
          const ny = (y - 52) / 10;
          const fold = Math.abs(y - (52 + (isR ? 1 : -1) * (x - 78) * 0.06));
          dens = (isR ? 0.56 : 0.32) + Math.max(0, ny) * 0.32;
          if (fold < 1.8) dens = 0.92;
          else if (fold < 3.4) dens = 0.12;
          if (y < 49 && !isR && d > 3.2) dens = 0.08;
          if (y < 49 && isR && x > 86 && d > 3.4) dens = 0.22;
        }
        bowL[y * N + x] = bayer(x, y) < dens ? 2 : 1;
      }
    }
  }
  for (let y = 44; y <= 60; y++) {
    for (let x = 71; x <= 85; x++) {
      const u = (x - 78) / 6.8, v = (y - 52) / 7.5;
      const r = Math.hypot(u, v);
      if (r > 1.08) continue;
      if (r > 0.72) bowL[y * N + x] = 2;
      else bowL[y * N + x] = bayer(x, y) < (u < -0.1 && v < 0.2 ? 0.12 : 0.55 + u * 0.25 + v * 0.2) ? 2 : 1;
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK); }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
    if (r >= 3) {
      plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy - 1, WHITE);
      plot(cx - 1, cy + 1, WHITE); plot(cx + 1, cy + 1, WHITE);
    }
  }

  function renderFrame(t) {
    const phase = (t / 48) * Math.PI * 2;
    const breath = Math.sin(phase);
    const liftY = Math.round(-breath * 1.4);
    const sway = Math.sin(phase - 0.5) * 1.8;
    const glowPos = (breath + 1) * 0.5;
    const glint = Math.max(0, Math.sin(phase * 2 + 0.4));

    // Fast copy of static silhouette with gentle vertical breathing row offset in shoulder zone
    buf.fill(0);
    for (let y = 14; y <= 140; y++) {
      const srcY = (y > 46 && y < 108) ? clamp(y - Math.round(liftY * Math.sin(((y - 46) / 62) * Math.PI)), 14, 140) : y;
      const rowOff = y * N, srcOff = srcY * N;
      for (let x = 16; x <= 140; x++) {
        const v = base[srcOff + x];
        if (v) buf[rowOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Soft breathing pearl light gliding inside the suprasternal hollow dip
    const hlY = 74 + liftY;
    for (let y = hlY - 5; y <= hlY + 5; y++) {
      for (let x = 68; x <= 88; x++) {
        const d = Math.hypot((x - 78) / 8.5, (y - hlY) / 4.2);
        if (d < 0.72 + glowPos * 0.25 && buf[y * N + x] === BLACK && bayer(x, y) < 0.35 + glowPos * 0.45) {
          buf[y * N + x] = WHITE;
        }
      }
    }

    // Stamp pre-baked ribbon bow & tails shifted subtly with breath!
    for (let y = 38; y <= 88; y++) {
      const dy = y + liftY;
      for (let x = 44; x <= 112; x++) {
        const v = bowL[y * N + x];
        if (v) buf[dy * N + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Swaying teardrop pearl locket pendant
    const px = 78 + sway * 0.8;
    const py = 68 + liftY;
    stroke(78, 58 + liftY, px, py - 5, 2, BLACK);
    for (let y = Math.floor(py - 8); y <= Math.ceil(py + 9); y++) {
      for (let x = Math.floor(px - 7); x <= Math.ceil(px + 7); x++) {
        const u = (x - px) / 5.4, v = (y - py) / 6.8;
        const pinch = v < 0 ? 1 + v * 0.55 : 1;
        const r = Math.hypot(u / Math.max(0.25, pinch), v);
        if (r > 1.15) continue;
        if (r > 0.78) { plot(x, y, BLACK); continue; }
        const lit = -u * 0.55 - v * 0.6;
        plot(x, y, lit > 0.12 || (glint > 0.65 && lit > -0.15) ? WHITE : bayer(x, y) < 0.45 - lit * 0.5 ? BLACK : WHITE);
      }
    }
    plot(px - 2, py - 2, WHITE);
    plot(px - 1, py - 2, WHITE);

    // Delicate breathing highlight glints near central collarbone dip & ridges
    if (breath > 0.25) drawSparkle(78, 72 + liftY, Math.round(2 + breath * 3.0));
    const sp2 = Math.sin(phase - 1.6);
    if (sp2 > 0.35) drawSparkle(57, 74 + liftY, Math.round(1.5 + sp2 * 2.4));
    const sp3 = Math.sin(phase - 3.0);
    if (sp3 > 0.35) drawSparkle(100, 74 + liftY, Math.round(1.5 + sp3 * 2.4));
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return collarbone_ribbon_neck_mono;
},
function(){
const golden_turmeric_latte_mono = (() => {
  // 黄金色のターメリックラテ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 transparent, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function setBase(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) base[yi * N + xi] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }

  // Bake static coaster, ceramic mug handle, mug body, and rim outline
  const mugCX = 67, rimCY = 62, rimRX = 43, rimRY = 15;
  function mugHalfW(y) {
    const t = clamp((y - rimCY) / 68, 0, 1);
    return 43 - t * 6.5 - Math.pow(t, 3.2) * 5.5;
  }

  // 1) Coaster oval at bottom
  for (let y = 114; y <= 142; y++) {
    for (let x = 21; x <= 116; x++) {
      const u = (x - 68) / 44;
      const v = (y - 129) / 10.5;
      const d = Math.hypot(u, v);
      if (d > 1.03) continue;
      if (d > 0.90) { setBase(x, y, 2); continue; }
      const rim = Math.hypot(u, (y - 126.5) / 8.8);
      if (rim < 0.92 && y < 129) {
        setBase(x, y, bayer(x, y) < 0.35 + u * 0.25 ? 2 : 1);
      } else {
        // Wood grain diagonal hatching along bevel edge
        const grain = (x + y * 2) % 4 === 0 ? 0.28 : 0.0;
        const dens = 0.62 + v * 0.24 + u * 0.14 + grain;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
      }
    }
  }

  // 2) Mug handle on right (thick rounded D-ear with inner hole)
  for (let y = 65; y <= 118; y++) {
    for (let x = 98; x <= 137; x++) {
      const hx = (x - 109) / 23.5;
      const hy = (y - 91) / 22;
      const tilt = (y - 91) * 0.008;
      const rOut = Math.hypot(hx + tilt, hy);
      const rIn = Math.hypot((x - 109.5) / 13.5, (y - 91) / 12.2);
      if (rOut > 1.0 || rIn < 0.92) continue;
      if (rOut > 0.87 || rIn < 1.06) { setBase(x, y, 2); continue; }
      // Sculpted tubular lighting across handle cross-section
      const norm = (rOut - 0.54) / 0.34;
      let dens = 0.22 + clamp(0.65 - (rOut - 0.58) * 1.4, 0, 0.45);
      if (hy < -0.35 && rOut > 0.65 && rOut < 0.85) dens = 0.04; // top specular highlight
      if (hy > 0.35 || hx > 0.55) dens += 0.38;
      if ((x - y + 200) % 5 === 0 && hy > 0.25) dens += 0.2;
      if (norm > 0.72) dens += 0.1;
      setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }

  // 3) Ceramic mug body
  for (let y = 50; y <= 130; y++) {
    const hw = mugHalfW(y);
    const botY = 123 + Math.sqrt(Math.max(0, 1 - Math.pow(0, 2))) * 5;
    for (let x = Math.floor(mugCX - hw - 1); x <= Math.ceil(mugCX + hw + 1); x++) {
      const u = (x - mugCX) / hw;
      if (Math.abs(u) > 1.02) continue;
      const footCurve = 123 + Math.sqrt(Math.max(0, 1 - u * u)) * 6.8;
      if (y > footCurve) continue;
      const topRim = rimCY - Math.sqrt(Math.max(0, 1 - u * u)) * rimRY;
      if (y < topRim - 2.2) continue;

      const dSide = (1 - Math.abs(u)) * hw;
      if (dSide < 2.5 || y > footCurve - 2.5) { setBase(x, y, 2); continue; }

      // Inside rim band & latte surface handled dynamically below
      const innerRim = rimCY + Math.sqrt(Math.max(0, 1 - u * u)) * rimRY;
      if (y < innerRim + 2.6) {
        const dRimOut = Math.hypot((x - mugCX) / rimRX, (y - rimCY) / rimRY);
        const dRimIn = Math.hypot((x - mugCX) / (rimRX - 5.2), (y - rimCY) / (rimRY - 3.6));
        if (dRimOut > 0.96 || (dRimIn < 1.03 && dRimIn > 0.94)) { setBase(x, y, 2); continue; }
        if (dRimIn >= 1.03) {
          // Thick glazed lip rim (clean bright white top edge!)
          setBase(x, y, y < rimCY - 1 ? 1 : bayer(x, y) < 0.16 + Math.max(0, u) * 0.25 ? 2 : 1);
          continue;
        }
        // Inside coffee bowl background placeholder (drawn every frame)
        setBase(x, y, 1);
        continue;
      }

      // Ceramic wall shading: warm sunlit left cream glaze, curved right halftone shadow
      const v = clamp((y - (rimCY + 14)) / 54, 0, 1);
      // Lower earthy clay dip band
      const clayLine = 109 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
      if (y >= clayLine) {
        if (y < clayLine + 2.2) { setBase(x, y, 2); continue; }
        let dens = 0.50 + Math.max(0, u + 0.25) * 0.34 + (y - clayLine) * 0.015;
        if (u < -0.5 && y < clayLine + 6) dens = 0.16;
        if ((x + y) % 4 === 0 && u > 0.2) dens += 0.18;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
        continue;
      }

      // Cream speckled ceramic glaze
      let dens = 0.04 + Math.max(0, u + 0.15) * 0.36 + v * 0.12;
      if (u > 0.45) dens += (u - 0.45) * 0.42;
      // Crisp specular highlight stripe on left side of mug
      if (u > -0.78 && u < -0.45 && y > 78 && y < 107) dens = 0.0;
      // Subtle under-rim lip cast shadow
      const dLip = y - (innerRim + 2.6);
      if (dLip < 4.5) dens += (4.5 - dLip) * 0.09;
      // Subtle diagonal woodcut hatching in shaded right half
      if (u > 0.38 && (x - y + 200) % 5 === 0) dens += 0.2;
      // Decorative embossed round turmeric sun medallion on front of mug
      const md = Math.hypot((x - 65) / 11.5, (y - 94) / 10.5);
      if (md < 1.05 && md > 0.84) { setBase(x, y, 2); continue; }
      if (md <= 0.84) {
        const sunLit = -(x - 62) * 0.04 - (y - 90) * 0.04;
        dens = clamp(0.32 - sunLit, 0.08, 0.58);
        if (md > 0.65 && (x - 65) > 2) dens += 0.22;
      } else {
        // Handmade stoneware glaze specks
        const n = hash2(x >> 1, y >> 1);
        if (n > 0.945 && dLip > 4 && u > -0.4) dens = 0.88;
      }
      setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }

  // Cinnamon stick/spice specks orbiting gently on the turmeric foam
  const specks = [];
  for (let i = 0; i < 26; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const rad = 0.16 + ((i * 37) % 100) / 100 * 0.66;
    specks.push([a, rad, i % 3 === 0 ? 2 : 1]);
  }

  function drawSteamWisp(bx, topY, phase, swayAmp, width) {
    const steps = 40;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const y = 55 - f * (55 - topY);
      const x = bx + Math.sin(f * Math.PI * 2.1 + phase) * swayAmp * (0.4 + f * 0.7);
      const r = width * Math.sin(Math.pow(f, 0.72) * Math.PI) * (1 - f * 0.15);
      pts.push([x, y, r, f]);
    }
    // Outer crisp black contour first
    for (let i = 0; i < pts.length; i++) {
      const [x, y, r, f] = pts[i];
      if (r < 0.7) continue;
      if (f > 0.78 && (i % 3 === 0)) continue;
      disc(x, y, r + 1.4, BLACK);
    }
    // Hollow paper-white curling steam ribbon inside
    for (let i = 0; i < pts.length; i++) {
      const [x, y, r, f] = pts[i];
      if (r < 0.85) continue;
      if (f > 0.78 && (i % 3 === 0)) continue;
      disc(x, y, r, WHITE);
    }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const phase = (t / 48) * Math.PI * 2;
    const swirl = Math.sin(phase) * 0.28;

    // Dynamic swirling golden turmeric latte foam & cinnamon specks
    const inRX = rimRX - 5.8, inRY = rimRY - 4.2;
    for (let y = Math.floor(rimCY - inRY); y <= Math.ceil(rimCY + inRY); y++) {
      for (let x = Math.floor(mugCX - inRX); x <= Math.ceil(mugCX + inRX); x++) {
        const u = (x - mugCX) / inRX;
        const v = (y - rimCY) / inRY;
        const r = Math.hypot(u, v);
        if (r > 0.99) continue;
        const ang = Math.atan2(v, u) + swirl + r * 2.2;
        const wave = Math.sin(ang * 2.0 + phase * 0.0) * 0.5 + 0.5;
        // Creamy bright white foam crown + turmeric halftone swirl rings
        let dens = 0.14 + r * 0.34 + (v > 0.2 ? 0.14 : 0);
        if (r < 0.36 + 0.06 * Math.sin(phase * 2)) dens = 0.04;
        else if (r < 0.76 && wave > 0.52) dens -= 0.18;
        else if (r > 0.78 && v < 0) dens += 0.25; // rim inner wall shadow
        // Microfoam rings
        if (Math.abs(r - 0.56) < 0.08 && Math.cos(ang * 3) > 0.2) dens = 0.0;
        plot(x, y, bayer(x, y) < clamp(dens, 0, 1) ? BLACK : WHITE);
      }
    }

    // Gently drifting cinnamon/turmeric grain flecks across the milk surface
    for (let i = 0; i < specks.length; i++) {
      const [a0, rad, sz] = specks[i];
      const ang = a0 + phase * (rad < 0.45 ? 1 : -1) * 0.25 + Math.sin(phase + i) * 0.1;
      const sx = mugCX + Math.cos(ang) * inRX * rad;
      const sy = rimCY + Math.sin(ang) * inRY * rad;
      plot(sx, sy, BLACK);
      if (sz === 2) {
        plot(sx + 1, sy, BLACK);
        plot(sx, sy + 1, BLACK);
      }
    }

    // Three graceful curling engraved steam wisps lifting smoothly upward
    drawSteamWisp(48, 21, -phase, 5.2, 3.0);
    drawSteamWisp(67, 13, -phase + 2.1, 6.2, 3.8);
    drawSteamWisp(86, 23, -phase + 4.2, 4.8, 2.8);

    // Subtle rising warmth sparkles drifting beside the steam
    for (let i = 0; i < 3; i++) {
      const cyc = ((t + i * 16) % 48) / 48;
      const sy = 50 - cyc * 34;
      const sx = 52 + i * 17 + Math.sin(cyc * Math.PI * 2 + i) * 6;
      if (cyc > 0.1 && cyc < 0.85) {
        plot(sx, sy, BLACK);
        plot(sx - 1, sy, BLACK);
        plot(sx + 1, sy, BLACK);
        plot(sx, sy - 1, BLACK);
        plot(sx, sy + 1, BLACK);
        plot(sx, sy, WHITE);
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_turmeric_latte_mono;
},
function(){
const stained_glass_tiffany_lamp_mono = (() => {
  // 花柄ステンドの卓上ランプ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const shadeMask = new Uint8Array(N * N); // 0 outside, 1 upper leaf, 2 flower petal, 3 flower core, 4 skirt, 5 came line, 6 finial
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setBase(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) base[yi * N + xi] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Turned brass pedestal profile (half-width at each y from 82..140)
  function baseHalfW(y) {
    if (y < 82 || y > 140) return -1;
    if (y < 93) return 8.5 + (y - 82) * 0.1;
    if (y < 98) return 12.5 - Math.abs(y - 95.5) * 1.1; // collar ring
    if (y < 109) return 7.5 + Math.sin(((y - 98) / 11) * Math.PI) * 5.2; // baluster bulge
    if (y < 115) return 7.2 + (y - 109) * 1.0;
    if (y < 123) return 13 + (y - 115) * 2.1; // graceful concave flare
    if (y < 130) return 30 + (y - 123) * 1.25;
    if (y < 137) return 39.5 - Math.abs(y - 133) * 0.6;
    return 37 - (y - 137) * 2.5;
  }

  // Bake static brass base & dark underside recess inside dome
  for (let y = 80; y <= 141; y++) {
    const hw = baseHalfW(y);
    if (hw < 0) continue;
    for (let x = Math.floor(78 - hw - 1); x <= Math.ceil(78 + hw + 1); x++) {
      const u = (x - 78) / hw;
      if (Math.abs(u) > 1.02) continue;
      // Curved elliptical bottom rim for foot
      if (y > 131) {
        const bottom = 136 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
        if (y > bottom) continue;
        if (y > bottom - 2.6) { setBase(x, y, 2); continue; }
      }
      if (Math.abs(u) > 1 - 2.5 / hw) { setBase(x, y, 2); continue; }
      // Turned brass highlight left-of-center, fluted shade on right
      const lit = Math.cos((u + 0.34) * 1.45);
      let dens = 0.72 - Math.max(0, lit) * 0.66;
      if (u > -0.45 && u < -0.18) dens = 0.04; // sharp metallic highlight stripe
      if (y === 94 || y === 98 || y === 115 || y === 128 || y === 131) dens = 0.92;
      if (y === 95 || y === 116 || y === 129) dens = 0.06;
      if (y < 91) dens += 0.25; // cast shadow from shade
      if (u > 0.35 && (x + y) % 4 === 0) dens += 0.2;
      setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }

  // Bake domed shade silhouette + interior underside cavity
  function shadeHalfW(y) {
    if (y < 23 || y > 88) return -1;
    const t = (y - 23) / 65;
    return 9 + 50.5 * Math.pow(t, 0.66) + Math.sin(t * Math.PI) * 3.2;
  }

  // Finial cap at top (y: 14..24)
  for (let y = 14; y <= 24; y++) {
    for (let x = 70; x <= 86; x++) {
      const ball = Math.hypot((x - 78) / 4.2, (y - 17.5) / 3.8);
      const collar = y >= 21 && y <= 24 && Math.abs(x - 78) <= 8.5;
      if (ball > 1.0 && !collar) continue;
      if ((ball <= 1.0 && ball > 0.65) || (collar && (y === 21 || y === 24 || Math.abs(x - 78) >= 6.8))) {
        setBase(x, y, 2);
      } else {
        setBase(x, y, x < 79 && y < 22 ? 1 : 2);
      }
      shadeMask[y * N + x] = 6;
    }
  }

  // Lead-came domed Tiffany glass shade (y: 23..90)
  for (let y = 23; y <= 92; y++) {
    const hw = shadeHalfW(y);
    if (hw < 0) continue;
    for (let x = Math.floor(78 - hw - 1); x <= Math.ceil(78 + hw + 1); x++) {
      const u = (x - 78) / hw;
      if (Math.abs(u) > 1.02) continue;
      const t = (y - 23) / 65;
      // Scalloped lower skirt curve
      const skirtWave = Math.abs(Math.sin(u * Math.PI * 5.0)) * 3.5;
      const frontY = 82 + Math.sqrt(Math.max(0, 1 - u * u)) * 8.0 + skirtWave * 0.55;
      if (y > frontY) continue;
      const idx = y * N + x;

      // Dark outer border & scalloped rim
      if (Math.abs(u) > 1 - 2.6 / hw || y > frontY - 2.5 || y < 25) {
        shadeMask[idx] = 5;
        setBase(x, y, 2);
        continue;
      }

      // Curved latitude band coordinates for stained-glass floral mosaic
      const curveY = y - Math.sqrt(Math.max(0, 1 - u * u)) * 7.0;
      const bandT = (curveY - 23) / 62;
      const angleSeg = Math.asin(clamp(u, -0.99, 0.99)) / (Math.PI * 0.5); // -1..1

      // Horizontal lead-came rings
      const nearRing = Math.abs(bandT - 0.16) < 0.025 ||
                       Math.abs(bandT - 0.36) < 0.026 ||
                       Math.abs(bandT - 0.72) < 0.026 ||
                       Math.abs(bandT - 0.88) < 0.024;
      // Vertical radial mullions
      const radFreq = bandT < 0.36 ? 5 : bandT < 0.72 ? 3.5 : 5;
      const nearRad = Math.abs(Math.sin(angleSeg * Math.PI * radFreq)) < 0.08;

      if (nearRing || (bandT < 0.36 && nearRad) || (bandT >= 0.72 && nearRad)) {
        shadeMask[idx] = 5;
        setBase(x, y, 2);
        continue;
      }

      if (bandT < 0.16) {
        shadeMask[idx] = 1; // crown glass
      } else if (bandT < 0.36) {
        // Upper mosaic alternating leaf/clear panels
        const cell = Math.floor((angleSeg + 1) * 5);
        shadeMask[idx] = cell % 2 === 0 ? 1 : 4;
      } else if (bandT < 0.72) {
        // Center floral band: 5 sculpted rose/tulip blooms across curve
        const fCoord = (angleSeg + 1) * 2.5;
        const cell = Math.floor(fCoord);
        const fu = (fCoord - cell) * 2 - 1; // -1..1
        const fv = (bandT - 0.54) / 0.16;   // -1..1
        const fd = Math.hypot(fu * 1.1, fv);
        const petal = fd + Math.cos(Math.atan2(fv, fu) * 5) * 0.13;
        if (Math.abs(fd - 0.25) < 0.09 || Math.abs(petal - 0.68) < 0.09) {
          shadeMask[idx] = 5; // lead came around flower & center
        } else if (fd < 0.25) {
          shadeMask[idx] = 3; // glowing amber flower heart
        } else if (petal < 0.68) {
          shadeMask[idx] = 2; // rose flower petals
        } else {
          // Leaf/stem background with diagonal came seams
          const leafCame = Math.abs(Math.abs(fu) - 0.75 + Math.abs(fv) * 0.2) < 0.07;
          shadeMask[idx] = leafCame ? 5 : 1;
        }
      } else if (bandT < 0.88) {
        shadeMask[idx] = 4; // beaded lower border band
      } else {
        shadeMask[idx] = 3; // luminous lower scalloped edge pearls
      }
      setBase(x, y, 1);
    }
  }

  function renderFrame(t) {
    const phase = (t / 48) * Math.PI * 2;
    const pulse = (Math.sin(phase) + 1) * 0.5;
    const sway = Math.sin(phase) * 2.4;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { buf[i] = 0; continue; }
      const m = shadeMask[i];
      if (!m || m === 6) {
        buf[i] = v === 2 ? BLACK : WHITE;
        continue;
      }
      const x = i % N;
      const y = (i / N) | 0;
      const u = (x - 78) / 55;
      if (m === 5) { buf[i] = BLACK; continue; }

      // Dynamic warm pulsing glow radiating through the stained glass!
      const distCenter = Math.hypot(u * 0.85, (y - 60) / 34);
      const glowLift = (0.14 + pulse * 0.26) * clamp(1.15 - distCenter * 0.65, 0.2, 1);
      let dens = 0.2;
      if (m === 1) {
        // Leaf green glass: crisp diagonal hatching + pulsing luminosity
        dens = 0.58 - glowLift + (u > 0.35 ? 0.14 : 0);
        if ((x + y) % 4 === 0 && dens > 0.28) dens += 0.15;
      } else if (m === 2) {
        // Flower petals: rich mid-light woodcut rose stipple radiating warm light
        dens = 0.42 - glowLift * 1.15 + Math.abs(u) * 0.1;
      } else if (m === 3) {
        // Luminous amber heart / pearls: crisp snowy glow
        dens = Math.max(0, 0.16 - pulse * 0.14 + Math.abs(u) * 0.08);
      } else if (m === 4) {
        // Border amber glass panels
        dens = 0.36 - glowLift * 0.9 + (u > 0.4 ? 0.12 : 0);
        if ((x - y + 200) % 5 === 0) dens += 0.12;
      }
      buf[i] = bayer(x, y) < clamp(dens, 0, 1) ? BLACK : WHITE;
    }

    // Subtle warm under-shade light halo shimmer on upper brass stem
    for (let y = 90; y <= 104; y++) {
      for (let x = 67; x <= 89; x++) {
        const i = y * N + x;
        if (!buf[i] && pulse > 0.35 && ((x + y) % 4 === 0) && Math.hypot(x - 78, y - 92) < 6 + pulse * 6) {
          buf[i] = bayer(x, y) < 0.35 ? WHITE : 0;
        }
      }
    }

    // Hanging beaded brass pull-chain gently swaying on the left under shade
    const cx0 = 60, cy0 = 86;
    for (let k = 0; k < 21; k++) {
      const f = k / 20;
      const px = Math.round(cx0 + sway * f * f);
      const py = cy0 + k;
      if (k < 17) {
        if (k % 2 === 0) {
          plot(px - 1, py, BLACK);
          plot(px + 1, py, BLACK);
          plot(px, py, WHITE);
        } else {
          plot(px, py, BLACK);
        }
      } else {
        // Tiny teardrop pull knob
        const r = k === 18 || k === 19 ? 2 : 1;
        for (let dx = -r - 1; dx <= r + 1; dx++) plot(px + dx, py, BLACK);
        if (r === 2) plot(px - 1, py, WHITE);
      }
    }

    // Tiny pulsing diamond light twinkles outside the glowing floral shade
    const tw = [
      [34, 48, 0],
      [123, 52, 16],
      [25, 76, 30],
      [131, 78, 8]
    ];
    for (const [sx, sy, lag] of tw) {
      const p = (Math.sin(((t + lag) / 48) * Math.PI * 2) + 1) * 0.5;
      if (p < 0.52) continue;
      const r = Math.round((p - 0.52) * 11);
      for (let i = -r - 1; i <= r + 1; i++) { plot(sx + i, sy, BLACK); plot(sx, sy + i, BLACK); }
      for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_tiffany_lamp_mono;
},
function(){
const amber_beehive_orchard_mono = (() => {
  // 陽だまりのリンゴ果樹園風景　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function roundBoxSdf(x, y, cx, cy, hw, hh, r) {
    const dx = Math.abs(x - cx) - hw + r;
    const dy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }
  function setBase(x, y, v) {
    if (x >= 0 && y >= 0 && x < N && y < N) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 16 && yi >= 16 && xi <= 140 && yi <= 140) buf[yi * N + xi] = c;
  }

  // Tree canopies & apples definitions
  const trees = [
    { cx: 43, cy: 61, rx: 19, ry: 17, trunkX: 43, trunkB: 96, apples: [[35, 58], [49, 53], [44, 68], [54, 65], [32, 67]] },
    { cx: 79, cy: 52, rx: 20, ry: 17, trunkX: 79, trunkB: 87, apples: [[70, 50], [86, 46], [80, 61], [91, 57], [68, 60]] },
    { cx: 114, cy: 63, rx: 18, ry: 16, trunkX: 114, trunkB: 97, apples: [[107, 60], [120, 57], [113, 71], [124, 68]] }
  ];

  // Bake rounded-square framed woodcut orchard landscape
  for (let y = 14; y <= 142; y++) {
    for (let x = 14; x <= 142; x++) {
      const sd = roundBoxSdf(x, y, 78, 78, 62, 62, 18);
      if (sd > 0.5) continue;
      if (sd > -3.2) { setBase(x, y, 2); continue; } // Outer thick engraved frame
      if (sd > -5.5) { setBase(x, y, 1); continue; } // Crisp inner white mat border
      if (sd > -7.2) { setBase(x, y, 2); continue; } // Fine inner hairline rule

      // Sky gradient (upper third, serene sunlit paper sky with puffy clouds)
      const hillY = 78 + Math.sin((x - 24) / 28) * 6 + Math.cos(x / 52) * 3;
      if (y < hillY) {
        // Fluffy woodcut cloud banks
        const c1 = Math.hypot((x - 104) / 22, (y - 35) / 10) < 1 || Math.hypot((x - 92) / 14, (y - 38) / 8) < 1 || Math.hypot((x - 118) / 14, (y - 39) / 8) < 1;
        const c2 = Math.hypot((x - 63) / 14, (y - 29) / 7) < 1;
        const sunD = Math.hypot(x - 36, y - 35);
        if (sunD < 11) {
          setBase(x, y, sunD > 9.4 ? 2 : 1);
        } else if (c1 || c2) {
          const isShade = y > 40 && bayer(x, y) < 0.28;
          setBase(x, y, isShade ? 2 : 1);
        } else {
          // Fine engraved sky horizontal lines denser near top
          const skyD = 0.08 + clamp((hillY - y) / 56, 0, 1) * 0.14;
          setBase(x, y, (y % 4 === 0 && bayer(x, y) < skyD * 2.2) ? 2 : 1);
        }
        continue;
      }

      // Winding sunlit dirt path between the two beehives
      const pathCenter = 81 - (y - 84) * 0.14 + Math.sin((y - 84) * 0.07) * 5;
      const pathHalfW = 7.5 + clamp((y - 80) / 58, 0, 1) * 14;
      if (Math.abs(x - pathCenter) < pathHalfW && y > 80) {
        const edge = Math.abs(x - pathCenter);
        if (edge > pathHalfW - 1.8) { setBase(x, y, 2); continue; }
        let dens = 0.07 + (edge / pathHalfW) * 0.22;
        if (hash2(x >> 1, y >> 1) > 0.94 && y > 96) dens += 0.45; // tiny pebble stipple
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
        continue;
      }

      // Rolling sunlit grass hills with engraved furrow & grass-tuft texture
      const hillBand = ((y - Math.floor(hillY)) + 20) % 9;
      const n = hash2(x >> 1, y >> 1);
      let dens = 0.24 + clamp((y - hillY) / 72, 0, 1) * 0.28;
      if (y < hillY + 2.2) dens = 0.92;
      else if (hillBand === 0 && n > 0.35) dens += 0.22;
      else if (x > 90 && (x + y) % 5 === 0) dens += 0.16;
      if (y > 106 && n > 0.89 && ((x + y) & 1)) dens = 0.88; // grass blades
      setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }

  // Split-rail wooden fence behind trees
  for (let x = 22; x <= 134; x++) {
    for (const fy of [81, 86]) {
      if (Math.abs(x - 78) < 9) continue; // path gap
      setBase(x, fy, 2);
      setBase(x, fy + 1, 1);
      setBase(x, fy + 2, 2);
    }
    if ((x - 24) % 18 < 4 && Math.abs(x - 78) > 8) {
      for (let y = 78; y <= 91; y++) {
        setBase(x, y, (x - 24) % 18 === 0 || (x - 24) % 18 === 3 || y === 78 ? 2 : 1);
      }
    }
  }

  // Apple trees (trunks, dappled foliage canopies, glossy round apples)
  for (const tr of trees) {
    // Trunk
    for (let y = tr.cy + 8; y <= tr.trunkB; y++) {
      const hw = 3.2 + (y - tr.cy - 8) * 0.08;
      for (let x = Math.floor(tr.trunkX - hw); x <= Math.ceil(tr.trunkX + hw); x++) {
        const edge = Math.abs(x - tr.trunkX) > hw - 1.1;
        setBase(x, y, edge || x > tr.trunkX + 0.5 && (y % 2 === 0) ? 2 : 1);
      }
    }
    // Contact shadow oval under tree
    for (let y = tr.trunkB - 2; y <= tr.trunkB + 3; y++) {
      for (let x = tr.trunkX - 15; x <= tr.trunkX + 15; x++) {
        if (Math.hypot((x - tr.trunkX) / 14, (y - (tr.trunkB + 0.5)) / 2.8) <= 1 && bayer(x, y) < 0.72) {
          setBase(x, y, 2);
        }
      }
    }
    // Scalloped woodcut canopy clusters
    for (let y = tr.cy - tr.ry - 3; y <= tr.cy + tr.ry + 3; y++) {
      for (let x = tr.cx - tr.rx - 3; x <= tr.cx + tr.rx + 3; x++) {
        const sd = roundBoxSdf(x, y, 78, 78, 54, 54, 14);
        if (sd > -0.5) continue;
        const u = (x - tr.cx) / tr.rx;
        const v = (y - tr.cy) / tr.ry;
        const lobe = Math.sin(Math.atan2(v, u) * 7.0) * 0.11;
        const d = Math.hypot(u, v) + lobe;
        if (d > 1.05) continue;
        if (d > 0.90) { setBase(x, y, 2); continue; }
        // Rich woodcut foliage: bright sunlit top-left, stippled mid, cross-hatched shadow bottom-right
        let dens = 0.22 + (u * 0.42 + v * 0.52) * 0.55;
        const clump = Math.sin(x * 0.55) * Math.cos(y * 0.65);
        if (clump > 0.35 && u < 0.3 && v < 0.2) dens = 0.02;
        if (clump < -0.35 && (u > 0 || v > 0)) dens += 0.32;
        if ((x + y) % 4 === 0 && v > 0.25) dens += 0.18;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
    // Apples dotted on canopy (bold dark rim, crisp white glint dot)
    for (const [ax, ay] of tr.apples) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const r = Math.hypot(dx, dy);
          if (r > 3.2) continue;
          if (r > 2.0) setBase(ax + dx, ay + dy, 2);
          else setBase(ax + dx, ay + dy, dx < 0 && dy < 0 ? 1 : (dx > 0 && dy > 0 ? 2 : 1));
        }
      }
      setBase(ax, ay - 3, 2);
    }
  }

  // Two white wooden beehive boxes flanking the orchard footpath
  const hives = [
    { x: 47, y: 105, w: 20, h: 22 },
    { x: 109, y: 105, w: 20, h: 22 }
  ];
  for (const hv of hives) {
    const x0 = Math.round(hv.x - hv.w / 2), x1 = Math.round(hv.x + hv.w / 2);
    const y0 = Math.round(hv.y - hv.h / 2), y1 = Math.round(hv.y + hv.h / 2);
    // Ground contact shadow
    for (let y = y1 + 1; y <= y1 + 6; y++) {
      for (let x = x0 - 3; x <= x1 + 6; x++) {
        if (Math.hypot((x - (hv.x + 2)) / 14, (y - (y1 + 3)) / 3.2) < 1 && bayer(x, y) < 0.72) setBase(x, y, 2);
      }
    }
    // Wooden stand legs
    for (const lx of [x0 + 2, x1 - 4]) {
      for (let y = y1 - 2; y <= y1 + 4; y++) {
        setBase(lx, y, 2); setBase(lx + 1, y, 1); setBase(lx + 2, y, 2);
      }
    }
    // Stacked slatted hive supers
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const isBorder = x === x0 || x === x1 || y === y0 || y === y1;
        const slatLine = (y - y0) % 7 === 0;
        const isSideShade = x > hv.x + 4;
        if (isBorder || slatLine) { setBase(x, y, 2); continue; }
        // Dark entrance slot at lower box
        if (y >= y1 - 5 && y <= y1 - 3 && Math.abs(x - hv.x) < 6) {
          setBase(x, y, 2);
          continue;
        }
        setBase(x, y, isSideShade && bayer(x, y) < 0.42 ? 2 : 1);
      }
    }
    // Overhanging pitched roof lid
    for (let y = y0 - 5; y <= y0 + 1; y++) {
      const ov = y < y0 - 2 ? 4 : 3;
      for (let x = x0 - ov; x <= x1 + ov; x++) {
        const b = y === y0 - 5 || y === y0 + 1 || x === x0 - ov || x === x1 + ov;
        setBase(x, y, b ? 2 : (x > hv.x + 2 || y > y0 - 2) && bayer(x, y) < 0.55 ? 2 : 1);
      }
    }
  }

  function drawBee(cx, cy, wingUp) {
    const x = Math.round(cx), y = Math.round(cy);
    plot(x - 1, y - (wingUp ? 2 : 1), WHITE);
    plot(x + 1, y - (wingUp ? 2 : 1), WHITE);
    plot(x - 2, y, BLACK);
    plot(x - 1, y, BLACK);
    plot(x, y, WHITE);
    plot(x + 1, y, BLACK);
    plot(x + 2, y, BLACK);
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const phase = (t / 48) * Math.PI * 2;
    // Gentle sunlit ray shimmer radiating from the upper-left sun
    for (let r = 0; r < 6; r++) {
      const ang = r * (Math.PI * 2 / 6) + phase * 0.25;
      for (let d = 13; d <= 20; d++) {
        const rx = Math.round(36 + Math.cos(ang) * d);
        const ry = Math.round(35 + Math.sin(ang) * d);
        if (rx > 21 && ry > 21 && rx < 135 && ry < 76) plot(rx, ry, WHITE);
      }
    }

    // Dappled drifting sunlight spots softly breathing over the hillside grass
    for (let i = 0; i < 4; i++) {
      const cx = 42 + i * 24 + Math.sin(phase + i * 1.4) * 5;
      const cy = 104 + (i % 2) * 14;
      const rad = 5 + Math.sin(phase * 2 + i) * 1.5;
      for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
        for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
          if (Math.hypot((x - cx) / rad, (y - cy) / (rad * 0.55)) < 1) {
            const idx = y * N + x;
            if (buf[idx] === BLACK && bayer(x, y) < 0.26) buf[idx] = WHITE;
          }
        }
      }
    }

    // Four honeybees fluttering gracefully between beehives and apple trees
    const paths = [
      [60, 88, 12, 7, 0.0, 1],
      [96, 86, 13, 8, 2.1, -1],
      [79, 98, 18, 6, 4.0, 1],
      [48, 80, 9, 5, 1.1, 2]
    ];
    for (const [cx, cy, ax, ay, lag, dir] of paths) {
      const a = phase * dir + lag;
      const bx = cx + Math.sin(a) * ax;
      const by = cy + Math.sin(a * 2) * ay;
      // Sparkling flight mote trailing behind each bee
      const tx = cx + Math.sin(a - 0.35 * dir) * ax;
      const ty = cy + Math.sin((a - 0.35 * dir) * 2) * ay;
      plot(tx, ty, WHITE);
      plot(tx + 1, ty, BLACK);
      drawBee(bx, by, (t + Math.floor(lag * 3)) % 2 === 0);
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_beehive_orchard_mono;
},
function(){
const tabletop_shuffleboard_mono = (() => {
  // 卓上シャッフルボードの滑走　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Isometric elongated wooden shuffleboard lane from lower-left (u=0) to upper-right (u=1)
  function boardPt(u, v, z = 0) {
    // u: 0 (front-left) -> 1 (back-right), v: -1 (top-left rail) -> +1 (bottom-right rail)
    const x = 44 + u * 68 + v * 28;
    const y = 104 - u * 62 + v * 17 - z;
    return [x, y];
  }

  const outerDeck = [boardPt(0, -1, 0), boardPt(1, -1, 0), boardPt(1, 1, 0), boardPt(0, 1, 0)];
  const railLeftTop = [boardPt(0, -1, 6), boardPt(1, -1, 6), boardPt(1, -0.78, 6), boardPt(0, -0.78, 6)];
  const railRightTop = [boardPt(0, 0.78, 6), boardPt(1, 0.78, 6), boardPt(1, 1, 6), boardPt(0, 1, 6)];
  const railFrontTop = [boardPt(0, -1, 6), boardPt(0, 1, 6), boardPt(0.08, 1, 6), boardPt(0.08, -1, 6)];
  const railBackTop = [boardPt(0.92, -1, 6), boardPt(1, -1, 6), boardPt(1, 1, 6), boardPt(0.92, 1, 6)];
  const laneTop = [boardPt(0.08, -0.72, 2), boardPt(0.92, -0.72, 2), boardPt(0.92, 0.72, 2), boardPt(0.08, 0.72, 2)];

  const sideRight = [boardPt(0, 1, 6), boardPt(1, 1, 6), boardPt(1, 1, -12), boardPt(0, 1, -12)];
  const sideFront = [boardPt(0, -1, 6), boardPt(0, 1, 6), boardPt(0, 1, -12), boardPt(0, -1, -12)];
  const innerRailLeftWall = [boardPt(0.08, -0.78, 6), boardPt(0.92, -0.78, 6), boardPt(0.92, -0.78, 2), boardPt(0.08, -0.78, 2)];
  const innerRailBackWall = [boardPt(0.92, -0.78, 6), boardPt(0.92, 0.78, 6), boardPt(0.92, 0.78, 2), boardPt(0.92, -0.78, 2)];

  function mapToLane(x, y) {
    // Inverse transform from screen (x, y) to (u, v) on z=2 plane
    const dx = x - 44, dy = y - 102;
    const det = 68 * 17 - 28 * (-62);
    const u = (dx * 17 - 28 * dy) / det;
    const v = (68 * dy - (-62) * dx) / det;
    return [u, v];
  }

  for (let y = 14; y <= 142; y++) {
    for (let x = 10; x <= 148; x++) {
      // Fast coarse reject outside board bounding envelope
      const approxU = (x - 44 + (104 - y)) * 0.008;
      if (approxU < -0.5 || approxU > 1.7) continue;
      // Lower cabinet wooden base sides
      const dSR = y >= 48 ? polySdf(x, y, sideRight) : -1;
      const dSF = y >= 80 && x <= 78 ? polySdf(x, y, sideFront) : -1;
      const dLT = y <= 116 ? polySdf(x, y, laneTop) : -1;
      const dRL = y <= 104 ? polySdf(x, y, railLeftTop) : -1;
      const dRR = y >= 46 ? polySdf(x, y, railRightTop) : -1;
      const dRF = y >= 76 && x <= 82 ? polySdf(x, y, railFrontTop) : -1;
      const dRB = y <= 62 && x >= 76 ? polySdf(x, y, railBackTop) : -1;
      const dIW1 = y <= 104 ? polySdf(x, y, innerRailLeftWall) : -1;
      const dIW2 = y <= 64 && x >= 76 ? polySdf(x, y, innerRailBackWall) : -1;

      if (dSR >= 0) {
        if (dSR < 2.6) { setBase(x, y, 2); continue; }
        // Rich dark mahogany side with woodgrain diagonal hatching
        const grain = ((x * 0.65 + y) % 5) < 1.2 ? 0.25 : 0;
        const dens = 0.68 + grain + (dSR < 6 ? -0.14 : 0);
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      } else if (dSF >= 0) {
        if (dSF < 2.6) { setBase(x, y, 2); continue; }
        const grain = ((x - y * 0.7 + 200) % 5) < 1.2 ? 0.22 : 0;
        const dens = 0.52 + grain;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }

      if (dIW1 >= 0 || dIW2 >= 0) {
        const edge = Math.min(Math.abs(dIW1), Math.abs(dIW2));
        setBase(x, y, edge < 1.4 || bayer(x, y) < 0.74 ? 2 : 1);
      }

      // Glossy maple playing deck
      if (dLT >= 0) {
        const [u, v] = mapToLane(x, y);
        if (dLT < 1.8) { setBase(x, y, 2); continue; }
        // Scoring zone banded stripes near back-right end (no text!)
        let dens = 0.06 + Math.abs(Math.sin((v * 5.2 + Math.sin(u * 6) * 0.14))) * 0.07;
        // Polished maple lengthwise grain lines
        if (Math.abs((v * 14 + 30) % 1 - 0.5) < 0.06 && (Math.floor(u * 18) % 3 !== 0)) dens += 0.18;
        // Subtle engraved scoring lines (1, 2, 3 stripes)
        if (Math.abs(u - 0.58) < 0.015 || Math.abs(u - 0.72) < 0.015 || Math.abs(u - 0.84) < 0.015) {
          dens = 0.92;
        } else if (u > 0.72 && u < 0.84) {
          dens += 0.14; // mid scoring band tone
        } else if (u > 0.84) {
          dens += 0.28; // top scoring zone tone
        } else if (Math.abs(u - 0.22) < 0.012) {
          dens = 0.78; // foul line
        }
        // Darkened gutter margin shadow
        if (Math.abs(v) > 0.64) dens = 0.86;
        // Diagonal glossy sheen stripe across maple
        if (Math.abs(u + v * 0.45 - 0.42) < 0.06 && dens < 0.5) dens = 0.0;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }

      // Top raised bevel rails
      const dAnyRail = Math.max(dRL, dRR, dRF, dRB);
      if (dAnyRail >= 0) {
        if (dAnyRail < 2.1) { setBase(x, y, 2); continue; }
        const litTop = dRL >= 0 || dRF >= 0;
        let dens = litTop ? 0.28 : 0.42;
        if (Math.abs((x * 0.5 + y * 0.55) % 6) < 1) dens += 0.22;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
  }

  function drawPuck(u, v, isDarkCap) {
    const [cx, cy] = boardPt(u, v, 3.6);
    const rx = 11.2, ry = 7.4, h = 6;
    // Contact shadow offset down-right
    for (let y = Math.floor(cy - ry + 2); y <= Math.ceil(cy + ry + 5); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx + 5); x++) {
        if (Math.hypot((x - (cx + 2.5)) / rx, (y - (cy + 3.2)) / ry) <= 1 && bayer(x, y) < 0.55) {
          plot(x, y, BLACK);
        }
      }
    }
    // Chrome cylindrical side skirt
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry + h); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dBot = Math.hypot((x - cx) / rx, (y - (cy + h - 2)) / ry);
        const dTop = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (dTop > 1.0 && dBot > 1.0 && !(Math.abs(x - cx) <= rx && y >= cy && y <= cy + h - 2)) continue;
        // Side wall
        if (dTop > 1.0 || y > cy) {
          const edgeSide = Math.abs(Math.abs(x - cx) - rx) < 1.8 || dBot > 0.84;
          if (edgeSide) { plot(x, y, BLACK); continue; }
          if (dTop > 0.96) {
            const su = (x - cx) / rx;
            plot(x, y, su < -0.25 && su > -0.65 ? WHITE : bayer(x, y) < 0.45 + su * 0.3 ? BLACK : WHITE);
            continue;
          }
        }
        // Top beveled chrome rim & colored enamel cap
        if (dTop <= 1.0) {
          if (dTop > 0.83) { plot(x, y, BLACK); continue; }
          if (dTop > 0.65) {
            // Bright shiny metal bevel
            plot(x, y, (x - cx) + (y - cy) > 4 ? (bayer(x, y) < 0.35 ? BLACK : WHITE) : WHITE);
            continue;
          }
          // Enamel center cap
          if (isDarkCap) {
            const glint = (x - cx) < -1.5 && (y - cy) < -1.0;
            plot(x, y, glint ? WHITE : bayer(x, y) < 0.82 ? BLACK : WHITE);
          } else {
            const lit = -(x - cx) * 0.08 - (y - cy) * 0.08;
            plot(x, y, bayer(x, y) < clamp(0.28 - lit, 0.06, 0.55) ? BLACK : WHITE);
          }
        }
      }
    }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Smooth deceleration slide for the bright foreground puck (stops cleanly before scoring zone)
    let puckU = 0.20;
    let speed = 0;
    if (t < 24) {
      const f = t / 24;
      const ease = 1 - Math.pow(1 - f, 3);
      puckU = 0.16 + ease * 0.36;
      speed = (1 - f) * (1 - f);
    } else if (t < 38) {
      puckU = 0.52 + Math.sin((t - 24) * 0.7) * 0.004 * Math.exp(-(t - 24) * 0.28);
      speed = 0;
    } else {
      const f = (t - 38) / 10;
      const ease = f * f * (3 - 2 * f);
      puckU = 0.52 - ease * 0.36;
    }

    // Crisp sliding motion lines behind moving puck
    if (speed > 0.15) {
      for (let k = 0; k < 3; k++) {
        const len = 0.08 + speed * 0.14;
        const vOff = -0.3 + k * 0.3;
        for (let s = 0; s < 10; s++) {
          const su = puckU - 0.08 - (s / 10) * len;
          if (su < 0.10) continue;
          const [lx, ly] = boardPt(su, vOff, 2.5);
          plot(lx, ly, s % 2 === 0 ? WHITE : BLACK);
        }
      }
    }

    // Resting dark puck in upper scoring zone + foreground sliding light puck (generous spacing)
    drawPuck(0.80, -0.26, true);
    drawPuck(puckU, 0.20, false);

    // Crisp stop sparkle right as puck settles short of the scoring line!
    if (t >= 23 && t <= 33) {
      const p = Math.sin(((t - 23) / 10) * Math.PI);
      const r = Math.round(p * 6);
      const [sx, sy] = boardPt(0.52, 0.20, 10);
      for (let i = -r - 1; i <= r + 1; i++) { plot(sx + 8 + i, sy - 6, BLACK); plot(sx + 8, sy - 6 + i, BLACK); }
      for (let i = -r; i <= r; i++) { plot(sx + 8 + i, sy - 6, WHITE); plot(sx + 8, sy - 6 + i, WHITE); }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tabletop_shuffleboard_mono;
},
function(){
const wooden_salad_tongs_pair_mono = (() => {
  // 木製オリーブのサラダサーバー　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Olive wood flowing grain shader in local utensil coordinates (lx, ly)
  function woodShade(lx, ly, hw, bowlDepth, isHandle, glintPos) {
    const u = lx / Math.max(1, hw);
    // Flowing organic olive-wood grain rings
    const ring = Math.sin(u * 4.5 + Math.sin(ly * 0.085) * 1.6 + ly * 0.02);
    const fineGrain = Math.sin(lx * 0.9 + Math.sin(ly * 0.14) * 1.1) > 0.65 ? 0.22 : 0;
    let dens = 0.26 + Math.max(0, u + 0.15) * 0.34 + (ring > 0.35 ? 0.24 : 0) + fineGrain;
    if (bowlDepth > 0) {
      // Deeply carved concave spoon bowl shading (shadow left-top inside, bright lip rim!)
      dens += (1 - Math.abs(u + 0.28)) * bowlDepth * 0.36;
      if (u < -0.58) dens = 0.05;
    } else if (isHandle) {
      if (u < -0.35 && u > -0.78) dens = 0.06; // crisp rounded shaft highlight
    }
    // Sweeping specular wood polish sheen gliding down length
    const distGlint = Math.abs((ly + 30) / 110 - glintPos);
    if (distGlint < 0.08 && u < 0.15) dens -= 0.28;
    return bayer(Math.round(lx + 100), Math.round(ly + 100)) < clamp(dens, 0, 1) ? BLACK : WHITE;
  }

  // Draw one rotated olive-wood utensil centered around pivot (78, 86)
  function drawServer(ang, isFork, glintPos) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = 78, py = 86;

    // Fast rotated bounding scan in screen coords
    const lxMin = -20, lxMax = 20, lyMin = -68, lyMax = 56;
    for (let ly = lyMin; ly <= lyMax; ly++) {
      let hw = 0;
      const inHead = ly < -8;
      if (inHead) {
        const ht = (ly + 38) / 30;
        if (Math.abs(ht) > 1.0) continue;
        const shape = Math.sqrt(Math.max(0, 1 - ht * ht));
        hw = !isFork
          ? 18.5 * shape * (ht < 0 ? 0.96 : 0.85 + (1 - ht) * 0.15)
          : 18.0 * (ht > 0.2 ? Math.pow(1 - (ht - 0.2) / 0.8, 0.55) : 0.92 + 0.08 * Math.cos(ht * 1.5));
      } else {
        const nt = (ly + 8) / 64;
        hw = 5.4 + nt * 3.8;
        if (ly > 47) {
          const cap = (ly - 47) / 9;
          if (cap > 1) continue;
          hw *= Math.sqrt(Math.max(0, 1 - cap * cap));
        }
      }
      if (hw < 0.5) continue;
      const bound = Math.ceil(hw + 1);
      for (let lx = Math.max(lxMin, -bound); lx <= Math.min(lxMax, bound); lx += 0.72) {
        const sx = Math.round(px + lx * ca - ly * sa);
        const sy = Math.round(py + lx * sa + ly * ca);
        if (sx < 4 || sy < 4 || sx >= N - 4 || sy >= N - 4) continue;

        let bowl = 0;
        if (isFork && ly < -39) {
          const ax = Math.abs(lx);
          if (ly < -66) continue;
          const slotX = Math.abs(ax - 6.8);
          if (slotX < 2.6 && ly < -41) continue; // crisp open gaps between 3 wooden prongs
          const centerTip = ax < 4.5 && ly < -65 + (ax / 4.2) * (ax / 4.2) * 5;
          const sideTip = ax >= 4.5 && ly < -63 + ((ax - 11.4) / 5.2) * ((ax - 11.4) / 5.2) * 6;
          if (centerTip || sideTip || ax > hw) continue;
          if (slotX < 4.2 && ly < -40) { buf[sy * N + sx] = BLACK; continue; }
          if (Math.abs(ax - 11.4) > 3.6 && ax > 10 && ly < -52) { buf[sy * N + sx] = BLACK; continue; }
        } else if (!inHead) {
          const hd = Math.hypot(lx, ly - 44);
          if (hd < 2.0) continue;
          if (hd < 2.9) { buf[sy * N + sx] = BLACK; continue; }
        } else if (!isFork) {
          bowl = Math.max(0, 1 - Math.hypot(lx / (hw * 0.82), (ly + 39) / 24));
        }

        const ax = Math.abs(lx);
        if (ax > hw) continue;
        if (hw - ax < 2.5 || (ly < -64 && !isFork) || ly > 53.5) {
          buf[sy * N + sx] = BLACK;
          continue;
        }
        if (!isFork && bowl > 0.05 && bowl < 0.16 && ly < -18) {
          buf[sy * N + sx] = BLACK;
          continue;
        }
        buf[sy * N + sx] = woodShade(lx, ly, hw, bowl, !inHead, glintPos);
      }
    }
  }

  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / 48) * Math.PI * 2;
    const scissor = Math.sin(phase) * 0.11; // ~6.3° gentle opening/closing
    const glint = (t / 48);

    // Draw fork behind slightly, spoon in front (crossed cleanly in an X!)
    drawServer(0.46 + scissor, true, (glint + 0.5) % 1);
    drawServer(-0.46 - scissor, false, glint);

    // Woven hemp tie wrap binding the crossing pivot (x:78, y:86)
    for (let y = 78; y <= 94; y++) {
      for (let x = 67; x <= 89; x++) {
        const u = (x - 78) / 9.5;
        const v = (y - 86) / 6.5;
        if (Math.abs(u) > 1.0 || Math.abs(v) > 1.0 - u * u * 0.1) continue;
        if (Math.abs(u) > 0.8 || Math.abs(v) > 0.78) { plot(x, y, BLACK); continue; }
        // Diagonal coiled twine bands
        const strand = ((y - 78) + Math.round(x * 0.35)) % 4 === 0;
        plot(x, y, strand || bayer(x, y) < 0.35 + u * 0.25 ? BLACK : WHITE);
      }
    }

    // Subtle olive-wood polished specular sparkles dancing along rim of spoon & tines
    for (const [cx, cy, lag] of [[44, 48, 0], [108, 42, 24]]) {
      const p = (Math.sin(((t + lag) / 48) * Math.PI * 2) + 1) * 0.5;
      if (p < 0.62) continue;
      const r = Math.round((p - 0.62) * 14);
      const sx = cx + Math.round(Math.sin(phase) * (cx < 78 ? 4 : -4));
      for (let i = -r - 1; i <= r + 1; i++) { plot(sx + i, cy, BLACK); plot(sx, cy + i, BLACK); }
      for (let i = -r; i <= r; i++) { plot(sx + i, cy, WHITE); plot(sx, cy + i, WHITE); }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_salad_tongs_pair_mono;
},
function(){
const amber_fossil_sprite_mono = (() => {
  // 琥珀の翼を持つ小さな古代精霊　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  function rotPt(x, y, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  function drawWing(basePts, cx, cy, flapAng, dir, isLower) {
    const pts = basePts.map(p => rotPt(p[0], p[1], cx, cy, flapAng * dir));
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
    }
    const tip = pts[2], mid = pts[1], bot = pts[3];
    const m1x = (mid[0] + tip[0]) * 0.5, m1y = (mid[1] + tip[1]) * 0.5;
    const m2x = (bot[0] + tip[0]) * 0.5, m2y = (bot[1] + tip[1]) * 0.5;
    const cmx = (cx + tip[0]) * 0.5, cmy = (cy + tip[1]) * 0.5;
    const invLen = 1 / (isLower ? 32 : 46);
    const ix0 = Math.max(4, Math.floor(x0)), ix1 = Math.min(N - 5, Math.ceil(x1));
    const iy0 = Math.max(4, Math.floor(y0)), iy1 = Math.min(N - 5, Math.ceil(y1));
    const nPts = pts.length;
    for (let y = iy0; y <= iy1; y++) {
      // Scanline x-interval intersection for crisp O(width) polygon fill!
      let minX = N, maxX = -1;
      for (let i = 0, j = nPts - 1; i < nPts; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          const xi = pts[i][0] + (pts[j][0] - pts[i][0]) * (y - yi) / (yj - yi);
          if (xi < minX) minX = xi;
          if (xi > maxX) maxX = xi;
        }
      }
      if (maxX < minX) continue;
      const sx0 = Math.max(ix0, Math.floor(minX)), sx1 = Math.min(ix1, Math.ceil(maxX));
      for (let x = sx0; x <= sx1; x++) {
        let minD = 99;
        for (let i = 0, j = nPts - 1; i < nPts; j = i++) {
          const sd = distSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
          if (sd < minD) minD = sd;
        }
        if (minD < 2.5) { buf[y * N + x] = BLACK; continue; }
        if (distSeg(x, y, cx, cy, tip[0], tip[1]) < 1.1 ||
            distSeg(x, y, cx, cy, m1x, m1y) < 1.1 ||
            distSeg(x, y, cx, cy, m2x, m2y) < 1.1 ||
            distSeg(x, y, cmx, cmy, mid[0], mid[1]) < 1.1 ||
            distSeg(x, y, cmx, cmy, bot[0], bot[1]) < 1.1) {
          buf[y * N + x] = BLACK;
          continue;
        }
        const frac = clamp(Math.hypot(x - cx, y - cy) * invLen, 0, 1);
        let dens = (isLower ? 0.16 : 0.10) + frac * 0.42;
        if (frac < 0.35) dens = 0.04;
        if ((x + y) % 5 === 0 && frac > 0.55) dens += 0.15;
        buf[y * N + x] = bayer(x, y) < clamp(dens, 0, 1) ? BLACK : WHITE;
      }
    }
  }

  function renderFrame(t) {
    buf.fill(0);
    const phase = (t / 48) * Math.PI * 2;
    const bob = Math.sin(phase) * 5.2;
    const flapUp = Math.sin(phase * 3) * 0.22;
    const flapLo = Math.sin(phase * 3 - 0.8) * 0.20;
    const cy = 74 + bob;
    const blink = (t >= 34 && t <= 37);

    // 4 delicate translucent amber fossil wings flanking central orb
    for (const dir of [-1, 1]) {
      const rootX = 78 + dir * 18;
      const upWing = [
        [rootX, cy - 6],
        [78 + dir * 48, cy - 28],
        [78 + dir * 64, cy - 12],
        [78 + dir * 56, cy + 7],
        [rootX + dir * 6, cy + 8]
      ];
      const loWing = [
        [rootX, cy + 6],
        [78 + dir * 51, cy + 12],
        [78 + dir * 54, cy + 29],
        [78 + dir * 32, cy + 27],
        [rootX + dir * 2, cy + 15]
      ];
      drawWing(loWing, rootX, cy + 8, flapLo, dir, true);
      drawWing(upWing, rootX, cy - 2, flapUp, dir, false);
    }

    // Tiny ancient crown/antennae buds atop head
    for (const dir of [-1, 1]) {
      const ax = 78 + dir * 11, ay = cy - 25;
      const tx = 78 + dir * 17, ty = cy - 35 + Math.sin(phase * 2) * 1.5;
      for (let i = 0; i <= 12; i++) {
        const f = i / 12;
        disc(ax + (tx - ax) * f, ay + (ty - ay) * f, 1.5, BLACK);
      }
      disc(tx, ty, 3.2, BLACK);
      disc(tx - 0.6, ty - 0.6, 1.5, WHITE);
    }

    // Cute floating amber stubby feet under the orb
    for (const dir of [-1, 1]) {
      const fx = 78 + dir * 11, fy = cy + 29 + Math.sin(phase * 2 + dir) * 1.5;
      disc(fx, fy, 4.6, BLACK);
      disc(fx - 0.8, fy - 0.8, 2.3, WHITE);
    }

    // Central translucent jewel-like amber sphere body
    const rx = 28.5, ry = 27.5;
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(78 - rx - 2); x <= Math.ceil(78 + rx + 2); x++) {
        const u = (x - 78) / rx;
        const v = (y - cy) / ry;
        const r = Math.hypot(u, v);
        if (r > 1.03) continue;
        if (r > 0.90) { plot(x, y, BLACK); continue; }
        // Luminous glassy amber lighting: bright inner heart & crisp specular top-left arc
        const lit = -0.45 * u - 0.55 * v + 0.5 * Math.sqrt(Math.max(0, 1 - r * r));
        let dens = 0.42 - lit * 0.52;
        // Glowing golden core around face
        if (r < 0.52) dens = Math.min(dens, 0.08);
        // Dark crisp inner refraction shadow along lower-right belly crescent
        if (r > 0.62 && v > 0.15) dens += (r - 0.62) * 1.25;
        // Crisp white jewel specular crescent upper-left
        if (u < -0.25 && v < -0.2 && r > 0.56 && r < 0.78) dens = 0.0;
        // Subtle fossilized spiral fern curl motif near forehead/temple edge
        if (u > 0.45 && v < -0.15 && Math.abs(Math.hypot(u - 0.55, v + 0.35) - 0.18) < 0.05) dens = 0.85;
        plot(x, y, bayer(x, y) < clamp(dens, 0, 1) ? BLACK : WHITE);
      }
    }

    // Sweet expressive ancient sprite eyes, cheeks, and happy smile
    for (const dir of [-1, 1]) {
      const ex = 78 + dir * 10.5;
      const ey = cy - 1;
      if (blink) {
        for (let i = -3; i <= 3; i++) { plot(ex + i, ey + 1, BLACK); plot(ex + i, ey + 2, BLACK); }
      } else {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.hypot(dx / 3.1, dy / 4.2) <= 1.0) plot(ex + dx, ey + dy, BLACK);
          }
        }
        plot(ex - 1, ey - 2, WHITE);
        plot(ex, ey - 2, WHITE);
        plot(ex - 1, ey - 1, WHITE);
        plot(ex + 1, ey + 2, WHITE);
      }
      // Subtle stippled rosy cheek pads
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx / 3.2, dy / 2.2) <= 1 && ((dx + dy) & 1) === 0) {
            plot(ex + dir * 4.5 + dx, ey + 6.5 + dy, BLACK);
          }
        }
      }
    }
    // Cheerful little w-mouth
    for (let i = -4; i <= 4; i++) {
      const my = cy + 6 + (Math.abs(i) === 2 || Math.abs(i) === 1 ? 2 : Math.abs(i) === 0 ? 1 : 0);
      plot(78 + i, my, BLACK);
      plot(78 + i, my + 1, BLACK);
    }

    // Falling golden amber pollen motes drifting downward beneath sprite
    for (let i = 0; i < 6; i++) {
      const cyc = ((t + i * 8) % 48) / 48;
      const mx = 52 + ((i * 19) % 54) + Math.sin(cyc * Math.PI * 2 + i) * 6;
      const my = cy + 28 + cyc * 34;
      if (my > 144) continue;
      if (cyc < 0.7) {
        plot(mx, my, BLACK);
        plot(mx - 1, my, BLACK); plot(mx + 1, my, BLACK);
        plot(mx, my - 1, BLACK); plot(mx, my + 1, BLACK);
        plot(mx, my, WHITE);
      } else {
        plot(mx, my, WHITE);
        plot(mx + 1, my, BLACK);
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_fossil_sprite_mono;
},
function(){
const brass_astrolabe_pendant_mono = (() => {
  // 精密な目盛りの真鍮星盤飾り　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  const cx = 78, cy = 85;
  const R_OUT = 54, R_RIM = 43, R_INNER = 39;

  // Bake static antique brass suspension throne, bail ring, degree rim, and tympanum plate
  // 1) Top ornate suspension ring & throne bracket (y: 12..34)
  for (let y = 12; y <= 36; y++) {
    for (let x = 60; x <= 96; x++) {
      // Bail ring circle
      const rRing = Math.hypot((x - cx) / 9.2, (y - 20.5) / 8.8);
      if (rRing <= 1.0 && rRing >= 0.52) {
        if (rRing > 0.85 || rRing < 0.65) setBase(x, y, 2);
        else setBase(x, y, x < cx && y < 22 ? 1 : bayer(x, y) < 0.5 ? 2 : 1);
        continue;
      }
      // Ornate triangular throne neck connecting ring to astrolabe rim
      const dy = y - 24;
      if (dy >= 0 && dy <= 11) {
        const hw = 5.5 + dy * 1.15;
        const ax = Math.abs(x - cx);
        if (ax <= hw) {
          if (ax > hw - 2.3 || dy < 1.8) setBase(x, y, 2);
          else setBase(x, y, x < cx - 1 ? 1 : bayer(x, y) < 0.45 + (ax / hw) * 0.3 ? 2 : 1);
        }
      }
    }
  }

  // 2) Main circular graduated brass astrolabe body (mater & engraved tympanum)
  for (let y = cy - R_OUT - 2; y <= cy + R_OUT + 2; y++) {
    for (let x = cx - R_OUT - 2; x <= cx + R_OUT + 2; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > R_OUT + 0.5) continue;

      const ang = Math.atan2(dy, dx);
      // Outer heavy engraved brass bevel contour
      if (r > R_OUT - 2.8) { setBase(x, y, 2); continue; }
      if (r > R_OUT - 5.0) {
        // Sunlit top-left outer metallic highlight rim
        const rimLit = (-dx - dy) / (R_OUT * 1.41);
        setBase(x, y, rimLit > 0.05 ? 1 : bayer(x, y) < 0.35 - rimLit * 0.3 ? 2 : 1);
        continue;
      }
      if (r > R_RIM + 0.5 && r <= R_OUT - 5.0) {
        // Precision graduated degree tick marks around the entire 360° brass ring!
        const deg = ((ang * 180 / Math.PI) + 360) % 360;
        const isMajor = Math.abs(((deg + 15) % 30) - 15) < 1.6;
        const isMinor = Math.abs(((deg + 5) % 10) - 5) < 1.5;
        if (isMajor && r > R_RIM + 1.0) { setBase(x, y, 2); continue; }
        if (isMinor && r > R_RIM + 3.0) { setBase(x, y, 2); continue; }
        const lit = (-dx * 0.55 - dy * 0.65) / R_OUT;
        const dens = clamp(0.32 - lit * 0.28, 0.06, 0.62);
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
        continue;
      }
      if (r > R_INNER) { setBase(x, y, 2); continue; }

      // Recessed dark antique celestial tympanum plate with engraved altitude/meridian arcs
      let dens = 0.62 + (dx * 0.4 + dy * 0.5) / R_INNER * 0.24;
      // Engraved concentric almucantar & ecliptic circles
      const dTrop1 = Math.abs(r - 17.5);
      const dTrop2 = Math.abs(r - 29.0);
      const dOff1 = Math.abs(Math.hypot(dx, dy - 10) - 24);
      const dOff2 = Math.abs(Math.hypot(dx, dy + 8) - 28);
      const dCross = Math.min(Math.abs(dx), Math.abs(dy));
      if (dTrop1 < 0.8 || dTrop2 < 0.8 || dOff1 < 0.7 || dOff2 < 0.7 || dCross < 0.7) {
        setBase(x, y, 1); // crisp fine pale engraved lines on dark dial face
        continue;
      }
      if ((x + y) % 5 === 0 && dens > 0.58) dens += 0.14;
      setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
    }
  }

  // Tiny engraved star rivet bosses at cardinal compass points on outer edge
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5;
    const rx = Math.round(cx + Math.cos(a) * (R_OUT - 3.6));
    const ry = Math.round(cy + Math.sin(a) * (R_OUT - 3.6));
    setBase(rx, ry, 1);
  }

  // Rotating openworked brass filigree rete (off-center ecliptic ring + 4 curved star pointers + central boss)
  function drawRete(rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = cy - R_INNER; y <= cy + R_INNER; y++) {
      for (let x = cx - R_INNER; x <= cx + R_INNER; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R_INNER - 0.8) continue;

        // Transform into rotating rete local frame
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;

        // Offset pierced ecliptic zodiac circle inside rete
        const dEcl = Math.abs(Math.hypot(lx - 7, ly + 4) - 22.5);
        // Crossbar struts
        const dBarH = Math.abs(ly) < 2.2 && r < R_INNER - 3;
        const dBarV = Math.abs(lx) < 2.2 && r < R_INNER - 3;
        // 4 curved ornamental star-pointer blades radiating cleanly
        const ang = Math.atan2(ly, lx);
        const starDist = Math.abs(Math.sin(ang * 2 + r * 0.032)) * r;
        const isStar = r > 8 && r < 34 && starDist < 3.6 * (1 - r / 42);
        // Diamond star tips
        let isTip = false;
        for (let k = 0; k < 6; k++) {
          const ka = k * (Math.PI / 3);
          const tr = k % 2 === 0 ? 31 : 23;
          const tx = Math.cos(ka) * tr, ty = Math.sin(ka) * tr;
          if (Math.abs(lx - tx) + Math.abs(ly - ty) < 3.5) isTip = true;
        }
        // Central pivot ring
        const isHub = r < 9.5;
        const isReteMetal = dEcl < 2.9 || dBarH || dBarV || isStar || isTip || isHub;
        if (!isReteMetal) continue;

        // Bold ink outer outline on filigree metalwork so brass gleams crisply against dark sky dial!
        const isEdge = (dEcl >= 1.7 && dEcl < 2.9) ||
                       (dBarH && Math.abs(ly) >= 1.2) ||
                       (dBarV && Math.abs(lx) >= 1.2) ||
                       (isHub && r >= 6.8 && r < 9.5);
        if (isEdge) { plot(x, y, BLACK); continue; }

        if (isHub) {
          // Polished central pivot jewel & brass nut
          if (r < 4.0) {
            plot(x, y, (dx < 0 && dy < 0) ? WHITE : BLACK);
          } else {
            plot(x, y, dx + dy < 2 ? WHITE : bayer(x, y) < 0.35 ? BLACK : WHITE);
          }
          continue;
        }
        // Gilded bright brass sheen on face of filigree arms
        const metalLit = (-dx - dy) / 50;
        plot(x, y, metalLit > -0.15 ? WHITE : bayer(x, y) < 0.28 ? BLACK : WHITE);
      }
    }
  }

  function sparkle(sx, sy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { plot(sx + i, sy, BLACK); plot(sx, sy + i, BLACK); }
    for (let i = -r; i <= r; i++) { plot(sx + i, sy, WHITE); plot(sx, sy + i, WHITE); }
    if (r >= 3) { plot(sx - 1, sy - 1, WHITE); plot(sx + 1, sy + 1, WHITE); }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const rot = (t / 48) * Math.PI * 2;
    drawRete(rot);

    // Sparkling star-pointer tips catching light as the brass rete slowly turns
    for (let k = 0; k < 3; k++) {
      const ka = rot + k * (Math.PI * 2 / 3);
      const sx = Math.round(cx + Math.cos(ka) * 31);
      const sy = Math.round(cy + Math.sin(ka) * 31);
      const p = (Math.sin((t / 48) * Math.PI * 2 * 2 + k * 2.1) + 1) * 0.5;
      if (p > 0.55) sparkle(sx, sy, Math.round((p - 0.55) * 11));
    }

    // Subtle brass rim glint sliding around top-left bevel
    const rimAng = -2.3 + Math.sin(rot) * 0.4;
    sparkle(Math.round(cx + Math.cos(rimAng) * 48), Math.round(cy + Math.sin(rimAng) * 48), 3);
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_astrolabe_pendant_mono;
},
function(){
const heron_fountain_glass_mono = (() => {
  // 水圧で吹き上がるヘロンの噴水　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }

  // Bake engraved wooden/brass supporting frame, pedestal base, and vertical side posts
  // Stepped wide pedestal foot (y: 129..140)
  for (let y = 128; y <= 140; y++) {
    const hw = y < 133 ? 40 : 45;
    for (let x = 78 - hw; x <= 78 + hw; x++) {
      const b = y === 128 || y === 140 || y === 133 || Math.abs(x - 78) > hw - 3;
      if (b) setBase(x, y, 2);
      else setBase(x, y, (x > 90 || y > 136) && bayer(x, y) < 0.72 ? 2 : (x < 68 && y < 132 ? 1 : bayer(x, y) < 0.42 ? 2 : 1));
    }
  }
  // Two vertical turned brass/wood support columns flanking the glass vessels
  for (const colX of [48, 108]) {
    for (let y = 52; y <= 128; y++) {
      const hw = (Math.abs(y - 53) < 3 || Math.abs(y - 88) < 2 || Math.abs(y - 122) < 3) ? 4.2 : 2.8;
      for (let x = Math.floor(colX - hw); x <= Math.ceil(colX + hw); x++) {
        const edge = Math.abs(x - colX) > hw - 1.2;
        setBase(x, y, edge ? 2 : (x < colX ? 1 : bayer(x, y) < 0.58 ? 2 : 1));
      }
    }
    // Cross-bracket shelf clamping middle and bottom glass vessels
    for (const sy of [60, 95]) {
      for (let x = 48; x <= 108; x++) {
        if (Math.abs(x - 78) < 16) continue;
        setBase(x, sy, 2); setBase(x, sy + 1, 1); setBase(x, sy + 2, 2);
      }
    }
  }

  // Helper to draw a sculpted glass spherical bulb with liquid meniscus
  function bakeBulb(cx, cy, rx, ry, waterLevel) {
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const r = Math.hypot(u, v);
        if (r > 1.03) continue;
        if (r > 0.89) { setBase(x, y, 2); continue; }
        // Liquid fill inside lower part of sphere
        if (v >= waterLevel) {
          const surface = Math.abs(v - waterLevel) < 0.08;
          if (surface) {
            setBase(x, y, r > 0.72 || Math.abs(u) > 0.5 ? 2 : 1);
          } else {
            let dens = 0.44 + (v - waterLevel) * 0.45 + Math.max(0, u) * 0.2;
            if ((x + y) % 5 === 0 && v > waterLevel + 0.2) dens += 0.16;
            // Sharp vertical curved glass specular highlight slicing through water
            if (u > -0.72 && u < -0.45 && r < 0.82 && Math.abs(v - 0.15) < 0.45) dens = 0.02;
            setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
          }
        } else {
          // Clear upper air dome with crisp diagonal reflection band
          let dens = 0.03 + Math.max(0, r - 0.65) * 0.55;
          if (u < -0.25 && v < -0.2 && r > 0.48 && r < 0.74) dens = 0.0;
          if (u > 0.42 && r > 0.6 && (x - y + 200) % 4 === 0) dens += 0.25;
          setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
        }
      }
    }
  }

  // Three Heron's fountain glass vessels:
  // Bottom spherical reservoir (cy: 112)
  bakeBulb(78, 112, 24, 16, -0.05);
  // Middle spherical air/water pressure reservoir (cy: 78)
  bakeBulb(78, 78, 22, 14, 0.05);
  // Top shallow open glass fountain basin bowl (cy: 45)
  for (let y = 37; y <= 57; y++) {
    for (let x = 44; x <= 112; x++) {
      const u = (x - 78) / 31;
      if (Math.abs(u) > 1.02) continue;
      const rimBot = 44 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.0;
      const bowlBot = 42 + Math.sqrt(Math.max(0, 1 - u * u)) * 14.5;
      const rimTop = 43 - Math.sqrt(Math.max(0, 1 - u * u)) * 4.5;
      if (y < rimTop || y > bowlBot) continue;
      if (y < rimBot && Math.abs(u) < 0.96) {
        // Inside basin water surface
        const dr = Math.hypot(u, (y - 43.5) / 4.2);
        if (dr > 0.92 && dr < 1.02) setBase(x, y, 2);
        else setBase(x, y, y < 42 && bayer(x, y) < 0.16 ? 2 : 1);
        continue;
      }
      if (y > bowlBot - 2.3 || Math.abs(u) > 0.91 || Math.abs(y - rimBot) < 1.3) {
        setBase(x, y, 2);
      } else {
        let dens = 0.34 + Math.max(0, u) * 0.34 + ((y - rimBot) / 10) * 0.2;
        if (u > -0.7 && u < -0.38) dens = 0.04;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
  }

  // Interconnecting vertical siphon glass tubes (left, right, and center jet nozzle)
  function bakeTube(tx, y0, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = tx - r - 1; x <= tx + r + 1; x++) {
        const d = Math.abs(x - tx);
        if (d > r + 0.6) continue;
        if (d >= r - 0.5) setBase(x, y, 2);
        else setBase(x, y, x < tx ? 1 : bayer(x, y) < 0.45 ? 2 : 1);
      }
    }
  }
  bakeTube(60, 50, 108, 3.0);  // Left basin-to-bottom drop tube
  bakeTube(96, 70, 114, 3.0);  // Right bottom-to-middle air tube
  bakeTube(78, 30, 74, 3.2);   // Center jet nozzle rising out of top bowl!
  // Tapered brass/glass nozzle tip collar
  for (let y = 29; y <= 34; y++) {
    const hw = 4.6 - (34 - y) * 0.4;
    for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
      setBase(x, y, Math.abs(x - 78) > hw - 1.2 || y === 29 || y === 34 ? 2 : 1);
    }
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const phase = (t / 48) * Math.PI * 2;

    // 1) Continuous arched twin fountain water jets spraying out of nozzle tip!
    const jetTop = 14 + Math.sin(phase * 3) * 1.6;
    for (const dir of [-1, 0, 1]) {
      const maxX = dir === 0 ? 4 : 21;
      for (let i = 0; i <= 26; i++) {
        const f = i / 26;
        const arcX = 78 + dir * (f * maxX + (dir === 0 ? Math.sin(f * 6 + phase) * 2.5 : 0));
        const arcY = 29 - (29 - jetTop) * Math.sin(f * Math.PI * 0.85) + f * f * (dir === 0 ? 15 : 18);
        if (arcY > 44) continue;
        // Animated bead flow along parabolic stream
        const pulse = ((i - t * 0.9) % 5 + 5) % 5;
        const r = dir === 0 ? 1.8 : 1.5;
        if (pulse > 0.7 || f < 0.25) {
          disc(arcX, arcY, r + 1.1, BLACK);
          disc(arcX, arcY, r, WHITE);
        }
      }
    }

    // Crisp splash droplets leaping at top peak & bowl impact points
    for (let i = 0; i < 6; i++) {
      const cyc = ((t * 1.5 + i * 8) % 24) / 24;
      const side = i % 2 === 0 ? -1 : 1;
      const dx = 78 + side * (16 + cyc * 8);
      const dy = 42 - Math.sin(cyc * Math.PI) * (7 + (i % 3) * 2.5);
      plot(dx, dy, BLACK); plot(dx + 1, dy, BLACK); plot(dx, dy - 1, WHITE);
    }

    // Animated horizontal ripple rings inside the top bowl
    const rPulse = ((t % 16) / 16) * 20;
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const rx = 78 + Math.cos(ang) * (6 + rPulse);
      const ry = 43.5 + Math.sin(ang) * (1.2 + rPulse * 0.14);
      if (Math.hypot((rx - 78) / 28, (ry - 43.5) / 4.2) < 0.95) plot(rx, ry, BLACK);
    }

    // 2) Flowing air bubbles rising through left/right tubes and pulsing inside middle/bottom bulbs
    for (let i = 0; i < 4; i++) {
      const cyc = ((t + i * 12) % 48) / 48;
      // Dropping water beads down left tube (60, 54..106)
      const ly = 54 + cyc * 52;
      disc(60, ly, 1.8, WHITE); plot(61, ly, BLACK);
      // Rising air bubbles up right tube (96, 110..70)
      const ry = 110 - cyc * 40;
      disc(96, ry, 1.7, WHITE); plot(97, ry, BLACK);
    }
    for (let i = 0; i < 3; i++) {
      const cyc = ((t + i * 16) % 48) / 48;
      // Bubbles rising inside bottom bulb
      const bx = 72 + i * 7 + Math.sin(cyc * 6 + i) * 2;
      const by = 123 - cyc * 14;
      plot(bx, by, BLACK); plot(bx - 1, by, WHITE); plot(bx, by - 1, WHITE);
      // Bubbles rising inside middle bulb
      const mx = 70 + i * 8 + Math.cos(cyc * 6 + i) * 2;
      const my = 88 - cyc * 10;
      plot(mx, my, BLACK); plot(mx - 1, my, WHITE); plot(mx, my - 1, WHITE);
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heron_fountain_glass_mono;
},
function(){
const corner_rounder_punch_mono = (() => {
  // 紙の角を丸めるかどまるパンチ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(N * N); // 0 none, 1 white, 2 black
  const buf = new Uint32Array(N * N);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = dx * dx + dy * dy;
    const t = len > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }
  function setBase(x, y, v) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) base[y * N + x] = v;
  }
  function plot(x, y, c) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) buf[yi * N + xi] = c;
  }

  // Fast scanline polygon filler helper for crisp <0.5ms per-frame lever & scrap rendering
  function fillPoly(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const iy0 = Math.max(4, Math.floor(minY)), iy1 = Math.min(N - 5, Math.ceil(maxY));
    const n = pts.length;
    for (let y = iy0; y <= iy1; y++) {
      let lo = N, hi = -1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          const xi = pts[i][0] + (pts[j][0] - pts[i][0]) * (y - yi) / (yj - yi);
          if (xi < lo) lo = xi;
          if (xi > hi) hi = xi;
        }
      }
      if (hi < lo) continue;
      for (let x = Math.max(4, Math.floor(lo)); x <= Math.min(N - 5, Math.ceil(hi)); x++) {
        let minD = 99;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const sd = distSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
          if (sd < minD) minD = sd;
        }
        buf[y * N + x] = shadeFn(x, y, minD);
      }
    }
  }

  // Bake static white corner-rounder housing, front paper corner sheet, and snugly anchored rubber feet
  // 1) White paper sheet sliding flat into front cutting mouth slot
  const paperPoly = [[18, 122], [54, 108], [94, 124], [55, 138]];
  for (let y = 106; y <= 140; y++) {
    for (let x = 16; x <= 96; x++) {
      const d = polySdf(x, y, paperPoly);
      if (d < -0.1) continue;
      setBase(x, y, d < 2.2 ? 2 : (y > 128 && bayer(x, y) < 0.16) ? 2 : 1);
    }
  }

  // 2) Small dark rubber feet tucked tightly under housing corners
  for (const [fx, fy] of [[92, 128], [123, 114]]) {
    for (let dy = -3; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const r = Math.hypot(dx / 5.8, dy / 4.2);
        if (r <= 1.0) setBase(fx + dx, fy + dy, r > 0.72 || dy > 1 ? 2 : (bayer(fx + dx, fy + dy) < 0.68 ? 2 : 1));
      }
    }
  }

  // 3) Isometric molded white plastic body shell
  const bodyTop = [[40, 72], [88, 49], [132, 68], [86, 92]];
  const bodyLeft = [[38, 72], [86, 92], [86, 128], [36, 108]];
  const bodyRight = [[86, 92], [132, 68], [132, 110], [86, 128]];
  for (let y = 46; y <= 130; y++) {
    for (let x = 34; x <= 136; x++) {
      const dT = polySdf(x, y, bodyTop);
      const dL = polySdf(x, y, bodyLeft);
      const dR = polySdf(x, y, bodyRight);
      if (dT >= 0) {
        if (dT < 2.5) { setBase(x, y, 2); continue; }
        let dens = 0.03;
        if (x > 98 && (x + y) % 5 === 0) dens = 0.11;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
      } else if (dL >= 0) {
        if (dL < 2.5) { setBase(x, y, 2); continue; }
        // Crisp recessed dark paper cutting mouth slot
        if (y > 99 && y < 109 && x > 42 && x < 82) { setBase(x, y, 2); continue; }
        let dens = 0.08 + ((y - 72) / 56) * 0.22;
        if (y > 109) dens += 0.12;
        setBase(x, y, bayer(x, y) < dens ? 2 : 1);
      } else if (dR >= 0) {
        if (dR < 2.5) { setBase(x, y, 2); continue; }
        let dens = 0.36 + ((x - 86) / 46) * 0.22;
        if ((x - y + 200) % 5 === 0 && x > 100) dens += 0.18;
        if (dR < 4.5 && x < 91) dens = 0.06;
        setBase(x, y, bayer(x, y) < clamp(dens, 0, 1) ? 2 : 1);
      }
    }
  }
  // Subtle rounded-corner alignment guide chevron groove on top face
  for (let i = 0; i < 9; i++) {
    setBase(66 + i, 78 + Math.round(i * 0.35), 2);
    setBase(66 + i, 79 + Math.round(i * 0.35), 2);
    setBase(66 - i, 78 + Math.round(i * 0.35), 2);
  }
  // Rear raised dark hinge bracket anchors directly beneath the lever (no gap!)
  for (let y = 44; y <= 76; y++) {
    for (let x = 88; x <= 128; x++) {
      const sd = polySdf(x, y, [[90, 56], [122, 46], [126, 70], [90, 74]]);
      if (sd >= 0) setBase(x, y, sd < 2.2 ? 2 : bayer(x, y) < 0.65 ? 2 : 1);
    }
  }

  function drawLever(press) {
    // Hinged curved red pressing lever anchored DIRECTLY at rear hinge (110, 56)
    const tipDrop = press * 15.0;
    const midDrop = press * 8.5;

    // Soft cast shadow on top housing directly beneath lever nose
    fillPoly(
      [[44, 68 + tipDrop * 0.18], [84, 54], [112, 64], [80, 82 + tipDrop * 0.12]],
      (x, y) => bayer(x, y) < 0.34 + press * 0.28 ? BLACK : buf[y * N + x]
    );

    const lvTop = [[44, 48 + tipDrop], [86, 28 + midDrop * 0.45], [120, 46], [82, 66 + midDrop]];
    const lvFront = [[44, 48 + tipDrop], [82, 66 + midDrop], [82, 77 + midDrop], [44, 59 + tipDrop]];
    const lvRight = [[82, 66 + midDrop], [120, 46], [122, 63], [82, 77 + midDrop]];

    fillPoly(lvTop, (x, y, d) => {
      if (d < 2.6) return BLACK;
      let dens = 0.44 + ((x - 43) / 77) * 0.18;
      if (d > 4.2 && y < 52 + tipDrop * 0.7 && x > 54 && x < 98) dens = 0.14;
      if ((x + y) % 4 === 0 && dens > 0.35) dens += 0.16;
      return bayer(x, y) < dens ? BLACK : WHITE;
    });
    fillPoly(lvFront, (x, y, d) => d < 2.6 ? BLACK : (bayer(x, y) < 0.72 ? BLACK : WHITE));
    fillPoly(lvRight, (x, y, d) => {
      if (d < 2.6) return BLACK;
      const pinD = Math.hypot(x - 109, y - 56);
      if (pinD < 5.2) return pinD > 3.2 ? BLACK : (x < 109 && y < 56 ? WHITE : bayer(x, y) < 0.38 ? BLACK : WHITE);
      return ((x - y + 200) % 4 === 0 || bayer(x, y) < 0.76) ? BLACK : WHITE;
    });
  }

  function drawPaperChip(cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [[-5, -4], [6, -2], [-2, 6]].map(([px, py]) => [cx + px * ca - py * sa, cy + px * sa + py * ca]);
    fillPoly(pts, (x, y, d) => d < 1.8 ? BLACK : WHITE);
  }

  function renderFrame(t) {
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      buf[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    let press = 0;
    if (t >= 6 && t < 16) {
      const f = (t - 6) / 10;
      press = f * f;
    } else if (t >= 16 && t < 23) {
      press = 1.0;
    } else if (t >= 23 && t < 35) {
      const f = (t - 23) / 12;
      press = 1 - f * f * (3 - 2 * f);
    }

    drawLever(press);

    if (t >= 16 && t <= 42) {
      const f = (t - 16) / 26;
      const sx = 38 - f * 17;
      const sy = 98 - Math.sin(f * Math.PI) * 32 + f * f * 12;
      drawPaperChip(sx, sy, f * 5.2);
      if (t <= 22) {
        for (const [dx, dy] of [[-12, -14], [-16, -2], [-4, -18]]) {
          plot(40 + dx, 98 + dy, BLACK);
          plot(41 + dx, 99 + dy, BLACK);
          plot(39 + dx, 98 + dy, WHITE);
        }
      }
    }
  }

  return function(frame = 0) {
    renderFrame(((frame % 48) + 48) % 48);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corner_rounder_punch_mono;
}
]);
