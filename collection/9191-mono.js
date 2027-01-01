window.pixelBatch("9191-mono",[
function(){
const ui_trash_restore_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const cx = 78;

    // 1. Dark recessed interior mouth opening of waste bin
    layer((t) => {
      for (let y = 55; y <= 76; y++) {
        for (let x = cx - 39; x <= cx + 39; x++) {
          const d = ((x - cx) / 38) ** 2 + ((y - 65) / 9.8) ** 2;
          if (d <= 1) setPx(t, x, y, y < 62 ? 1 : ink(0.24, x, y));
        }
      }
    }, 2);

    // 2. Bold curved counter-clockwise restore arrow springing out of bin
    const spin = Math.sin(ph) * 0.16;
    const rise = Math.round(Math.sin(ph) * 3);
    const acx = 80, acy = 55 - rise, aRad = 28;
    const sAng = 0.42 + spin, eAng = -Math.PI * 0.92 + spin;
    const sweep = (f % 24) / 24;

    layer((t) => {
      const steps = 160;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = sAng + (eAng - sAng) * u;
        const pxC = acx + Math.cos(a) * aRad, pyC = acy + Math.sin(a) * aRad;
        if (pyC > 70 && pxC > 78) continue;
        const hw = 7.4 - (1 - u) * 1.1;
        for (let dr = -hw; dr <= hw; dr += 0.5) {
          const xx = pxC + Math.cos(a) * dr, yy = pyC + Math.sin(a) * dr;
          let l = 0.18 + (dr > 0.8 ? 0.25 : dr < -2.4 ? -0.1 : 0);
          if (dr > hw - 2.3) l = 0.96; // crisp bright outer highlight edge
          if (Math.abs(u - sweep) < 0.14) l = 1.0;
          setPx(t, xx, yy, ink(clamp(l), xx, yy));
        }
      }
      // Bold chunky triangular arrowhead pointing down-left
      const tipX = acx + Math.cos(eAng) * aRad, tipY = acy + Math.sin(eAng) * aRad;
      const ha = eAng - Math.PI * 0.5;
      const fx = Math.cos(ha), fy = Math.sin(ha);
      const rx = -fy, ry = fx;
      for (let s = -9; s <= 16; s += 0.5) {
        const half = Math.max(0, (16 - s) * 0.72);
        for (let w = -half; w <= half; w += 0.5) {
          const xx = tipX + fx * s + rx * w, yy = tipY + fy * s + ry * w;
          let l = 0.24 + (w < -2 ? 0.72 : 0);
          if (Math.abs(1 - sweep) < 0.24) l = 1.0;
          setPx(t, xx, yy, ink(clamp(l), xx, yy));
        }
      }
    }, 3);

    // 3. Tapered metallic waste bin body with thick rounded lip & 3 recessed vertical ribs
    layer((t) => {
      // Front half of rim collar overlapping arrow tail
      for (let y = 60; y <= 76; y++) {
        for (let x = cx - 44; x <= cx + 44; x++) {
          const dx = x - cx, dy = y - 65;
          if ((dx / 43.5) ** 2 + (dy / 11) ** 2 > 1 || dy < 0.4) continue;
          const u = dx / 43.5;
          let l = 0.8 - u * 0.34 - (dy / 11) * 0.18;
          if (dy < 3.5) l = 1.0;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
      const yTop = 71, yBot = 131;
      for (let y = yTop; y <= yBot; y++) {
        const ty = (y - yTop) / (yBot - yTop);
        const hw = 39.5 - ty * 9.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (y > yBot - 7 && Math.abs(dx) > hw - 3.5) continue;
          const u = dx / hw;
          let l = 0.72 - u * 0.42 - ty * 0.16;
          // Three vertical recessed metallic ribs
          const ribs = [-15 * (1 - ty * 0.18), 0, 15 * (1 - ty * 0.18)];
          for (const rc of ribs) {
            const rd = dx - rc;
            if (y >= 83 && y <= 119) {
              if (Math.abs(rd) < 3.4) l = 0.08;
              else if (rd >= 3.4 && rd < 6.0) l = 0.96;
            }
          }
          if (y < yTop + 5.5) l -= 0.24;
          if (y >= yBot - 3) l -= 0.24;
          let c = ink(clamp(l), cx + dx, y);
          // Subtle horizontal brushed-steel hatching on shadowed right flank
          if (u > 0.48 && (y % 4 === 0)) c = 1;
          setPx(t, cx + dx, y, c);
        }
      }
      // Crisp bright highlight line along front rim edge
      for (let dx = -38; dx <= 38; dx++) {
        setPx(t, cx + dx, 71, dx < 12 ? 2 : ink(0.55, cx + dx, 71));
        setPx(t, cx + dx, 72, dx < 4 ? 2 : 1);
      }
    }, 3);

    // 4. Twin sparkles beside restore arrow
    const s1 = (f - 5 + 48) % 48;
    if (s1 < 9) sparkle(44, 29, [0, 2, 4, 6, 6, 4, 2, 0, 0][s1]);
    const s2 = (f - 26 + 48) % 48;
    if (s2 < 8) sparkle(110, 27, [0, 2, 4, 5, 3, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_trash_restore_mono;
},
function(){
const ui_download_done_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const roundBox = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const seg = (arr, x0, y0, x1, y1, r, c) => {
    const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      for (let dy = -r; dy <= r; dy += 0.6) {
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy <= r * r) setPx(arr, x + dx, y + dy, c);
        }
      }
    }
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const t = f % 24;
    const pop = t < 10 ? Math.sin((t / 10) * Math.PI) : 0;
    const bScale = 1 + pop * 0.09;
    const bDrop = Math.round(pop * -7.5);

    // 1. Chunky U-shaped rounded download tray at bottom
    layer((tb) => {
      // Recessed dark inner trough
      for (let y = 90; y <= 114; y++) {
        for (let x = 29; x <= 127; x++) {
          setPx(tb, x, y, y < 100 ? 1 : ink(0.24, x, y));
        }
      }
      // Bright-halftone outer U-tray walls & bevel lips
      for (let y = 85; y <= 133; y++) {
        for (let x = 20; x <= 136; x++) {
          if (!roundBox(x, y, 20, 85, 136, 133, 9)) continue;
          if (y >= 85 && y <= 106 && x >= 39 && x <= 117) continue;
          const u = (x - 20) / 116, v = (y - 85) / 48;
          let l = 0.8 - u * 0.24 - v * 0.26;
          if (y <= 90 && (x < 39 || x > 117)) l = 1.0;
          if (y >= 107 && y <= 110 && x >= 39 && x <= 117) l = 1.0;
          if (y >= 126) l -= 0.28;
          if (Math.abs(x - 78) < 26 && y >= 108 && y <= 116 && pop > 0.2) l = 1.0;
          let c = ink(clamp(l), x, y);
          // Subtle diagonal hatch shadow along right outer corner
          if (u > 0.78 && v > 0.5 && ((x + y) % 4 === 0)) c = 1;
          setPx(tb, x, y, c);
        }
      }
    }, 3);

    // 2. Bold glossy dark-ink completion circle badge with crisp white checkmark
    const bcx = 78, bcy = 62 + bDrop;
    const br = 36 * bScale;
    layer((tb) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.08 - 0.14 * u - 0.16 * v + 0.22 * z;
          if (pop > 0.45) l += 0.1;
          // Crisp glossy white rim arc upper-left
          if (d > br - 8.5 && d < br - 4.0 && u < -0.2 && v < -0.2) l = 1.0;
          // Subtle passing sheen band
          if (f < 22 && Math.abs((dx + dy) - (f * 5 - 50)) < 5.5) l += 0.45;
          setPx(tb, x, y, ink(clamp(l), x, y));
        }
      }
      // Bold thick pure-white checkmark centered crisply
      const s = bScale;
      seg(tb, bcx - 16 * s, bcy + 2 * s, bcx - 4.5 * s, bcy + 13.5 * s, 5.2 * s, 2);
      seg(tb, bcx - 4.5 * s, bcy + 13.5 * s, bcx + 18 * s, bcy - 12.5 * s, 5.2 * s, 2);
    }, 3);

    // 3. Celebratory triple sparkles
    const s1 = (f - 3 + 48) % 48;
    if (s1 < 10) sparkle(32, 34, [0, 2, 4, 8, 6, 4, 2, 2, 0, 0][s1]);
    const s2 = (f - 7 + 48) % 48;
    if (s2 < 10) sparkle(124, 32, [0, 2, 4, 6, 8, 6, 4, 2, 0, 0][s2]);
    const s3 = (f - 28 + 48) % 48;
    if (s3 < 9) sparkle(127, 66, [0, 2, 4, 6, 4, 2, 0, 0, 0][s3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_download_done_mono;
},
function(){
const ui_upload_progress_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };

  function inCloud(x, y, bob) {
    const y0 = y - bob;
    if (y0 > 106) return false;
    // Main top dome, left puff, right puff, upper-right shoulder, flat cloud base
    if (Math.hypot(x - 68, y0 - 60) <= 32) return true;
    if (Math.hypot(x - 42, y0 - 80) <= 25) return true;
    if (Math.hypot(x - 102, y0 - 67) <= 22) return true;
    if (Math.hypot(x - 115, y0 - 83) <= 23) return true;
    if (x >= 42 && x <= 115 && y0 >= 76 && y0 <= 106) return true;
    return false;
  }

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const p1 = (f % 24) / 24;
    const p2 = ((f + 12) % 24) / 24;

    // 1. Plump engraved cloud silhouette with ascending upload wave band
    layer((t) => {
      for (let y = 22; y <= 114; y++) {
        for (let x = 14; x <= 142; x++) {
          if (!inCloud(x, y, bob)) continue;
          const v = (y - (30 + bob)) / 74;
          const u = (x - 78) / 60;
          let l = 0.86 - v * 0.44 - u * 0.14;
          if (Math.hypot(x - 64, y - (48 + bob)) < 22 && y < 52 + bob) l = 1.0;
          if (Math.hypot(x - 38, y - (73 + bob)) < 14 && y < 74 + bob) l = 1.0;
          // Darker underside shadow band along cloud base
          if (y >= 92 + bob) l -= 0.24;
          if (y >= 99 + bob) l -= 0.18;
          // Ascending bright pulse band gliding upward inside cloud
          const bandY = 108 - p1 * 82;
          if (Math.abs(y - bandY) < 5.5) l = Math.min(1, l + 0.3);
          let c = ink(clamp(l), x, y);
          // Crisp horizontal cloud underside engraving hatch
          if (y >= 95 + bob && ((x + y) % 5 === 0)) c = 1;
          setPx(t, x, y, c);
        }
      }
    }, 3);

    // 2. Trailing rising pip bars & side progress dots below cloud
    layer((t) => {
      for (const p of [p1, p2]) {
        const py = Math.round(130 - p * 42);
        if (py > 103 && py < 129) {
          for (let dy = 0; dy < 5; dy++) {
            for (let dx = -6; dx <= 6; dx++) setPx(t, 78 + dx, py + dy, dy < 2 ? 2 : 1);
          }
        }
      }
      if (f % 24 < 16) {
        for (let oy = -2; oy <= 2; oy++) for (let ox = -3; ox <= 3; ox++) setPx(t, 52 + ox, 118 + oy, oy < 0 ? 2 : 1);
      }
      if ((f + 8) % 24 < 16) {
        for (let oy = -2; oy <= 2; oy++) for (let ox = -3; ox <= 3; ox++) setPx(t, 104 + ox, 118 + oy, oy < 0 ? 2 : 1);
      }
    }, 2);

    // 3. Thick crisp pure-white upward arrow gliding smoothly into cloud center
    const arrowY = Math.round(30 - p1 * 32);
    const tipY = 53 + bob + arrowY;
    layer((t) => {
      // Broad triangular arrowhead
      for (let dy = 0; dy <= 23; dy++) {
        const hw = dy * 0.92;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const yy = tipY + dy;
          if (yy > 130 || yy < 30) continue;
          setPx(t, 78 + dx, yy, dx > hw - 3.5 && dy > 6 ? ink(0.55, 78 + dx, yy) : 2);
        }
      }
      // Chunky vertical shaft
      for (let dy = 23; dy <= 50; dy++) {
        const yy = tipY + dy;
        if (yy > 130 || yy < 30) continue;
        for (let dx = -9; dx <= 9; dx++) {
          setPx(t, 78 + dx, yy, dx >= 6 ? ink(0.55, 78 + dx, yy) : 2);
        }
      }
    }, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_upload_progress_mono;
},
function(){
const ui_link_copy_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const roundBox = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const t = f % 24;
    const pop = t < 9 ? Math.sin((t / 9) * Math.PI) : 0;
    const fx = Math.round(pop * 4.5), fy = Math.round(pop * -4.5);

    // 1. Rear stippled document sheet (upper-left)
    layer((tb) => {
      for (let y = 20; y <= 105; y++) {
        for (let x = 20; x <= 89; x++) {
          if (!roundBox(x, y, 20, 20, 89, 105, 7)) continue;
          let c = ink(0.76 - ((x - 20) / 69) * 0.14 - ((y - 20) / 85) * 0.16, x, y);
          if (((x - y) % 6 + 6) % 6 === 0) c = 1;
          setPx(tb, x, y, c);
        }
      }
      // Subtle rear line bars
      for (let x = 32; x <= 68; x++) { setPx(tb, x, 36, 1); setPx(tb, x, 37, 1); }
      for (let x = 32; x <= 58; x++) { setPx(tb, x, 47, 1); setPx(tb, x, 48, 1); }
    }, 3);

    // 2. Front crisp pure-white document sheet popping up-right
    layer((tb) => {
      const x0 = 39 + fx, y0 = 37 + fy, x1 = 108 + fx, y1 = 122 + fy;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!roundBox(x, y, x0, y0, x1, y1, 7)) continue;
          let l = 1.0;
          if (y >= y1 - 5) l = 0.65;
          setPx(tb, x, y, ink(l, x, y));
        }
      }
      // Bold dark header bar
      for (let y = y0 + 12; y <= y0 + 21; y++) {
        for (let x = x0 + 11; x <= x1 - 16; x++) setPx(tb, x, y, y === y0 + 13 ? ink(0.35, x, y) : 1);
      }
      // Clean layout lines
      for (const [ry, w] of [[32, 41], [44, 32], [56, 36]]) {
        for (let dy = 0; dy < 4; dy++) {
          for (let x = x0 + 11; x <= x0 + 11 + w; x++) {
            setPx(tb, x, y0 + ry + dy, dy === 0 || dy === 3 ? 1 : ink(0.5, x, y0 + ry + dy));
          }
        }
      }
    }, 3);

    // 3. Interlocking diagonal chain links overlapping lower-right
    const inv = Math.SQRT1_2;
    const drawLink = (lcx, lcy, dark, glintPos) => {
      layer((tb) => {
        for (let y = lcy - 32; y <= lcy + 32; y++) {
          for (let x = lcx - 32; x <= lcx + 32; x++) {
            const dx = x - lcx, dy = y - lcy;
            const u = (dx - dy) * inv, v = (dx + dy) * inv;
            const qx = Math.max(0, Math.abs(u) - 10.5);
            const dist = Math.hypot(qx, v);
            if (dist > 14.5 || dist < 6.8) continue;
            let l = dark ? 0.24 - (v / 14.5) * 0.2 : 0.8 - (v / 14.5) * 0.26;
            if (dist > 9.0 && dist < 12.2 && v < 0) l = 0.96;
            if (Math.abs((u + v) - glintPos) < 4.8) l = 1.0;
            setPx(tb, x, y, ink(clamp(l), x, y));
          }
        }
      }, 3);
    };

    const gPos = f < 26 ? -32 + f * 3.1 : 999;
    drawLink(113, 89, true, gPos);
    drawLink(94, 108, false, gPos - 12);

    // 4. Crisp sparkles on links
    const s1 = (f - 10 + 48) % 48;
    if (s1 < 9) sparkle(124, 75, [0, 2, 4, 6, 7, 5, 3, 0, 0][s1]);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) sparkle(82, 118, [0, 2, 4, 5, 3, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_link_copy_mono;
},
function(){
const ui_filter_clear_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const seg = (arr, x0, y0, x1, y1, r, c) => {
    const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      for (let dy = -r; dy <= r; dy += 0.6) {
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy <= r * r) setPx(arr, x + dx, y + dy, c);
        }
      }
    }
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const bScale = 0.96 + pulse * 0.11;
    const fcx = 69, fcy = 71;

    // 1. Gently tilting wide-rimmed conical funnel with bold vertical specular arc
    layer((tb) => {
      for (let y = 16; y <= 138; y++) {
        for (let x = 14; x <= 130; x++) {
          const rx = x - fcx, ry = y - fcy;
          const lx = rx * cosT + ry * sinT + fcx;
          const ly = -rx * sinT + ry * cosT + fcy;
          if (ly < 25 || ly > 129) continue;
          let hw = 0;
          if (ly <= 41) hw = 47;
          else if (ly <= 90) {
            const tt = (ly - 41) / 49;
            hw = 47 * (1 - tt) + 11 * tt;
          } else {
            if (ly > 117 + (lx - (fcx - 11)) * 0.55) continue;
            hw = 11;
          }
          const dx = lx - fcx;
          if (Math.abs(dx) > hw) continue;
          if (ly < 32 && Math.abs(dx) > 41 && (ly - 32) ** 2 + (Math.abs(dx) - 41) ** 2 > 36) continue;

          // Recessed dark oval mouth inside funnel top
          if (ly >= 25 && ly <= 38 && ((dx / 41.5) ** 2 + ((ly - 31.5) / 6.0) ** 2 <= 1)) {
            setPx(tb, x, y, ink(0.08 + ((ly - 25) / 13) * 0.16, x, y));
            continue;
          }
          const u = dx / (hw || 1);
          let l = 0.62 - u * 0.42;
          if (ly >= 38 && ly <= 42) l = 0.96;
          if (ly > 42 && ly < 46.5) l = 0.14;
          // Crisp vertical reflection stripe sweeping down left side of cone
          if (u > -0.68 && u < -0.36 && ly > 42 && ly < 110) l = 1.0;
          if (ly > 90 && u > 0.42) l = 0.08;
          let c = ink(clamp(l), x, y);
          // Contour shadow hatch on right tapered wall
          if (u > 0.46 && ly > 46 && ((x + y) % 5 === 0)) c = 1;
          setPx(tb, x, y, c);
        }
      }
    }, 3);

    // 2. Pulsing dark-ink circular `X` clear badge at lower-right
    const bcx = 110, bcy = 105;
    const br = 24 * bScale;
    layer((tb) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.08 - 0.16 * u - 0.16 * v + 0.2 * z + pulse * 0.08;
          if (d > br - 6.8 && d < br - 3.2 && u < -0.2 && v < -0.2) l = 1.0;
          setPx(tb, x, y, ink(clamp(l), x, y));
        }
      }
      const arm = 9.8 * bScale;
      seg(tb, bcx - arm, bcy - arm, bcx + arm, bcy + arm, 3.6, 2);
      seg(tb, bcx + arm, bcy - arm, bcx - arm, bcy + arm, 3.6, 2);
    }, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_filter_clear_mono;
},
function(){
const ui_calendar_add_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const roundBox = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const t = f % 24;
    const pop = t < 9 ? Math.sin((t / 9) * Math.PI) : 0;
    const bScale = 1 + pop * 0.13;
    const bLift = Math.round(pop * -5);
    const x0 = 22, x1 = 117, y0 = 32, y1 = 126;

    // 1. Chunky white rounded desk calendar card with dark-ink header band
    layer((tb) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!roundBox(x, y, x0, y0, x1, y1, 9)) continue;
          if (y <= y0 + 25) {
            const v = (y - y0) / 25;
            let l = 0.28 - v * 0.18;
            if (y <= y0 + 4) l = 0.85;
            else if (y === y0 + 25) l = 0.02;
            setPx(tb, x, y, ink(clamp(l), x, y));
          } else {
            let l = 1.0;
            if (y <= y0 + 31) l = 0.52;
            if (y >= y1 - 6) l = 0.65 - ((y - (y1 - 6)) / 6) * 0.4;
            setPx(tb, x, y, ink(clamp(l), x, y));
          }
        }
      }

      // Neat 4x3 date grid squares (zero text/numbers!)
      const activeIdx = Math.floor(f / 12) % 4;
      const gx0 = x0 + 12, gy0 = y0 + 39;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const sx = gx0 + col * 18, sy = gy0 + row * 16;
          const isLit = row === 1 && col === activeIdx;
          const isMark = row === 0 && col === 0;
          for (let dy = 0; dy < 11; dy++) {
            for (let dx = 0; dx < 14; dx++) {
              if ((dx === 0 || dx === 13) && (dy === 0 || dy === 10)) continue;
              let c;
              if (isLit) {
                c = dy >= 2 && dy <= 4 && dx >= 3 && dx <= 10 ? 2 : 1;
              } else if (isMark) {
                c = dx === 0 || dx === 13 || dy === 0 || dy === 10 ? 1 : ink(0.55, sx + dx, sy + dy);
              } else {
                c = dx === 0 || dx === 13 || dy === 0 || dy === 10 ? 1 : 2;
              }
              setPx(tb, sx + dx, sy + dy, c);
            }
          }
        }
      }
    }, 3);

    // 2. Two vertical silver spiral binder rings protruding at top
    for (const rcx of [46, 94]) {
      layer((tb) => {
        for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy <= 25) setPx(tb, rcx + dx, 43 + dy, 1);
        }
        for (let y = 20; y <= 43; y++) {
          for (let dx = -5; dx <= 5; dx++) {
            if (y <= 21 && Math.abs(dx) >= 4) continue;
            let l = 0.8 - dx * 0.14 - ((y - 20) / 23) * 0.25;
            if (y <= 24 && dx <= 0) l = 1.0;
            setPx(tb, rcx + dx, y, ink(clamp(l), rcx + dx, y));
          }
        }
      }, 3);
    }

    // 3. Bouncing glossy dark-ink circular `+` add badge at lower-right
    const bcx = 113, bcy = 109 + bLift;
    const br = 24 * bScale;
    layer((tb) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.08 - 0.18 * u - 0.18 * v + 0.22 * z;
          if (pop > 0.45) l += 0.12;
          if (d > br - 6.8 && d < br - 3.2 && u < -0.2 && v < -0.2) l = 1.0;
          setPx(tb, x, y, ink(clamp(l), x, y));
        }
      }
      const arm = Math.round(11.5 * bScale), th = 4.6;
      for (let dy = -arm; dy <= arm; dy++) for (let dx = -th; dx <= th; dx++) setPx(tb, bcx + dx, bcy + dy, 2);
      for (let dx = -arm; dx <= arm; dx++) for (let dy = -th; dy <= th; dy++) setPx(tb, bcx + dx, bcy + dy, 2);
    }, 3);

    // 4. Crisp sparkle beside bouncing badge
    const s1 = (f - 4 + 48) % 48;
    if (s1 < 9) sparkle(128, 82, [0, 2, 4, 6, 5, 3, 2, 0, 0][s1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_calendar_add_mono;
},
function(){
const ui_user_add_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const t = f % 24;
    const pop = t < 9 ? Math.sin((t / 9) * Math.PI) : 0;
    const pLift = Math.round(pop * -7);
    const bob = Math.round(Math.sin(ph) * 2);
    const ucx = 62;

    // 1. Sculptural glossy rounded user shoulders dome (dark ink halftone + bright crescent)
    layer((tb) => {
      const top = 82 + bob, bot = 131 + bob;
      for (let y = top; y <= bot; y++) {
        for (let x = ucx - 44; x <= ucx + 44; x++) {
          const dx = x - ucx, dy = y - (bot - 9);
          const rx = 41.5, ry = 39.5;
          const inside = dy <= 0 ? (dx / rx) ** 2 + (dy / ry) ** 2 <= 1 : Math.abs(dx) <= rx - (dy > 4.5 ? 5 : 1.5);
          if (!inside) continue;
          const u = dx / rx, v = (y - top) / (bot - top);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + ((y - bot) / ry) ** 2 * 0.5)));
          let l = 0.14 - u * 0.28 - v * 0.18 + z * 0.38;
          // Crisp bright specular arc sweeping left shoulder
          if (u > -0.78 && u < -0.26 && v > 0.14 && v < 0.44) l = 1.0;
          if (y < top + 11 && Math.abs(dx) < 18) l = 0.04;
          if (y >= bot - 5) l = 0.02;
          let c = ink(clamp(l), x, y);
          // Fine contour shadow hatch along right torso curve
          if (u > 0.38 && v > 0.2 && ((x - y) % 4 === 0)) c = 1;
          setPx(tb, x, y, c);
        }
      }
    }, 3);

    // 2. Sculptural spherical glossy user head
    layer((tb) => {
      const hcy = 50 + bob, hr = 26;
      for (let y = Math.floor(hcy - hr - 1); y <= Math.ceil(hcy + hr + 1); y++) {
        for (let x = Math.floor(ucx - hr - 1); x <= Math.ceil(ucx + hr + 1); x++) {
          const dx = x - ucx, dy = y - hcy;
          const d = Math.hypot(dx, dy);
          if (d > hr) continue;
          const u = dx / hr, v = dy / hr;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.14 - 0.32 * u - 0.34 * v + 0.42 * z;
          if (d > hr - 9.0 && d < hr - 4.0 && u < -0.15 && v < -0.15) l = 1.0;
          if (u > -0.62 && u < -0.32 && v > -0.58 && v < -0.32) l = 1.0;
          let c = ink(clamp(l), x, y);
          if (u > 0.35 && v > 0.1 && ((x + y) % 4 === 0)) c = 1;
          setPx(tb, x, y, c);
        }
      }
    }, 3);

    // 3. Bold chunky standalone bright-beveled `+` symbol bouncing on right
    const pcx = 117, pcy = 76 + pLift;
    const arm = 21, ht = 7.4;
    const sweep = f < 22 ? f * 3.1 - 30 : 999;
    layer((tb) => {
      for (let y = pcy - arm; y <= pcy + arm; y++) {
        for (let x = pcx - arm; x <= pcx + arm; x++) {
          const dx = x - pcx, dy = y - pcy;
          const inV = Math.abs(dx) <= ht && Math.abs(dy) <= arm;
          const inH = Math.abs(dy) <= ht && Math.abs(dx) <= arm;
          if (!inV && !inH) continue;
          if (Math.abs(dx) > arm - 2 && Math.abs(dy) > ht - 2) continue;
          if (Math.abs(dy) > arm - 2 && Math.abs(dx) > ht - 2) continue;
          let l = 0.84 - (dy / arm) * 0.24 - (dx / arm) * 0.2;
          if (dy <= -arm + 4 || (Math.abs(dx) > ht && dy <= -ht + 3)) l = 1.0;
          if (dy >= arm - 4 || (Math.abs(dx) > ht && dy >= ht - 3)) l = 0.25;
          if (pop > 0.3 || Math.abs((dx + dy) - (sweep - 10)) < 6.5) l = 1.0;
          setPx(tb, x, y, ink(clamp(l), x, y));
        }
      }
    }, 3);

    // 4. Twin celebratory sparkles
    const s1 = (f - 4 + 48) % 48;
    if (s1 < 9) sparkle(131, 46, [0, 2, 4, 6, 5, 3, 2, 0, 0][s1]);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) sparkle(98, 42, [0, 2, 4, 5, 3, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_user_add_mono;
},
function(){
const ui_user_group_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawMember(cx, hy, hr, top, bot, rx, dark, glow) {
    // Shoulders dome
    layer((tb) => {
      for (let y = top; y <= bot; y++) {
        for (let x = cx - Math.ceil(rx) - 1; x <= cx + Math.ceil(rx) + 1; x++) {
          const dx = x - cx, dy = y - (bot - 7);
          const ry = bot - top - 6;
          const inside = dy <= 0 ? (dx / rx) ** 2 + (dy / ry) ** 2 <= 1 : Math.abs(dx) <= rx - (dy > 2 ? 4 : 1);
          if (!inside) continue;
          const u = dx / rx, v = (y - top) / (bot - top);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + ((y - bot) / ry) ** 2 * 0.45)));
          let l = dark
            ? 0.14 - u * 0.26 - v * 0.18 + z * 0.38 + glow * 0.22
            : 0.72 - u * 0.28 - v * 0.2 + z * 0.32 + glow * 0.2;
          if (u > -0.76 && u < -0.25 && v > 0.14 && v < 0.44) l = 1.0;
          if (y < top + 9 && Math.abs(dx) < hr * 0.72) l -= 0.32;
          if (y >= bot - 3) l -= 0.25;
          let c = ink(clamp(l), x, y);
          if (dark && u > 0.38 && ((x - y) % 4 === 0)) c = 1;
          setPx(tb, x, y, c);
        }
      }
    }, 3);
    // Spherical head
    layer((tb) => {
      for (let y = Math.floor(hy - hr - 1); y <= Math.ceil(hy + hr + 1); y++) {
        for (let x = Math.floor(cx - hr - 1); x <= Math.ceil(cx + hr + 1); x++) {
          const dx = x - cx, dy = y - hy;
          const d = Math.hypot(dx, dy);
          if (d > hr) continue;
          const u = dx / hr, v = dy / hr;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = dark
            ? 0.16 - 0.32 * u - 0.32 * v + 0.4 * z + glow * 0.22
            : 0.76 - 0.3 * u - 0.3 * v + 0.3 * z + glow * 0.2;
          if (d > hr - 7.5 && d < hr - 3.5 && u < -0.15 && v < -0.15) l = 1.0;
          if (u > -0.58 && u < -0.3 && v > -0.55 && v < -0.28) l = 1.0;
          setPx(tb, x, y, ink(clamp(l), x, y));
        }
      }
    }, 3);
  }

  function drawScene(f) {
    const pulseAt = (cF) => {
      const d = Math.min(Math.abs(f - cF), 48 - Math.abs(f - cF));
      return d < 9 ? Math.cos((d / 9) * Math.PI * 0.5) : 0;
    };
    const gL = pulseAt(8), gC = pulseAt(22), gR = pulseAt(36);
    const bL = Math.round(gL * -4), bC = Math.round(gC * -5), bR = Math.round(gR * -4);

    // Bright flanking team members behind
    drawMember(41, 64 + bL, 17.5, 87 + bL, 122 + bL, 24.5, false, gL);
    drawMember(115, 64 + bR, 17.5, 87 + bR, 122 + bR, 24.5, false, gR);

    // Larger dark-ink center leader silhouette in front
    drawMember(78, 50 + bC, 22.5, 78 + bC, 128 + bC, 33, true, gC);

    // Sequential wave sparkles left -> center -> right
    const sL = (f - 4 + 48) % 48;
    if (sL < 8) sparkle(36, 39, [0, 2, 4, 6, 4, 2, 0, 0][sL]);
    const sC = (f - 18 + 48) % 48;
    if (sC < 9) sparkle(78, 22, [0, 2, 4, 6, 7, 5, 3, 0, 0][sC]);
    const sR = (f - 32 + 48) % 48;
    if (sR < 8) sparkle(120, 39, [0, 2, 4, 6, 4, 2, 0, 0][sR]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_user_group_mono;
},
function(){
const ui_volume_high_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const roundBox = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };

  function drawScene(f) {
    const t = f % 24;
    const kick = t >= 2 && t <= 6 ? 2.5 : 0;

    // 1. Chunky deep-navy ink speaker cabinet & flared horn cone
    layer((tb) => {
      const bx0 = 18 - kick, bx1 = 44 - kick, by0 = 55, by1 = 101;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          if (!roundBox(x, y, bx0, by0, bx1, by1, 7)) continue;
          const v = (y - by0) / (by1 - by0);
          let l = 0.28 - v * 0.22;
          if (y <= by0 + 5) l = 0.96;
          if (y >= by1 - 5) l = 0.04;
          setPx(tb, x, y, ink(clamp(l), x, y));
        }
      }
      const cx0 = 41, cx1 = 76 + kick;
      for (let x = cx0; x <= cx1; x++) {
        const u = (x - cx0) / (cx1 - cx0);
        const top = 55 - u * 25;
        const bot = 101 + u * 25;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const v = (y - top) / (bot - top || 1);
          let l = 0.34 - v * 0.28;
          // Glossy crisp pure-white upper bevel slope across horn
          if (y <= top + 6.5) l = 1.0;
          else if (y >= bot - 6) l = 0.02;
          // Metallic vertical front rim lip
          if (x >= cx1 - 5) l = v < 0.4 ? 0.96 : v < 0.72 ? 0.45 : 0.08;
          if (kick && x >= cx1 - 7) l = Math.min(1, l + 0.16);
          let c = ink(clamp(l), x, y);
          // Fine horizontal engraving hatch in lower cone shadow
          if (v > 0.58 && y < bot - 6 && x < cx1 - 5 && (y % 4 === 0)) c = 1;
          setPx(tb, x, y, c);
        }
      }
    }, 3);

    // 2. Three strong sequential sound-wave arcs pulsing inner -> outer
    const waves = [
      { r: 19.5, ha: 0.88, th: 5.2, peak: 4 },
      { r: 36.5, ha: 0.96, th: 5.5, peak: 10 },
      { r: 53.5, ha: 1.0, th: 5.8, peak: 16 }
    ];
    const acx = 78, acy = 78;
    for (const w of waves) {
      const dt = Math.min(Math.abs(t - w.peak), 24 - Math.abs(t - w.peak));
      const lit = dt < 6 ? Math.cos((dt / 6) * Math.PI * 0.5) : 0;
      const push = Math.round(lit * 2.5);
      layer((tb) => {
        const steps = Math.max(36, Math.ceil(w.r * w.ha * 4));
        for (let i = 0; i <= steps; i++) {
          const a = -w.ha + (i / steps) * (w.ha * 2);
          const xC = acx + push + Math.cos(a) * w.r;
          const yC = acy + Math.sin(a) * w.r;
          const cap = Math.min(i, steps - i);
          const eff = cap < 5 ? (cap / 5) * w.th : w.th;
          for (let dr = -eff; dr <= eff; dr += 0.55) {
            const xx = xC + Math.cos(a) * dr, yy = yC + Math.sin(a) * dr;
            let l = lit > 0.35
              ? (Math.abs(dr) < eff * 0.45 ? 1.0 : 0.72)
              : (0.28 + (a < 0 ? 0.14 : -0.1));
            setPx(tb, xx, yy, ink(clamp(l), xx, yy));
          }
        }
      }, 3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_volume_high_mono;
},
function(){
const ui_volume_low_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const roundBox = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const wShift = Math.round(pulse * 3.2);

    // 1. Generously scaled deep-ink speaker cabinet & flared horn cone
    layer((tb) => {
      const bx0 = 25, bx1 = 55, by0 = 53, by1 = 103;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          if (!roundBox(x, y, bx0, by0, bx1, by1, 7)) continue;
          const v = (y - by0) / (by1 - by0);
          let l = 0.28 - v * 0.22;
          if (y <= by0 + 5) l = 0.96;
          if (y >= by1 - 5) l = 0.04;
          setPx(tb, x, y, ink(clamp(l), x, y));
        }
      }
      const cx0 = 52, cx1 = 94;
      for (let x = cx0; x <= cx1; x++) {
        const u = (x - cx0) / (cx1 - cx0);
        const top = 53 - u * 28;
        const bot = 103 + u * 28;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const v = (y - top) / (bot - top || 1);
          let l = 0.34 - v * 0.28;
          if (y <= top + 6.5) l = 1.0;
          else if (y >= bot - 6) l = 0.02;
          if (x >= cx1 - 5) l = v < 0.4 ? 0.96 : v < 0.72 ? 0.45 : 0.08;
          let c = ink(clamp(l), x, y);
          if (v > 0.58 && y < bot - 6 && x < cx1 - 5 && (y % 4 === 0)) c = 1;
          setPx(tb, x, y, c);
        }
      }
    }, 3);

    // 2. Single modest gentle sound-wave arc breathing calmly on right
    layer((tb) => {
      const acx = 96 + wShift, acy = 78;
      const r = 24 + pulse * 2.2;
      const ha = 0.76 + pulse * 0.06;
      const th = 5.5;
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const a = -ha + (i / steps) * (ha * 2);
        const xC = acx + Math.cos(a) * r, yC = acy + Math.sin(a) * r;
        const cap = Math.min(i, steps - i);
        const eff = cap < 5 ? (cap / 5) * th : th;
        for (let dr = -eff; dr <= eff; dr += 0.55) {
          const xx = xC + Math.cos(a) * dr, yy = yC + Math.sin(a) * dr;
          let l = 0.45 + pulse * 0.48 + (a < 0 ? 0.12 : -0.14);
          if (pulse > 0.55 && Math.abs(dr) < eff * 0.42) l = 1.0;
          setPx(tb, xx, yy, ink(clamp(l), xx, yy));
        }
      }
    }, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_volume_low_mono;
}
]);
