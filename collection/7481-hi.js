window.pixelBatch("7481-hi",[
function(){
const ui_web_before_after_slider_hi = (() => {
  // 前後比較スライダーUI（左・淡灰色／右・鮮やかな青空／丸つまみ往復）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#1e2336");
  const FRAME = R("#8e98ad", "#b5bfd1", "#d4dceb", "#edf1f8", "#ffffff");

  // Before (muted cool pale-gray) & After (vivid crisp blue sky & sunlit green hills) ramps
  const G_SKY = R("#b8bfcc", "#cad0dc", "#dadee8", "#e8ebf2");
  const G_CLOUD = R("#ccd3de", "#e1e5ec", "#f2f4f7");
  const G_SUN = R("#cbd1dc", "#dfe4ec", "#eff2f6");
  const G_MTN = R("#9ca5b5", "#b2bac8", "#c9d0dc");
  const G_HILL = R("#747d8e", "#8b94a4", "#a4adb9", "#bfc7d2");

  const C_SKY = R("#1e62c7", "#2e84e3", "#4ca8f5", "#7ecbff", "#bae6ff");
  const C_CLOUD = R("#bde0ff", "#e0f2ff", "#ffffff");
  const C_SUN = R("#ffbc33", "#ffde59", "#fff9bf");
  const C_MTN = R("#335d96", "#4b7cb8", "#6da4db", "#a8cff2");
  const C_HILL1 = R("#2f8749", "#46ab5a", "#66cc72", "#92e874");
  const C_HILL2 = R("#1f6e3c", "#30964c", "#4fbf5c", "#7ee068");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rrDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function sceneColor(x, y, isAfter) {
    const gNoise = (hash2(x, y) - 0.5) * 0.04;
    // Fluffy layered clouds in upper left & upper right
    const c1 = Math.hypot((x - 48) / 17, (y - 59) / 8.5) <= 1 ||
               Math.hypot((x - 63) / 11, (y - 57) / 6.8) <= 1 ||
               Math.hypot((x - 37) / 9, (y - 62) / 5.5) <= 1;
    const c2 = Math.hypot((x - 108) / 16, (y - 54) / 7.5) <= 1 ||
               Math.hypot((x - 122) / 10, (y - 56) / 5.8) <= 1;
    // Sun orb peeking on upper-right sky
    const sunD = Math.hypot(x - 118, y - 66);
    // Distant alpine mountain peak + sunlit snow cap
    const mtn = 102 - Math.max(0, 34 - Math.abs(x - 84) * 0.85);
    const snowLine = mtn + 10 + Math.sin(x * 0.35) * 2.5;
    // Rolling meadow hills (two overlapping curves)
    const hillBack = 104 + Math.sin(x * 0.06 + 0.5) * 8.5;
    const hillFront = 116 + Math.sin(x * 0.048 + 2.4) * 6.0;

    if (y >= hillFront) {
      const top = clamp(1 - (y - hillFront) / 18 + gNoise, 0, 1);
      if (y < hillFront + 2.2) return isAfter ? C_HILL2[3] : G_HILL[3];
      return isAfter ? pick(C_HILL2, top, x, y, 0.5) : pick(G_HILL, top * 0.65, x, y, 0.45);
    }
    if (y >= hillBack) {
      const top = clamp(1 - (y - hillBack) / 16 + gNoise, 0, 1);
      if (y < hillBack + 1.8) return isAfter ? C_HILL1[3] : G_HILL[3];
      return isAfter ? pick(C_HILL1, top, x, y, 0.45) : pick(G_HILL, clamp(top * 0.72 + 0.2, 0, 1), x, y, 0.45);
    }
    if (y >= mtn) {
      const isLeft = x < 84;
      if (y < snowLine && isAfter) return isLeft ? hex("#eef6ff") : hex("#c4ddf2");
      if (y < snowLine && !isAfter) return isLeft ? hex("#e8ecf2") : hex("#cfd6e0");
      return isAfter ? (isLeft ? C_MTN[2] : C_MTN[0]) : (isLeft ? G_MTN[2] : G_MTN[0]);
    }
    if (sunD <= 10.5) {
      const sl = clamp(1 - sunD / 10.5, 0, 1);
      return isAfter ? pick(C_SUN, sl, x, y, 0.25) : pick(G_SUN, sl, x, y, 0.25);
    }
    if (c1 || c2) {
      const topL = clamp(1 - (y - 47) / 20, 0, 1);
      return isAfter ? pick(C_CLOUD, topL, x, y, 0.35) : pick(G_CLOUD, topL, x, y, 0.35);
    }
    // Smooth sky gradient
    const skyT = clamp((y - 34) / 76 + gNoise * 0.5, 0, 1);
    return isAfter ? pick(C_SKY, skyT, x, y, 0.6) : pick(G_SKY, skyT, x, y, 0.55);
  }

  // Precompute static frame shell + both scenic layers for ultra-fast rendering
  const frameBuf = new Uint32Array(N * N);
  const beforeBuf = new Uint32Array(N * N);
  const afterBuf = new Uint32Array(N * N);
  const viewMask = new Uint8Array(N * N);

  {
    main.fill(0);
    // Subtle dark drop shadow beneath rounded card frame
    part(() => {
      for (let y = 34; y <= 140; y++) {
        for (let x = 14; x <= 149; x++) {
          if (rrDist(x, y, 16, 35, 147, 138, 17) <= 0) px(x, y, hex("#323a52"));
        }
      }
    }, OUT, 2);

    // Outer sleek rounded white/silver card bezel frame
    part(() => {
      for (let y = 27; y <= 135; y++) {
        for (let x = 14; x <= 149; x++) {
          const dOut = rrDist(x, y, 16, 29, 147, 132, 17);
          if (dOut > 0) continue;
          const dIn = rrDist(x, y, 23, 36, 140, 125, 11);
          const idx = y * N + x;
          if (dIn <= 0) {
            viewMask[idx] = 1;
            let bc = sceneColor(x, y, false);
            let ac = sceneColor(x, y, true);
            // Crisp inner recessed bevel along top lip of viewport
            if (dIn > -2.0 && y < 48) { bc = hex("#96a0b0"); ac = hex("#2161b5"); }
            else if (dIn > -3.5 && y < 48) { bc = hex("#b0b8c7"); ac = hex("#3079cf"); }
            beforeBuf[idx] = bc;
            afterBuf[idx] = ac;
            px(x, y, bc);
            continue;
          }
          // Beveled white/silver frame rim shading
          let l = 0.85 - (y - 29) / 145 - (x - 16) / 360;
          if (dOut > -2.0) l = y < 80 ? 0.98 : 0.25;
          else if (dIn < 1.8) l = y < 80 ? 0.35 : 0.86;
          px(x, y, pick(FRAME, clamp(l, 0, 1), x, y, 0.35));
        }
      }
    }, OUT, 2);
    frameBuf.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(frameBuf);

    // Smooth divider glide centered cleanly at x=82 (sweeps 48..116)
    const splitX = Math.round(82 + Math.sin((f / 48) * Math.PI * 2) * 34);

    for (let y = 34; y <= 127; y++) {
      const row = y * N;
      for (let x = 21; x <= 142; x++) {
        const i = row + x;
        if (!viewMask[i]) continue;
        main[i] = x > splitX ? afterBuf[i] : beforeBuf[i];
      }
    }

    // Subtle crisp glass sheen diagonal glint across vivid right pane
    for (let y = 39; y <= 50; y++) {
      const sx = splitX + 6 + (50 - y);
      if (sx > splitX + 4 && sx < 134 && viewMask[y * N + sx]) {
        main[y * N + sx] = hex("#c7ebff");
        if (viewMask[y * N + sx + 1]) main[y * N + sx + 1] = hex("#a4dcff");
      }
    }

    // Crisp vertical divider line between BEFORE (left gray) & AFTER (right sky blue)
    part(() => {
      for (let y = 31; y <= 130; y++) {
        px(splitX - 2, y, hex("#434e6b"));
        px(splitX - 1, y, hex("#dfe8f5"));
        px(splitX, y, hex("#ffffff"));
        px(splitX + 1, y, hex("#ffffff"));
        px(splitX + 2, y, hex("#d4e4f7"));
      }
    }, OUT, 2);

    // Tactile sculpted circular draggable knob handle with opposing left/right chevron arrows
    const ky = 81;
    part(() => {
      // Soft knob drop shadow onto divider & photo
      for (let y = ky - 16; y <= ky + 20; y++) {
        for (let x = splitX - 17; x <= splitX + 17; x++) {
          if (Math.hypot(x - splitX, y - (ky + 3)) <= 16.5) px(x, y, hex("#485778"));
        }
      }
      // Glossy 3D white circular disc with subtle azure lower rim bounce
      for (let y = ky - 17; y <= ky + 17; y++) {
        for (let x = splitX - 17; x <= splitX + 17; x++) {
          const dx = x - splitX, dy = y - ky;
          const d = Math.hypot(dx, dy);
          if (d > 16.0) continue;
          if (d > 13.5) px(x, y, dy < 0 ? hex("#ffffff") : hex("#b0c1db"));
          else if (dy > 8) px(x, y, hex("#dde6f5"));
          else if (dy < -8 && Math.abs(dx) < 9) px(x, y, hex("#ffffff"));
          else px(x, y, pick(FRAME, clamp(0.95 - dy * 0.01 - dx * 0.004, 0, 1), x, y, 0.25));
        }
      }
      // Tiny recessed hairline center tick groove on knob
      for (let dy = -6; dy <= 6; dy++) px(splitX, ky + dy, hex("#c8d5e8"));
      // Left arrow chevron (slate blue)
      for (let s = 0; s <= 5; s++) {
        const ax = splitX - 9 + s;
        for (let dy = -s; dy <= s; dy++) {
          px(ax, ky + dy, s >= 4 ? hex("#285a99") : hex("#3c78bf"));
        }
      }
      // Right arrow chevron (vivid azure)
      for (let s = 0; s <= 5; s++) {
        const ax = splitX + 9 - s;
        for (let dy = -s; dy <= s; dy++) {
          px(ax, ky + dy, s >= 4 ? hex("#1c67c2") : hex("#3294f5"));
        }
      }
    }, OUT, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_web_before_after_slider_hi;
},
function(){
const elephant_trunk_curl_hi = (() => {
  // くるんと巻くゾウの長い鼻（深い皺・象牙の付け根・器用に開く二つの指状突起）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#221b2b");
  const SKIN = R("#383447", "#4c485e", "#635f78", "#7c7894", "#9894b0", "#b5b1cc", "#d0cde0", "#e3e1f0");
  const IVORY = R("#947c5d", "#bda582", "#e0cca6", "#f2e5c9", "#fffdf2");
  const NOSTRIL = R("#4d2534", "#783f52", "#a66478", "#cf8c9e");

  // Precompute fast leathery noise table once at init
  const noiseLUT = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      noiseLUT[y * N + x] = (hash2(x >> 1, y >> 1) - 0.5) * 0.10 + (hash2(x, y) - 0.5) * 0.05;
    }
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(Math.round(x), Math.round(y), c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
            (thick >= 2 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static brow/cheek/eye anchor & gleaming curved ivory tusk
  const browBuf = new Uint32Array(N * N);
  const tuskBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    part(() => {
      // Sculpted elephant brow/temple dome visible cleanly above trunk root
      oval(42, 48, 24, 27, (x, y, u, v) => {
        const leather = noiseLUT[y * N + x];
        return pick(SKIN, clamp(0.58 - u * 0.32 - v * 0.38 + leather, 0, 1), x, y, 0.45);
      });
      // Soft curved brow ridge crease
      seg(24, 34, 43, 35, SKIN[1], 2);
      // Warm gentle kindly elephant eye clearly visible above cheek & tusk
      oval(36, 44, 5.2, 5.2, OUT);
      oval(35, 43, 2.2, 2.2, hex("#fffef8"));
      px(38, 45, hex("#a8b2cc"));
      // Soft wrinkled lower eyelid & cheek creases
      seg(29, 51, 41, 51, SKIN[1], 1);
      seg(25, 57, 34, 60, SKIN[1], 1);
      seg(27, 63, 36, 65, SKIN[2], 1);
    }, OUT, 2);
    browBuf.set(main);

    main.fill(0);
    part(() => {
      // Prominent gracefully curved gleaming ivory tusk emerging in front of cheek
      poly([
        [26, 65], [44, 71], [66, 86], [76, 94], [61, 95], [46, 90], [29, 80], [22, 71]
      ], (x, y) => {
        const ridge = Math.sin((x + y) * 0.32) * 0.04;
        const l = clamp(0.95 - (y - 65) / 34 - (x - 22) / 145 + ridge, 0, 1);
        return pick(IVORY, l, x, y, 0.35);
      });
      seg(30, 69, 66, 90, IVORY[4], 2);
    }, OUT, 2);
    tuskBuf.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(browBuf);

    const ph = (f / 48) * Math.PI * 2;
    const curl = 0.5 + 0.5 * Math.cos(ph); // 1.0 curled gracefully .. 0.0 extended forward-down
    const openAmt = 1.0 - curl;

    // Trunk spline originating cleanly below-right of visible eye
    const segs = 26;
    const pts = [];
    let cx = 62, cy = 58;
    let ang = 0.96 - curl * 0.12;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const r = 19.5 * (1 - t * 0.56);
      pts.push({ x: cx, y: cy, ang, r, t });
      const step = 4.15 - curl * 0.40;
      const bend = -(0.025 + curl * 0.155) * Math.pow(t, 0.92) - curl * 0.13 * Math.pow(t, 2.2);
      ang += bend;
      cx += Math.cos(ang) * step;
      cy += Math.sin(ang) * step;
    }

    // Muscular grey trunk drawn fast via scanline chords + precomputed noiseLUT
    part(() => {
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const nx = -Math.sin(p.ang), ny = Math.cos(p.ang);
        const r = p.r, r2 = r * r, invR = 1 / r;
        const pcx = Math.round(p.x), pcy = Math.round(p.y);
        const R0 = Math.floor(r);
        const phase = i / 2.4;
        const frac = phase - Math.floor(phase);
        const isDeep = (i >= 2 && i <= segs - 2 && frac < 0.24);
        const isRidge = (i >= 2 && i <= segs - 2 && frac >= 0.24 && frac < 0.52);

        for (let dy = -R0; dy <= R0; dy++) {
          const sy = pcy + dy;
          if (sy < 4 || sy > N - 5) continue;
          const dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
          const row = sy * N;
          for (let dx = -dxMax; dx <= dxMax; dx++) {
            const sx = pcx + dx;
            if (sx < 4 || sx > N - 5) continue;
            const cross = (dx * nx + dy * ny) * invR;
            let l = 0.56 - cross * 0.44 + noiseLUT[row + sx];
            if (isDeep && cross > -0.78 && cross < 0.58) l -= 0.34;
            else if (isRidge && cross > -0.82 && cross < 0.14) l += 0.18;
            const b = (BAYER[(sy & 3) * 4 + (sx & 3)] + 0.5) / 16 - 0.5;
            const ci = clamp(Math.floor(clamp(l, 0, 1) * 8 + b * 0.48), 0, 7);
            temp[row + sx] = SKIN[ci];
          }
        }
        if (pcx - R0 < bx0) bx0 = pcx - R0;
        if (pcx + R0 > bx1) bx1 = pcx + R0;
        if (pcy - R0 < by0) by0 = pcy - R0;
        if (pcy + R0 > by1) by1 = pcy + R0;
      }

      // Two dexterous opposing finger-like prehensile lobes at trunk tip
      const tip = pts[pts.length - 1];
      const spread = 0.40 + openAmt * 0.54;
      const f1 = tip.ang - spread;
      const f2 = tip.ang + spread;
      const tx = tip.x, ty = tip.y;

      // Soft dusty-pink nostril rim inside open tip
      oval(tx + Math.cos(tip.ang) * 4.0, ty + Math.sin(tip.ang) * 4.0, 5.2, 4.4, (x, y, u, v) => {
        const rr = Math.hypot(u, v);
        return pick(NOSTRIL, clamp(0.75 - rr * 0.65, 0, 1), x, y, 0.3);
      });

      // Upper longer elephant trunk finger lobe
      const f1x = tx + Math.cos(f1) * 16.5, f1y = ty + Math.sin(f1) * 16.5;
      poly([
        [tx + Math.cos(f1 - 1.45) * 5.6, ty + Math.sin(f1 - 1.45) * 5.6],
        [f1x, f1y],
        [tx + Math.cos(f1 + 1.45) * 4.2, ty + Math.sin(f1 + 1.45) * 4.2]
      ], (x, y) => pick(SKIN, clamp(0.86 - (y - Math.min(ty, f1y)) / 20, 0, 1), x, y, 0.35));

      // Lower opposing thumb lobe
      const f2x = tx + Math.cos(f2) * 12.6, f2y = ty + Math.sin(f2) * 12.6;
      poly([
        [tx + Math.cos(f2 - 1.45) * 4.0, ty + Math.sin(f2 - 1.45) * 4.0],
        [f2x, f2y],
        [tx + Math.cos(f2 + 1.45) * 5.0, ty + Math.sin(f2 + 1.45) * 5.0]
      ], (x, y) => pick(SKIN, clamp(0.66 - (y - Math.min(ty, f2y)) / 16, 0, 1), x, y, 0.35));
    }, OUT, 2);

    // Composite cached curved ivory tusk cleanly in front
    for (let i = 0; i < N * N; i++) {
      if (tuskBuf[i]) main[i] = tuskBuf[i];
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elephant_trunk_curl_hi;
},
function(){
const apothecaries_pill_roller_hi = (() => {
  // 木製丸薬板（マホガニー木目・深い半円真鍮溝・ころころ往復する白い丸薬）12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#26151c");
  const OUT_PILL = hex("#2d2c40");

  const WOOD = R("#381911", "#522516", "#70361b", "#8f4a24", "#ad602e", "#c9793b", "#de9452", "#f0b473");
  const BRASS = R("#3d250a", "#633f10", "#8f6019", "#bd8624", "#e3b138", "#f7d466", "#fff4b8");
  const PILL = R("#8e9ab0", "#aeb9cc", "#cfd7e6", "#e6ecf5", "#f5f8fc", "#ffffff");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const gx0 = 33, gx1 = 131, gy0 = 60, gy1 = 102;
  const grooveCount = 6;

  // Precompute static antique mahogany board & deeply fluted brass pill-forming plate
  const baseBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // Cast shadow beneath wooden apothecary board
    part(() => {
      poly([[18, 111], [140, 111], [147, 130], [25, 130]], hex("#2c1d24"));
    }, OUT, 2);

    // Tilted antique mahogany wood base board + thick cabinet skirt + brass corner brackets
    part(() => {
      // Top surface wood slab with realistic swirling wood grain
      poly([[21, 51], [143, 51], [148, 108], [16, 108]], (x, y) => {
        const g1 = Math.sin(x * 0.1 + y * 0.36 + Math.sin(x * 0.05) * 2.0) * 0.12;
        const g2 = (hash2(x >> 1, y) - 0.5) * 0.06;
        let l = clamp(0.62 - (y - 51) / 110 - (x - 21) / 300 + g1 + g2, 0, 1);
        if (y <= 55) l = clamp(l + 0.22, 0, 1);
        if (y >= 104) l = clamp(l + 0.14, 0, 1);
        return pick(WOOD, l, x, y, 0.5);
      });
      // Thick front wooden cabinet skirt facing viewer
      poly([[16, 108], [148, 108], [146, 125], [18, 125]], (x, y) => {
        const g = Math.sin(x * 0.14 + y * 0.5) * 0.06;
        if (y <= 110) return pick(WOOD, clamp(0.84 - (x - 16) / 360, 0, 1), x, y, 0.3);
        const l = clamp(0.46 - (y - 110) / 36 - (x - 16) / 360 + g, 0, 1);
        return pick(WOOD, l, x, y, 0.45);
      });
      // Brass reinforcement corner brackets & rivets
      for (const [bx, lit] of [[21, 0.72], [134, 0.52]]) {
        rect(bx, 109, 9, 14, (x, y) => pick(BRASS, clamp(lit - (y - 109) / 28 - (x - bx) / 22, 0, 1), x, y, 0.3));
        oval(bx + 2.5, 112, 1.3, 1.3, BRASS[6]);
        oval(bx + 6.5, 120, 1.3, 1.3, BRASS[1]);
      }
      // Subtle inlaid decorative brass line across front apron
      seg(36, 116, 128, 116, BRASS[5], 2);
      seg(36, 118, 128, 118, BRASS[1], 1);
      // Four turned wooden corner pegs
      for (const [px0, py0] of [[26, 56], [138, 56], [23, 102], [141, 102]]) {
        oval(px0, py0, 2.2, 1.8, (x, y, u, v) => pick(BRASS, clamp(0.75 - v * 0.4 - u * 0.3, 0, 1), x, y, 0.2));
      }
    }, OUT, 2);

    // Deeply fluted antique brass plate with 6 wide semicircular grooves
    part(() => {
      poly([[gx0 - 3, gy0 - 2], [gx1 + 3, gy0 - 2], [gx1 + 5, gy1 + 3], [gx0 - 5, gy1 + 3]], BRASS[1]);
      for (let y = gy0; y <= gy1; y++) {
        const v = (y - gy0) / (gy1 - gy0);
        const xL = gx0 - v * 3.4;
        const xR = gx1 + v * 3.4;
        const span = xR - xL;
        for (let x = Math.round(xL); x <= Math.round(xR); x++) {
          const u = (x - xL) / span;
          const slot = (u * grooveCount) % 1;
          const brush = (hash2(x, y >> 1) - 0.5) * 0.05;
          // Semicircular concave trough light profile
          const ridge = Math.abs(Math.sin(slot * Math.PI));
          let l;
          if (slot < 0.09 || slot > 0.91) l = 0.94; // razor-bright brass divider ridge crest
          else if (slot < 0.5) l = clamp(0.55 - ridge * 0.44 + brush, 0, 1); // left concave wall shadowed
          else l = clamp(0.32 + Math.pow(slot - 0.5, 0.85) * 1.15 + brush, 0, 1); // right concave wall catching light
          if (y <= gy0 + 1) l = (slot < 0.1 || slot > 0.9) ? 0.98 : 0.12;
          px(x, y, pick(BRASS, l, x, y, 0.4));
        }
      }
      // Curved brass lip shadows at front mouth of grooves
      for (let g = 0; g < grooveCount; g++) {
        const cx = gx0 - 3.4 + (g + 0.5) * ((gx1 - gx0 + 6.8) / grooveCount);
        seg(cx - 5, gy1 + 2, cx + 5, gy1 + 2, BRASS[0], 2);
      }
    }, OUT, 2);

    baseBuf.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.set(baseBuf);

    const roll = Math.sin((f / 36) * Math.PI * 2);
    const py = 80 + roll * 10.5;
    const v = (py - gy0) / (gy1 - gy0);
    const xL = gx0 - v * 3.4;
    const span = (gx1 + v * 3.4) - xL;

    // 6 glossy white apothecary pills rolling smoothly back-and-forth together along brass flutes
    for (let g = 0; g < grooveCount; g++) {
      const pcx = xL + (g + 0.5) * (span / grooveCount);
      const squash = 1.0 - Math.abs(Math.cos((f / 36) * Math.PI * 2)) * 0.1;
      const rx = 6.8, ry = 7.4 * squash;
      // Soft shadow beneath each rolling pill inside its brass trough
      oval(pcx, py + 5.2, 6.2, 3.0, hex("#3a220c"));
      part(() => {
        oval(pcx, py, rx, ry, (x, y, u, vv) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - vv * vv));
          const rotShift = Math.sin((f / 36) * Math.PI * 2) * 0.25;
          const l = clamp(0.18 + 0.85 * Math.max(0, -0.35 * u - 0.52 * (vv + rotShift) + 0.65 * z), 0, 1);
          return pick(PILL, l, x, y, 0.35);
        });
        px(pcx - 2, py - 3, hex("#ffffff"));
        px(pcx - 1, py - 3, hex("#ffffff"));
        px(pcx - 2, py - 2, hex("#ffffff"));
      }, OUT_PILL, 1);
    }

    // Companion handheld wooden & brass roller bar gliding across top ridge in sync
    const barY = 42 + Math.round(roll * 4.0);
    part(() => {
      poly([[27, barY], [137, barY], [140, barY + 11], [24, barY + 11]], (x, y) => {
        const g = Math.sin(x * 0.14 + y * 0.5) * 0.06;
        const l = clamp(0.86 - (y - barY) / 14 - (x - 27) / 360 + g, 0, 1);
        return pick(WOOD, l, x, y, 0.4);
      });
      // Sculpted turned mahogany side handle knobs
      oval(21, barY + 5.5, 7.6, 5.8, (x, y, u, vv) => pick(WOOD, clamp(0.75 - vv * 0.45 - u * 0.2, 0, 1), x, y, 0.35));
      oval(143, barY + 5.5, 7.6, 5.8, (x, y, u, vv) => pick(WOOD, clamp(0.72 - vv * 0.45 - u * 0.2, 0, 1), x, y, 0.35));
      // Brushed brass underside groove strip
      seg(30, barY + 11, 134, barY + 11, BRASS[5], 2);
      seg(30, barY + 12, 134, barY + 12, BRASS[2], 1);
    }, OUT, 2);

    // Subtle delicate polish gleam popping on smooth white pills
    const sp = f % 18;
    if (sp < 7) {
      const idx = f < 18 ? 1 : 4;
      const sx = Math.round(xL + (idx + 0.5) * (span / grooveCount) - 2);
      const sy = Math.round(py - 4);
      const r = [0, 2, 4, 5, 3, 2, 0][sp];
      if (r > 0) {
        part(() => {
          px(sx, sy, hex("#ffffff"));
          for (let k = 1; k <= r; k++) {
            const c = k >= r - 1 ? hex("#fff4c4") : hex("#ffffff");
            px(sx - k, sy, c); px(sx + k, sy, c);
            px(sx, sy - k, c); px(sx, sy + k, c);
          }
        }, hex("#4a3624"), 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apothecaries_pill_roller_hi;
},
function(){
const tarot_spread_cloth_hi = (() => {
  // 紫ベルベット布に並ぶ三枚のタロット占い札（中央が返り黄金の太陽紋様が輝く）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#1a0e26");
  const OUT_SPARK = hex("#361b54");

  const VELVET = R("#1a0a33", "#2b124d", "#401d6e", "#572a8f", "#713bb0", "#8d52cc");
  const GOLD = R("#61390c", "#965d16", "#cc8c22", "#f0be3e", "#ffe078", "#fff7c8");
  const INDIGO = R("#0f1538", "#172254", "#223273", "#314896");
  const PARCHMENT = R("#d4be92", "#e6d4ad", "#f2e5c6", "#fcf3da", "#fffbe8");

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCardBack(cx, cy, ang, sxScale) {
    const hw = 19.5 * Math.max(0.08, sxScale);
    const hh = 31.5;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let ly = -hh; ly <= hh; ly += 0.5) {
        for (let lx = -hw; lx <= hw; lx += 0.5) {
          const x = cx + lx * ca - ly * sa;
          const y = cy + lx * sa + ly * ca;
          const ax = Math.abs(lx) / hw, ay = Math.abs(ly) / hh;
          if (ax > 0.87 || ay > 0.9) {
            px(x, y, pick(GOLD, clamp(0.86 - (lx + ly) / 90, 0, 1), x, y, 0.25));
          } else if (ax > 0.78 || ay > 0.82) {
            px(x, y, hex("#3a225e"));
          } else if (ax > 0.72 || ay > 0.78) {
            px(x, y, GOLD[2]);
          } else {
            const ux = lx / Math.max(0.12, sxScale);
            const r = Math.hypot(ux, ly);
            const grain = (hash2(Math.round(x), Math.round(y)) - 0.5) * 0.05;
            let c = pick(INDIGO, clamp(0.68 - r / 38 + grain, 0, 1), x, y, 0.4);
            if (sxScale > 0.3) {
              const axu = Math.abs(ux), ayu = Math.abs(ly);
              // Ornate centered golden compass star emblem (no text)
              const mainStar = (axu < 1.9 && ayu < 9.5) || (ayu < 1.9 && axu < 9.5) || (axu + ayu < 6.0);
              const diagStar = Math.abs(axu - ayu) < 1.3 && r < 7.2;
              if (mainStar || diagStar) c = r < 2.5 ? GOLD[5] : GOLD[3];
              // Tiny diamond star dots in four corners
              if (Math.abs(axu - 10) < 1.4 && Math.abs(ayu - 18) < 1.4) c = GOLD[4];
              // Subtle tiny decorative ring around center star
              if (Math.abs(r - 11.5) < 0.7) c = GOLD[2];
            }
            px(x, y, c);
          }
        }
      }
    }, OUT, 2);
  }

  // Precompute static purple velvet spread cloth, double-gold trim, tassels & left/right fanned cards
  const baseBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    part(() => {
      const cloth = [[34, 44], [130, 44], [148, 121], [16, 121]];
      poly(cloth, (x, y) => {
        const leftEdge = 34 - (y - 44) * (18 / 77);
        const rightEdge = 130 + (y - 44) * (18 / 77);
        const dMin = Math.min(y - 44, 121 - y, x - leftEdge, rightEdge - x);
        if (dMin < 3.0) return pick(GOLD, clamp(0.84 - (y - 44) / 140, 0, 1), x, y, 0.3);
        if (dMin < 5.0) return GOLD[0];
        if (dMin >= 7.8 && dMin < 9.6) return GOLD[2];
        // Rich plush velvet sheen waves + woven velvet pile noise
        const weave = (hash2(x, y) - 0.5) * 0.08 + (hash2(x >> 1, y >> 1) - 0.5) * 0.06;
        const fold = Math.sin(x * 0.075 + y * 0.055) * 0.25 + Math.cos(x * 0.045 - y * 0.08) * 0.2;
        return pick(VELVET, clamp(0.5 + fold + weave, 0, 1), x, y, 0.5);
      });
      // Draped fabric skirt thickness along front edge
      poly([[16, 121], [148, 121], [148, 128], [16, 128]], (x, y) => {
        if (y === 121) return GOLD[5];
        return ((x >> 3) & 1) ? VELVET[1] : VELVET[2];
      });
      // Hanging antique gold silk tassels at front corners
      for (const tx of [19, 145]) {
        rect(tx - 3, 122, 7, 4, GOLD[4]);
        poly([[tx - 4, 126], [tx + 4, 126], [tx + 5, 134], [tx - 5, 134]], (x, y) => {
          return pick(GOLD, clamp(0.65 - (y - 126) / 14 + (((x - tx) & 1) ? 0.14 : -0.1), 0, 1), x, y, 0.25);
        });
      }
      // Deep velvet shadow cast under fanned cards
      oval(82, 102, 48, 14, hex("#160829"));
    }, OUT, 2);

    // Side fanned tarot cards (starry midnight-indigo backs)
    drawCardBack(45, 83, -0.34, 1.0);
    drawCardBack(119, 83, 0.34, 1.0);
    baseBuf.set(main);
  }

  function drawSunCardFront(cx, cy, sxScale, f) {
    const hw = 22.0 * Math.max(0.08, sxScale);
    const hh = 34.5;
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 4);
    const rayRot = (f / 48) * Math.PI * 2;
    part(() => {
      for (let ly = -hh; ly <= hh; ly += 0.5) {
        for (let lx = -hw; lx <= hw; lx += 0.5) {
          const x = cx + lx, y = cy + ly;
          const ax = Math.abs(lx) / hw, ay = Math.abs(ly) / hh;
          if (ax > 0.89 || ay > 0.92) {
            px(x, y, pick(GOLD, clamp(0.88 - (lx + ly) / 96, 0, 1), x, y, 0.25));
          } else if (ax > 0.82 || ay > 0.86) {
            px(x, y, GOLD[1]);
          } else if (ax > 0.78 || ay > 0.83) {
            px(x, y, GOLD[3]);
          } else {
            const ux = lx / Math.max(0.14, sxScale);
            const r = Math.hypot(ux, ly + 3.5);
            const tex = (hash2(Math.round(x), Math.round(y)) - 0.5) * 0.05;
            let l = clamp(0.9 - r / 38 + pulse * 0.08 + tex, 0, 1);
            let c = pick(PARCHMENT, l, x, y, 0.45);

            if (sxScale > 0.22) {
              // Beaming golden solar emblem with 12 crisp alternating rays (ZERO text!)
              const ang = Math.atan2(ly + 3.5, ux);
              const wave = Math.cos(ang * 12 + rayRot);
              const inRay = r >= 9.5 && r <= 18.8 + wave * 3.4 && wave > 0.22;
              const inDisc = r <= 10.6;
              if (inDisc) {
                if (r > 8.8) c = GOLD[2];
                else c = pick(GOLD, clamp(0.98 - r / 15, 0, 1), x, y, 0.25);
              } else if (inRay) {
                c = r < 15.2 ? GOLD[4] : GOLD[3];
              }
              // Tiny delicate dot motifs at bottom border (no letters/numbers)
              if (ly >= 20 && ly <= 25 && (Math.abs(ux) < 2.2 || Math.abs(Math.abs(ux) - 9.5) < 1.9)) {
                c = Math.hypot(ux - Math.round(ux / 9.5) * 9.5, ly - 22.5) < 2.2 ? GOLD[3] : c;
              }
            }
            px(x, y, c);
          }
        }
      }
      if (sxScale <= 0.22) {
        rect(Math.round(cx - 2), Math.round(cy - hh), 4, Math.round(hh * 2), GOLD[5]);
      }
    }, OUT, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(baseBuf);

    // Center card flips smoothly: frame 0 = open golden sun! -> back -> open again
    const cFlip = Math.cos((f / 48) * Math.PI * 2);
    const lift = Math.round(Math.max(0, cFlip) * 6.0);
    const cy = 78 - lift;
    if (cFlip >= 0) drawSunCardFront(82, cy, cFlip, f);
    else drawCardBack(82, cy, 0, -cFlip);

    // Twinkling golden sparkles celebrating the revealed sun card
    if (cFlip > 0.35) {
      const sp = f % 12;
      if (sp < 7) {
        const r = [0, 2, 4, 6, 4, 2, 0][sp];
        if (r > 0) {
          const sx = f < 24 ? 57 : 107;
          const sy = 40;
          part(() => {
            px(sx, sy, hex("#ffffff"));
            for (let k = 1; k <= r; k++) {
              const c = k >= r - 1 ? GOLD[4] : GOLD[5];
              px(sx - k, sy, c); px(sx + k, sy, c);
              px(sx, sy - k, c); px(sx, sy + k, c);
            }
          }, OUT_SPARK, 1);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tarot_spread_cloth_hi;
},
function(){
const smart_thermostat_dial_hi = (() => {
  // スマート温調ダイヤル（銀色アルミ環・黒OLED円形画面・青から橙へ移り脈打つ温度環）12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function rgb(r, g, b) {
    return (0xff000000 | clamp(Math.round(r), 0, 255) | (clamp(Math.round(g), 0, 255) << 8) | (clamp(Math.round(b), 0, 255) << 16)) >>> 0;
  }
  function lerpCol(a, b, t) {
    return rgb(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.45) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    return ramp[clamp(Math.floor(l * ramp.length + b * d), 0, ramp.length - 1)];
  }

  const OUT = hex("#1b1e2e");
  const CX = 82, CY = 80;
  const ALU = R("#464e63", "#646e85", "#8692a8", "#aab5c9", "#ccd5e3", "#e8eef7", "#ffffff");
  const KNURL = R("#262b3b", "#394054", "#525a70");

  const COOL_D = [24, 92, 176];
  const COOL_M = [52, 182, 255];
  const COOL_H = [184, 242, 255];
  const WARM_D = [194, 58, 20];
  const WARM_M = [255, 134, 38];
  const WARM_H = [255, 232, 148];

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = OUT, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xA = Math.max(2, bx0 - thick), xB = Math.min(N - 3, bx1 + thick);
    const yA = Math.max(2, by0 - thick), yB = Math.min(N - 3, by1 + thick);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static wall-mounted brushed stainless bezel + knurled side skirt + glossy black OLED base
  const baseBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    // Wall-mounted rounded side rim with fine knurled aluminum grip notches
    part(() => {
      for (let y = CY - 58; y <= CY + 68; y++) {
        for (let x = CX - 65; x <= CX + 65; x++) {
          const d = Math.hypot(x - CX, y - (CY + 6.5));
          if (d <= 62.5) {
            const ang = Math.atan2(y - (CY + 6.5), x - CX);
            const knurl = (Math.floor((ang + 4) * 28) & 1) === 0 ? 0.65 : 0.15;
            px(x, y, pick(KNURL, knurl, x, y, 0.25));
          }
        }
      }
    }, OUT, 2);

    // Outer brushed stainless-aluminum dial bezel & dark jet-black OLED screen
    part(() => {
      for (let y = CY - 64; y <= CY + 64; y++) {
        for (let x = CX - 64; x <= CX + 64; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r > 62.2) continue;
          const ang = Math.atan2(dy, dx);

          if (r >= 49.0) {
            // Anisotropic brushed radial aluminum sheen + chamfered edge steps
            const sheen = Math.cos((ang + 2.2) * 2) * 0.28 + (-0.36 * dx - 0.52 * dy) / 62 * 0.42;
            const brush = (hash2(Math.round(ang * 120), Math.round(r >> 1)) - 0.5) * 0.08;
            let step = 0;
            if (r > 59.6) step = -0.32;
            else if (r > 57.5) step = 0.08;
            else if (r < 51.5) step = 0.22;
            px(x, y, pick(ALU, clamp(0.55 + sheen + step + brush, 0, 1), x, y, 0.45));
          } else {
            // Jet-black circular OLED screen with sapphire-glass diagonal sheen
            let sc = r > 45.2 ? hex("#07080d") : r < 27 ? hex("#141926") : hex("#0d101a");
            const diag = dx + dy * 1.1;
            if (r < 45.5 && diag < -14 && diag > -34 && dy < 10) {
              sc = diag > -24 ? hex("#242b40") : hex("#1b2133");
            }
            px(x, y, sc);
          }
        }
      }
    }, OUT, 2);
    baseBuf.set(main);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(baseBuf);

    const warmth = 0.5 - 0.5 * Math.cos((f / 48) * Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 6);
    const ringD = lerpCol(COOL_D, WARM_D, warmth);
    const ringM = lerpCol(COOL_M, WARM_M, warmth);
    const ringH = lerpCol(COOL_H, WARM_H, warmth);
    const bounce = lerpCol([88, 152, 208], [220, 134, 84], warmth);

    const startAng = 2.35;
    const sweepMax = 3.55 + warmth * 1.18;
    const tipAng = startAng + sweepMax;

    // Inner chamfer bounce + segmented glowing LED temperature ring
    for (let y = CY - 52; y <= CY + 52; y++) {
      for (let x = CX - 52; x <= CX + 52; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r >= 49.0 && r <= 51.3) {
          main[y * N + x] = bounce;
          continue;
        }
        if (r < 33.5 || r > 43.8) continue;
        const ang = Math.atan2(dy, dx);
        let rel = ang - startAng;
        while (rel < 0) rel += Math.PI * 2;
        while (rel >= Math.PI * 2) rel -= Math.PI * 2;
        if (rel > 4.73) continue; // clean bottom gap
        const tickGap = Math.floor(rel * 13) !== Math.floor((rel + 0.028) * 13);
        if (tickGap) {
          main[y * N + x] = hex("#080a10");
        } else if (rel <= sweepMax) {
          const tPos = rel / Math.max(0.1, sweepMax);
          const nearEdge = r < 35.2 || r > 42.1;
          if (nearEdge) main[y * N + x] = ringD;
          else if (tPos > 0.86 || (pulse > 0.52 && r > 37.4 && r < 39.8)) main[y * N + x] = ringH;
          else main[y * N + x] = ringM;
        } else {
          main[y * N + x] = hex("#1d2336");
        }
      }
    }

    // Bright glowing white pointer bead riding along active tip of LED ring
    const tx = Math.round(CX + Math.cos(tipAng) * 38.6);
    const ty = Math.round(CY + Math.sin(tipAng) * 38.6);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.6) main[(ty + dy) * N + (tx + dx)] = d <= 2.3 ? hex("#ffffff") : ringH;
      }
    }

    // Soft pulsing inner ambient ring halo around minimalist center emblem (ZERO text/numbers!)
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 15.6 && d >= 13.0) {
          main[(CY + dy) * N + (CX + dx)] = pulse > 0.38 ? ringD : hex("#1f2538");
        }
      }
    }

    if (warmth < 0.48) {
      // Cool mode: clean minimalist cyan snowflake star icon
      for (let k = -10; k <= 10; k++) {
        const c = Math.abs(k) < 3 ? hex("#ffffff") : ringM;
        main[CY * N + (CX + k)] = c;
        main[(CY - 1) * N + (CX + k)] = c;
        main[(CY + k) * N + CX] = c;
        main[(CY + k) * N + (CX - 1)] = c;
      }
      for (let k = -7; k <= 7; k++) {
        const c = Math.abs(k) > 5 ? ringD : Math.abs(k) > 2 ? ringH : hex("#ffffff");
        main[(CY + k) * N + (CX + k)] = c;
        main[(CY - k) * N + (CX + k)] = c;
      }
    } else {
      // Warm mode: clean minimalist glowing flame droplet icon
      for (let dy = -11; dy <= 10; dy++) {
        const hw = dy < -2 ? (dy + 11) * 0.72 : (dy < 4 ? 8.2 : (11.5 - dy) * 1.15);
        for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
          const dist = Math.hypot(dx, dy - 2.5);
          const c = dist < 3.5 ? hex("#fffbe0") : dist < 5.5 ? ringH : dy < -4 ? ringH : ringM;
          main[(CY + dy) * N + (CX + dx)] = c;
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_thermostat_dial_hi;
},
function(){
const charcoal_stick_box_hi = (() => {
  // 木炭棒の紙箱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const canvasBuf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let target = canvasBuf, minX = N, minY = N, maxX = 0, maxY = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_BOX = rgb("#32221a");
  const K_BOX_L = rgb("#5e462e");
  const K_STK = rgb("#16111c");
  const BOX = [
    rgb("#4a3825"), rgb("#634c33"), rgb("#806544"), rgb("#9e8159"),
    rgb("#bd9f73"), rgb("#d6bd92"), rgb("#e8d6b4"), rgb("#f4e8cd"), rgb("#fff7e4")
  ];
  const INBOX = [
    rgb("#2b2019"), rgb("#3d2f24"), rgb("#524030"), rgb("#6b543f"), rgb("#856a51")
  ];
  const LABEL = [rgb("#948368"), rgb("#c2b396"), rgb("#e6dac1"), rgb("#f7efe0"), rgb("#fffbf2")];
  const CHAR = [
    rgb("#0c0a12"), rgb("#17131e"), rgb("#25202f"), rgb("#363042"),
    rgb("#4b4459"), rgb("#645c73"), rgb("#827991"), rgb("#a59cb5"), rgb("#cbc3d6")
  ];
  const DUST = [rgb("#1a1622"), rgb("#2f2a3a"), rgb("#4a4357"), rgb("#6e667c")];
  const STAMP = rgb("#5e2f24");
  const STAMP_L = rgb("#8c4b39");
  const TWINE = rgb("#d9cbb0");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function pick(ramp, t, x, y, amt = 0.45) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    target[y * N + x] = c;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const fn = typeof c === "function";
    for (let i = 0; i <= steps; i++) {
      const px = x0 + (x1 - x0) * i / steps;
      const py = y0 + (y1 - y0) * i / steps;
      if (w <= 1) put(px, py, fn ? c(Math.round(px), Math.round(py)) : c);
      else {
        const r = w * 0.5;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25) {
              const rx = Math.round(px + dx), ry = Math.round(py + dy);
              put(rx, ry, fn ? c(rx, ry) : c);
            }
          }
        }
      }
    }
  }

  function fillPoly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          put(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function composePart(drawFn, darkEdge, litEdge, litY = 72) {
    target = layer; minX = minY = N; maxX = maxY = 0;
    drawFn();
    target = canvasBuf;
    if (maxX < minX) return;
    const x0 = Math.max(4, minX - 1), x1 = Math.min(N - 5, maxX + 1);
    const y0 = Math.max(4, minY - 1), y1 = Math.min(N - 5, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (layer[i]) { canvasBuf[i] = layer[i]; continue; }
        if (!darkEdge) continue;
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          canvasBuf[i] = (litEdge && y < litY && layer[i + N]) ? litEdge : darkEdge;
        }
      }
    }
    for (let y = minY; y <= maxY; y++) layer.fill(0, y * N + minX, y * N + maxX + 1);
  }

  function paperTex(base, x, y, grainScale = 0.25) {
    const f1 = vnoise(x * grainScale, y * grainScale);
    const fiber = Math.sin((x * 0.45 + y * 0.12) + f1 * 4.0) * 0.04;
    const fleck = hash2(x * 3 + 7, y * 5 + 11);
    let v = base + (f1 - 0.5) * 0.16 + fiber;
    if (fleck > 0.965) v -= 0.18;
    else if (fleck < 0.03) v += 0.10;
    return pick(BOX, v, x, y, 0.48);
  }

  // Draw one organic willow charcoal stick with natural bark nodes, ridges & broken fibrous ends
  function drawStick(idx, slide, seed) {
    const spread = (idx - 2) * 14.2;
    const slantY = (idx - 2) * 3.8;
    const ux = -0.39, uy = 0.92; // axis pointing down-left out of box
    const nx = 0.92, ny = 0.39;  // cross-section normal
    const tx = 79 + spread + ux * (slide - 31) * (slide > 0 ? 1 : 0);
    const baseTopX = 76 + spread + ux * slide;
    const baseTopY = 51 + slantY + uy * slide;
    const len = idx === 2 ? 68 : 63 + ((idx * 3) % 4);
    const bx = baseTopX + ux * len;
    const by = baseTopY + uy * len;
    void tx;

    composePart(() => {
      const steps = 110;
      const knotA = 0.27 + ((seed * 7) % 5) * 0.035;
      const knotB = 0.66 - ((seed * 5) % 4) * 0.04;
      const knotC = 0.47 + ((seed % 2) ? 0.05 : -0.06);

      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const cx = baseTopX + (bx - baseTopX) * u;
        const cy = baseTopY + (by - baseTopY) * u;
        const bow = Math.sin(u * Math.PI * 1.4 + seed * 1.7) * 1.15 + Math.sin(u * 13 + seed) * 0.4;
        const kA = Math.exp(-Math.pow((u - knotA) * 15, 2));
        const kB = Math.exp(-Math.pow((u - knotB) * 16, 2));
        const kC = Math.exp(-Math.pow((u - knotC) * 18, 2)) * 0.45;
        const knot = Math.max(kA, kB, kC);
        const halfR = (idx === 2 ? 4.9 : 4.55) + knot * 1.85 - Math.pow(Math.abs(u - 0.5) * 1.8, 4) * 0.25;

        const lim = Math.ceil(halfR + 0.5);
        for (let r = -lim; r <= lim; r += 0.5) {
          if (Math.abs(r) > halfR) continue;
          const ox = Math.round(cx + nx * (r + bow));
          const oy = Math.round(cy + ny * (r + bow));
          const rn = r / halfR; // -1 lit upper-left .. +1 dark lower-right
          const z = Math.sqrt(Math.max(0, 1 - rn * rn));
          const bark = vnoise(u * 26 + seed * 3, rn * 3.5 + seed);
          const ridge = Math.sin(u * 52 + bark * 5.0) * 0.06;
          // Cylindrical diffuse + crisp chalky specular band on upper-left side
          let lum = 0.20 + 0.56 * Math.max(0, -0.58 * rn + 0.72 * z) + (bark - 0.5) * 0.16 + ridge;
          if (rn > -0.52 && rn < -0.22) lum += 0.16 + (idx === 2 ? 0.07 : 0);
          if (knot > 0.42) {
            if (Math.abs(rn - 0.08) < 0.28) lum -= 0.42 * knot; // deep node eye crease
            else if (rn < -0.2) lum += 0.26 * knot; // raised node lip highlight
          }
          // Subtle longitudinal willow grain micro-striation
          if (hash2(Math.round(u * 90) + idx * 17, Math.round(rn * 8)) > 0.86) lum -= 0.14;
          put(ox, oy, pick(CHAR, lum, ox, oy, 0.52));
        }
      }

      // Snapped upper end face (darker matte charcoal cross-section)
      for (let ry = -4; ry <= 4; ry++) {
        for (let rx = -5; rx <= 5; rx++) {
          const d = (rx / 4.8) * (rx / 4.8) + (ry / 3.4) * (ry / 3.4);
          if (d <= 1) {
            const ring = Math.sin(Math.sqrt(d) * 9) * 0.12;
            const lum = 0.14 + (rx < 0 ? 0.14 : -0.05) + ring + (d > 0.72 ? -0.1 : 0);
            put(baseTopX + rx, baseTopY + ry, pick(CHAR, lum, Math.round(baseTopX + rx), Math.round(baseTopY + ry), 0.35));
          }
        }
      }

      // Broken front end face facing viewer with visible concentric willow pith
      for (let ry = -4; ry <= 4; ry++) {
        for (let rx = -5; rx <= 5; rx++) {
          const d = (rx / 5.0) * (rx / 5.0) + (ry / 3.6) * (ry / 3.6);
          if (d <= 1) {
            const ring = Math.sin(Math.sqrt(d) * 10.5) * 0.14;
            let lum = 0.18 + (ry < 0 ? 0.22 : -0.06) + ring;
            if (d < 0.12) lum = 0.04; // dark central pith hollow
            else if (d > 0.75 && ry < 0) lum = 0.68; // chipped bright rim edge
            put(bx + rx, by + ry, pick(CHAR, lum, Math.round(bx + rx), Math.round(by + ry), 0.38));
          }
        }
      }

      // Hero specular chalk ridge running along upper-left curve of center stick
      if (idx === 2) {
        for (let s = 10; s < 96; s++) {
          const u = s / 110;
          if ((s % 9) === 0 || (s % 13) === 0) continue;
          const cx = baseTopX + (bx - baseTopX) * u;
          const cy = baseTopY + (by - baseTopY) * u;
          const bow = Math.sin(u * Math.PI * 1.4 + seed * 1.7) * 1.15 + Math.sin(u * 13 + seed) * 0.4;
          put(cx + nx * (-2.2 + bow), cy + ny * (-2.2 + bow), CHAR[8]);
        }
      }
    }, K_STK);
  }

  // Static dust particles inside bottom tray
  const traySpecks = [];
  for (let i = 0; i < 42; i++) {
    traySpecks.push([
      35 + Math.floor(hash2(i, 91) * 70),
      92 + Math.floor(hash2(i, 47) * 24),
      hash2(i, 17) > 0.5 ? DUST[0] : DUST[1]
    ]);
  }

  const staticLid = new Uint32Array(N * N);
  const staticTrayBack = new Uint32Array(N * N);
  const staticTrayFront = new Uint32Array(N * N);

  function buildStatic() {
    // 1. Back tray cavity & inner walls + corrugated dividers
    canvasBuf.fill(0);
    composePart(() => {
      // Interior deep floor & back wall
      fillPoly([[32, 54], [116, 67], [95, 118], [22, 104]], (x, y) => {
        const depth = (y - 54) / 64;
        const n = vnoise(x * 0.19, y * 0.19);
        const shade = 0.08 + depth * 0.52 + (n - 0.5) * 0.18;
        return pick(INBOX, shade, x, y, 0.45);
      });
      // Left inner thick wall face
      fillPoly([[32, 54], [38, 56], [28, 103], [22, 104]], (x, y) => paperTex(0.42 - (x - 22) * 0.012, x, y));
      // Right inner shadow wall face
      fillPoly([[116, 67], [122, 69], [100, 119], [95, 118]], (x, y) => paperTex(0.28 - (y - 67) * 0.002, x, y));
      // Back inner rim edge
      seg(36, 56, 116, 69, INBOX[4], 2);
      // Corrugated cardboard flute divider ridges inside tray
      for (let i = 0; i < 4; i++) {
        const bx0 = 51 + i * 14.2, by0 = 58 + i * 3.8;
        const bx1 = 35 + i * 14.2, by1 = 104 + i * 3.8;
        seg(bx0, by0, bx1, by1, INBOX[0], 2);
        seg(bx0 + 1, by0, bx1 + 1, by1, INBOX[2], 1);
      }
      // Subtle soot smudges gathered in front inner corner
      for (const [sx, sy, sc] of traySpecks) put(sx, sy, sc);
    }, K_BOX, K_BOX_L, 68);
    staticTrayBack.set(canvasBuf);

    // 2. Lower outer cardboard tray front & side walls with curved thumb notch
    canvasBuf.fill(0);
    composePart(() => {
      // Right outer wall (shaded thick board)
      fillPoly([[116, 67], [125, 76], [105, 130], [95, 118]], (x, y) => {
        const grad = 0.44 - ((x - 95) / 30) * 0.14 - ((y - 67) / 65) * 0.12;
        return paperTex(grad, x, y, 0.22);
      });
      // Vertical fold crease & ply stripes on right wall
      seg(119, 71, 100, 123, BOX[1], 1);
      seg(121, 73, 102, 125, BOX[5], 1);
      // Left thin outer wall flank
      fillPoly([[22, 104], [24, 116], [31, 66], [32, 54]], (x, y) => paperTex(0.58 - (y - 54) * 0.003, x, y));
      // Front vertical wall panel split nicely with crisp recessed thumb cutout
      fillPoly([[22, 104], [95, 118], [105, 130], [24, 116]], (x, y) => {
        const v = (y - 104) / 26;
        return paperTex(0.68 - v * 0.18 - (x > 80 ? 0.08 : 0), x, y, 0.24);
      });
      // Top bevel thickness lip (left and right of notch)
      seg(23, 104, 48, 109, BOX[8], 2);
      seg(71, 113, 95, 118, BOX[8], 2);
      seg(23, 106, 48, 111, BOX[3], 1);
      seg(71, 115, 95, 120, BOX[3], 1);
      // Corrugated cardboard ply lines across bottom front seam
      seg(25, 114, 103, 128, BOX[2], 1);
      seg(25, 115, 103, 129, BOX[4], 1);
      seg(104, 128, 124, 77, BOX[3], 1);
      // Curved thumb-notch cutout recess on center front lip
      fillPoly([[49, 109], [70, 113], [69, 118], [64, 121], [54, 119], [50, 115]], (x, y) => {
        return y < 113 ? INBOX[0] : (y < 117 ? INBOX[1] : BOX[1]);
      });
      seg(50, 115, 54, 119, BOX[6], 1);
      seg(54, 119, 64, 121, BOX[6], 1);
      seg(64, 121, 69, 118, BOX[5], 1);
      // Decorative vintage stamp band stripe (no text!)
      seg(29, 111, 45, 114, STAMP, 2);
      seg(29, 113, 45, 116, TWINE, 1);
      seg(74, 120, 91, 123, STAMP, 2);
      seg(74, 122, 91, 125, TWINE, 1);
      put(31, 112, STAMP_L); put(89, 123, STAMP_L);
    }, K_BOX, K_BOX_L, 108);
    staticTrayFront.set(canvasBuf);

    // 3. Slightly hinged open cream-kraft top lid
    canvasBuf.fill(0);
    composePart(() => {
      // Main slanted lid top panel
      fillPoly([[36, 52], [62, 26], [137, 40], [116, 66]], (x, y) => {
        const u = (x - 36) / 101, v = (y - 26) / 40;
        const lum = 0.86 - u * 0.12 - v * 0.16;
        return paperTex(lum, x, y, 0.22);
      });
      // Soft folded inner lip crease & bright top edge
      seg(38, 52, 115, 65, BOX[4], 2);
      seg(62, 27, 136, 40, BOX[8], 2);
      seg(37, 51, 62, 26, BOX[8], 1);
      // Raised cream decorative paper seal label (purely geometric, zero text!)
      fillPoly([[69, 34], [113, 42], [104, 52], [60, 44]], (x, y) => {
        const n = vnoise(x * 0.35, y * 0.35);
        return pick(LABEL, 0.72 + (n - 0.5) * 0.18 - (y - 34) * 0.015, x, y, 0.4);
      });
      seg(69, 34, 113, 42, LABEL[0], 1);
      seg(60, 44, 104, 52, LABEL[0], 1);
      seg(69, 34, 60, 44, LABEL[0], 1);
      seg(113, 42, 104, 52, LABEL[0], 1);
      // Inner decorative double border & abstract charcoal swatch motif
      seg(71, 37, 108, 44, BOX[2], 1);
      seg(66, 42, 102, 49, BOX[3], 1);
      seg(74, 40, 96, 44, STAMP, 2);
      // Tucked thick right kraft side flap
      fillPoly([[137, 40], [140, 59], [116, 66]], (x, y) => paperTex(0.45 - (y - 40) * 0.008, x, y, 0.22));
      seg(136, 41, 139, 58, BOX[1], 1);
      seg(117, 65, 139, 58, BOX[0], 1);
    }, K_BOX, K_BOX_L, 52);
    staticLid.set(canvasBuf);
  }

  buildStatic();

  function blit(src, dy = 0) {
    if (dy === 0) {
      for (let i = 0; i < N * N; i++) {
        if (src[i]) canvasBuf[i] = src[i];
      }
      return;
    }
    const iy = Math.round(dy);
    for (let y = 0; y < N; y++) {
      const ty = y + iy;
      if (ty < 0 || ty >= N) continue;
      const sRow = y * N, dRow = ty * N;
      for (let x = 0; x < N; x++) {
        const c = src[sRow + x];
        if (c) canvasBuf[dRow + x] = c;
      }
    }
  }

  // Precomputed back 4 sticks (never move relative to tray)
  canvasBuf.fill(0);
  drawStick(0, 0, 1);
  drawStick(1, 0, 2);
  drawStick(3, 0, 4);
  drawStick(4, 0, 5);
  const staticSideSticks = new Uint32Array(canvasBuf);

  function render(f) {
    canvasBuf.fill(0);
    let sNorm = 0;
    if (f >= 8 && f < 22) sNorm = ease((f - 8) / 14);
    else if (f >= 22 && f < 30) sNorm = 1;
    else if (f >= 30 && f < 44) sNorm = 1 - ease((f - 30) / 14);
    const slide = sNorm * 23.5;
    const lidLift = Math.round(-sNorm * 3.5);

    // Subtle soft ground contact shadow band below tray edge (solid dark tone)
    fillPoly([[24, 118], [106, 132], [111, 135], [22, 121]], (x, y) => {
      return bayer(x, y) > 0.35 ? rgb("#3a2d28") : 0;
    });

    blit(staticLid, lidLift);
    blit(staticTrayBack, 0);
    blit(staticSideSticks, 0);
    blit(staticTrayFront, 0);

    // Hero center charcoal stick smoothly gliding forward over front lip notch!
    drawStick(2, slide, 3);

    // Fine charcoal dust motes & soft matte smudge puffs drifting off sliding tip
    if (sNorm > 0.08) {
      const tipX = 48 - slide * 0.39;
      const tipY = 114 + slide * 0.92;
      const dustPhase = (f % 24) / 24;
      const motes = [
        [-10, -4, 0.0, 2], [-18, 4, 0.18, 1], [6, 7, 0.34, 2],
        [-5, 11, 0.52, 1], [-14, -10, 0.68, 1], [10, 1, 0.82, 2],
        [-22, -2, 0.42, 1], [2, -6, 0.6, 1], [-8, 15, 0.28, 2]
      ];
      for (const [mx, my, ph, sz] of motes) {
        const u = (dustPhase + ph) % 1;
        if (u > 0.78) continue;
        const dx = Math.round(tipX + mx * (0.45 + u * 0.85) - u * 5);
        const dy = Math.round(tipY + my * (0.4 + u * 0.75) + u * 7);
        const col = u < 0.28 ? DUST[0] : (u < 0.52 ? DUST[1] : DUST[2]);
        put(dx, dy, col);
        if (sz === 2 && u < 0.48) {
          put(dx + 1, dy, DUST[2]);
          put(dx, dy + 1, DUST[1]);
        }
        if (u < 0.25 && sz === 2) put(dx - 1, dy, DUST[3]);
      }
      // Subtle matte powder smudges along the front thumb cutout rim
      put(53, 118, DUST[1]); put(54, 119, DUST[2]);
      put(59, 120, DUST[0]); put(61, 120, DUST[2]);
      put(47, 123, DUST[2]); put(44, 124, DUST[1]);
    }

    screen.set(canvasBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return charcoal_stick_box_hi;
},
function(){
const library_step_chair_hi = (() => {
  // 脚立になる図書椅子　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const outBuf = new Uint32Array(N * N);
  const tmpBuf = new Uint32Array(N * N);
  let dst = outBuf, xMin = N, yMin = N, xMax = 0, yMax = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_DARK = rgb("#2b1512");
  const K_WARM = rgb("#542c18");
  const OAK = [
    rgb("#3d1f0e"), rgb("#572e14"), rgb("#73401c"), rgb("#915526"),
    rgb("#b06d34"), rgb("#cc8946"), rgb("#e3a85d"), rgb("#f2c680"), rgb("#fae0a8")
  ];
  const BRASS = [
    rgb("#4d330c"), rgb("#785216"), rgb("#a87822"), rgb("#d4a337"),
    rgb("#f2cb57"), rgb("#fff09c"), rgb("#fffbe0")
  ];
  const PAD = rgb("#2c252e");
  const PEG = rgb("#33190b");
  const GROOVE = rgb("#4f2811");
  const SPARK = rgb("#fffcf0");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.44) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    dst[y * N + x] = c;
    if (x < xMin) xMin = x;
    if (x > xMax) xMax = x;
    if (y < yMin) yMin = y;
    if (y > yMax) yMax = y;
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) plot(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const fn = typeof c === "function";
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      if (w <= 1) plot(px, py, fn ? c(Math.round(px), Math.round(py)) : c);
      else {
        const r = Math.floor(w * 0.5);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) plot(px + dx, py + dy, fn ? c(Math.round(px + dx), Math.round(py + dy)) : c);
        }
      }
    }
  }

  function layer(fn, edge = K_DARK, lit = K_WARM, splitY = 74) {
    dst = tmpBuf; xMin = yMin = N; xMax = yMax = 0;
    fn();
    dst = outBuf;
    if (xMax < xMin) return;
    const lx0 = Math.max(4, xMin - 1), lx1 = Math.min(N - 5, xMax + 1);
    const ly0 = Math.max(4, yMin - 1), ly1 = Math.min(N - 5, yMax + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmpBuf[i]) { outBuf[i] = tmpBuf[i]; continue; }
        if (edge && (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N])) {
          outBuf[i] = (lit && y < splitY && tmpBuf[i + N]) ? lit : edge;
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) tmpBuf.fill(0, y * N + xMin, y * N + xMax + 1);
  }

  function woodShade(base, x, y, vertical, curve = 0) {
    const warp = vnoise(x * 0.08, y * 0.08) * 3.8;
    const coord = vertical ? (x * 0.55 + y * 0.05 + warp * 0.45) : (y * 0.52 + x * 0.04 + warp * 0.5 + curve);
    const ring = Math.sin(coord * 2.2) * 0.5 + 0.5;
    const fine = hash2(x * 2, y * 2) > 0.93 ? -0.09 : 0;
    const val = base + (ring - 0.5) * 0.16 + fine;
    return pick(OAK, val, x, y, 0.36);
  }

  function beam(x0, y0, x1, y1, thick, base, vert = true) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * thick * 0.5, ny = dx / len * thick * 0.5;
    const tx = dx / len, ty = dy / len;
    poly([[x0 - nx, y0 - ny], [x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny]], (x, y) => {
      const side = ((x - x0) * nx + (y - y0) * ny) / (thick * thick * 0.25 + 0.01);
      const along = ((x - x0) * tx + (y - y0) * ty) / len;
      const litBias = -side * 0.11 - along * 0.05;
      return woodShade(base + litBias, x, y, vert);
    });
    // Bevel specular edge strip on sunlit side
    line(x0 - nx * 0.72, y0 - ny * 0.72, x1 - nx * 0.72, y1 - ny * 0.72, OAK[7], 1);
  }

  function stepTread(lx, ly, width, dx3, dy3, baseLum) {
    // Top face oak board with subtle anti-slip milled grooves
    poly([
      [lx, ly],
      [lx + width, ly - 3.5],
      [lx + width + dx3, ly - 3.5 + dy3],
      [lx + dx3, ly + dy3]
    ], (x, y) => {
      const relY = y - (ly - (x - lx) * 0.1);
      const groove = (Math.abs(relY + 1.5) < 0.6 || Math.abs(relY + 3.8) < 0.6) ? -0.18 : 0;
      return woodShade(baseLum + 0.16 + groove, x, y, false);
    });
    // Front bullnose thickness apron
    poly([
      [lx, ly],
      [lx + width, ly - 3.5],
      [lx + width, ly + 4.5],
      [lx, ly + 8.0]
    ], (x, y) => woodShade(baseLum - (y - ly) * 0.025, x, y, false));
    // Crisp sunlit lip bevel highlight
    line(lx + 1, ly + 0.5, lx + width - 1, ly - 3.0, OAK[8], 1);
    line(lx + 2, ly + 2.5, lx + width - 2, ly - 1.0, GROOVE, 1);
    // Brass corner screw dots
    plot(lx + 4, ly + 4, BRASS[3]);
    plot(lx + width - 4, ly + 1, BRASS[2]);
  }

  function rotate(x, y, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  const pivX = 80, pivY = 86;

  // Precompute static rear leg and fixed front seat assembly
  outBuf.fill(0);
  layer(() => {
    beam(106, 80, 117, 136, 9.5, 0.34, true);
    beam(66, 115, 113, 115, 6.8, 0.30, false);
    // Dark rubber footpad on rear leg
    poly([[112, 136], [122, 135], [122, 140], [112, 140]], PAD);
  });
  const rearStatic = new Uint32Array(outBuf);

  outBuf.fill(0);
  layer(() => {
    // Far front-left leg & side stretcher
    beam(51, 82, 46, 137, 9.2, 0.38, true);
    poly([[41, 136], [51, 136], [51, 140], [41, 140]], PAD);
    beam(46, 121, 78, 123, 6.6, 0.45, false);

    // Sculpted thick beveled oak seat plank (3/4 isometric perspective)
    poly([[35, 81], [80, 88], [112, 79], [68, 72]], (x, y) => {
      const cat = Math.sin(((y - 72) * 0.65) + Math.sin(x * 0.08) * 1.4) * 0.07;
      const sheen = x < 70 && y < 82 ? 0.09 : 0;
      return woodShade(0.68 + cat + sheen, x, y, false);
    });
    // Seat front vertical apron
    poly([[35, 81], [80, 88], [80, 97], [35, 90]], (x, y) => {
      const v = (y - 81) / 14;
      return woodShade(0.56 - v * 0.14, x, y, false);
    });
    // Seat right shaded apron
    poly([[80, 88], [112, 79], [112, 88], [80, 97]], (x, y) => {
      return woodShade(0.32 - (y - 88) * 0.015, x, y, false);
    });
    // Crisp top bevel highlights & wood join seam line
    line(37, 81, 80, 88, OAK[8], 2);
    line(80, 88, 111, 79, OAK[6], 1);
    line(48, 83, 82, 75, OAK[3], 1);
    line(62, 85, 96, 77, OAK[3], 1);

    // Near front-left sturdy oak leg with chamfered front edge
    beam(40, 87, 36, 143, 9.8, 0.56, true);
    poly([[31, 142], [41, 142], [41, 146], [31, 146]], PAD);
    // Front-right corner sturdy oak leg
    beam(79, 93, 76, 145, 9.8, 0.48, true);
    poly([[71, 144], [81, 144], [81, 148], [71, 148]], PAD);
    // Front lower crossbar stretcher with mortise dowel pegs
    beam(38, 123, 77, 126, 7.0, 0.48, false);
    plot(41, 123, PEG); plot(41, 124, PEG);
    plot(74, 126, PEG); plot(74, 127, PEG);
  });
  const frontStatic = new Uint32Array(outBuf);

  function blit(src) {
    for (let i = 0; i < N * N; i++) if (src[i]) outBuf[i] = src[i];
  }

  function render(f) {
    outBuf.fill(0);
    let open = 0;
    if (f >= 4 && f < 20) open = ease((f - 4) / 16);
    else if (f >= 20 && f < 30) open = 1;
    else if (f >= 30 && f < 46) open = 1 - ease((f - 30) / 16);
    const tilt = open * 0.39;

    blit(rearStatic);

    // 2. Three beveled folding ladder steps peeking clearly as backrest tilts forward!
    layer(() => {
      const topRail = rotate(93, 42, pivX, pivY, tilt);
      const botRail = rotate(110, 126, pivX, pivY, tilt);
      beam(topRail[0], topRail[1], botRail[0], botRail[1], 7.4, 0.36, true);

      const peek = 0.28 + open * 0.72;
      stepTread(70 + peek * 7.5, 58 + open * 2.5, 30, 18, -6, 0.48);
      stepTread(65 + peek * 6.5, 80 + open * 2.5, 32, 19, -6, 0.50);
      stepTread(60 + peek * 5.0, 103 + open * 1.5, 34, 20, -6, 0.52);
    });

    blit(frontStatic);

    // 3. Hinged tall slatted oak backrest rotating smoothly on brass pivot
    layer(() => {
      const rp = (x, y) => rotate(x, y, pivX, pivY, tilt);
      // Far rear backrest upright stile
      const r0 = rp(104, 28), r1 = rp(109, 82);
      beam(r0[0], r0[1], r1[0], r1[1], 8.6, 0.42, true);
      // Three shapely vertical slats inside frame
      for (const sx of [69, 82, 95]) {
        const sTop = rp(sx, 32), sBot = rp(sx + 1, 74);
        beam(sTop[0], sTop[1], sBot[0], sBot[1], 6.0, 0.56, true);
      }
      // Gently arched top crest rail with mortise joinery
      poly([rp(49, 22), rp(79, 21), rp(109, 26), rp(109, 38), rp(79, 34), rp(48, 34)], (x, y) => {
        return woodShade(0.66 - (y - 22) * 0.014, x, y, false);
      });
      const crA = rp(51, 23.5), crB = rp(107, 27.5);
      line(crA[0], crA[1], crB[0], crB[1], OAK[8], 2);
      // Lower backrest cross rail above hinge
      poly([rp(53, 66), rp(109, 71), rp(109, 79), rp(53, 74)], (x, y) => woodShade(0.50, x, y, false));
      // Near front upright stile
      const f0 = rp(52, 23), f1 = rp(62, 84);
      beam(f0[0], f0[1], f1[0], f1[1], 9.4, 0.62, true);
      // Exposed dowel pegs
      for (const [px0, py0] of [[54, 29], [103, 32], [59, 71], [104, 75]]) {
        const q = rp(px0, py0);
        plot(q[0], q[1], PEG); plot(q[0] + 1, q[1], PEG);
        plot(q[0], q[1] + 1, OAK[2]);
      }
    });

    // 4. Gleaming central antique brass folding hinge & side catch pin
    layer(() => {
      poly([[pivX - 6, pivY - 7], [pivX + 7, pivY - 5], [pivX + 5, pivY + 8], [pivX - 8, pivY + 6]], (x, y) => {
        const u = (x - pivX) / 7, v = (y - pivY) / 7;
        const lit = 0.56 - u * 0.25 - v * 0.35;
        return pick(BRASS, lit, x, y, 0.35);
      });
      // Center hinge knuckle barrel
      poly([[pivX - 2, pivY - 5], [pivX + 2, pivY - 5], [pivX + 1, pivY + 6], [pivX - 3, pivY + 6]], (x, y) => {
        return pick(BRASS, x < pivX ? 0.85 : 0.35, x, y, 0.3);
      });
      plot(pivX - 1, pivY - 2, BRASS[6]);
      // Corner countersunk brass screws
      for (const [sx, sy] of [[-4, -3], [4, -2], [-5, 3], [3, 4]]) {
        plot(pivX + sx, pivY + sy, BRASS[0]);
        plot(pivX + sx - 1, pivY + sy - 1, BRASS[5]);
      }
      // Secondary rear brass locking pin
      poly([[106, 78], [111, 78], [111, 83], [106, 83]], BRASS[3]);
      plot(107, 79, BRASS[6]); plot(110, 82, BRASS[0]);
    }, K_DARK, BRASS[1], 164);

    // 5. Crisp warm twinkle glint when step ladder is fully revealed
    if (f >= 18 && f <= 26) {
      const r = [0, 2, 5, 8, 8, 5, 3, 1, 0][f - 18];
      if (r > 0) {
        const sx = 92, sy = 59;
        plot(sx, sy, SPARK);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? BRASS[5] : SPARK;
          plot(sx - k, sy, c); plot(sx + k, sy, c);
          plot(sx, sy - k, c); plot(sx, sy + k, c);
        }
        plot(sx - 1, sy - 1, SPARK); plot(sx + 1, sy - 1, SPARK);
        plot(sx - 1, sy + 1, SPARK); plot(sx + 1, sy + 1, SPARK);
      }
    }

    screen.set(outBuf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return library_step_chair_hi;
},
function(){
const film_splicer_cutter_hi = (() => {
  // 映画フィルムのスプライサー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const sub = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_STEEL = rgb("#1f1d2e");
  const K_FILM = rgb("#2b130a");
  const ALU = [
    rgb("#222836"), rgb("#363f52"), rgb("#4f5b73"), rgb("#6d7b96"),
    rgb("#8d9cb8"), rgb("#aebdd6"), rgb("#ccd8eb"), rgb("#e6eef9"), rgb("#ffffff")
  ];
  const BAKELITE = [
    rgb("#420b18"), rgb("#6e1424"), rgb("#9c202e"), rgb("#c9303b"),
    rgb("#e8524f"), rgb("#ff8578"), rgb("#ffc4b8")
  ];
  const BRASS = [rgb("#5c3f0e"), rgb("#916618"), rgb("#c9982c"), rgb("#f2cf5c"), rgb("#fff5b8")];
  const FILM = [
    rgb("#241008"), rgb("#3d1c0e"), rgb("#5c2c16"), rgb("#7d3f20"),
    rgb("#a1562d"), rgb("#c47542"), rgb("#e09d63"), rgb("#f2cca0")
  ];
  const RUBBER = [rgb("#181521"), rgb("#292436"), rgb("#3e364f")];
  const SPARK = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.42) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function box(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const qx = x0 + (x1 - x0) * i / n, qy = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(qx, qy, c);
      else box(Math.round(qx - w * 0.5), Math.round(qy - w * 0.5), w, w, c);
    }
  }

  function part(fn, edge = K_STEEL) {
    cur = sub; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (sub[i]) { fb[i] = sub[i]; continue; }
        if (edge && (sub[i - 1] || sub[i + 1] || sub[i - N] || sub[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) sub.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  function brushedSteel(base, x, y) {
    const streak = (hash2(Math.floor(x * 0.25), y) - 0.5) * 0.09 + (hash2(x, y) - 0.5) * 0.03;
    return pick(ALU, base + streak, x, y, 0.38);
  }

  // Build static heavy cast-aluminum splicer baseplate once
  fb.fill(0);
  part(() => {
    // Ribbed dark rubber corner feet
    box(24, 128, 16, 8, (x, y) => (y > 133 ? RUBBER[0] : (x % 3 === 0 ? RUBBER[2] : RUBBER[1])));
    box(124, 128, 16, 8, (x, y) => (y > 133 ? RUBBER[0] : (x % 3 === 0 ? RUBBER[2] : RUBBER[1])));

    // Top beveled machined aluminum deck
    poly([[20, 77], [144, 77], [149, 113], [15, 113]], (x, y) => {
      if (y <= 79) return ALU[8];
      if (y <= 81) return ALU[6];
      const diag = 0.64 - (x - 20) / 140 * 0.14 - (y - 77) / 40 * 0.10;
      return brushedSteel(diag, x, y);
    });
    // Vertical steel front apron wall with bevel chamfer
    poly([[15, 113], [149, 113], [146, 130], [18, 130]], (x, y) => {
      if (y === 113) return ALU[7];
      if (y === 114) return ALU[5];
      if (y >= 127) return ALU[0];
      const v = (y - 115) / 12;
      return brushedSteel(0.36 - v * 0.18 + (x > 28 && x < 136 && y === 120 ? 0.10 : 0), x, y);
    });
    // Engraved millimeter calibration ticks along front rim (purely marks, zero text!)
    for (let tx = 28; tx <= 136; tx += 6) {
      const h = ((tx - 28) % 18 === 0) ? 5 : 3;
      for (let k = 0; k < h; k++) {
        px(tx, 117 + k, ALU[0]);
        px(tx + 1, 117 + k, ALU[6]);
      }
    }
    // Corner hex socket screws with recessed rim
    for (const [sx, sy] of [[28, 82], [136, 82], [26, 121], [138, 121]]) {
      box(sx - 3, sy - 2, 6, 5, (x, y) => {
        const d = Math.hypot(x - sx, y - sy);
        if (d < 1.3) return ALU[0];
        return (x + y < sx + sy) ? ALU[7] : ALU[2];
      });
    }
    // Recessed precision milled film guide groove across center
    box(18, 85, 128, 25, (x, y) => {
      if (y <= 86) return ALU[0];
      if (y >= 109) return ALU[6];
      return brushedSteel(0.28 + (y - 87) * 0.004, x, y);
    });
  });
  const staticBase = new Uint32Array(fb);

  function drawFilmHalf(xs, xe) {
    if (xe <= xs) return;
    const yt = 87, yb = 108;
    box(xs, yt, xe - xs, yb - yt, (x, y) => {
      if (y === yt || y === yb - 1) return FILM[0];
      if (y >= yt + 1 && y <= yt + 4 || y >= yb - 5 && y <= yb - 2) {
        // Authentic rounded sprocket perforations revealing brushed metal channel underneath!
        const mx = (x - xs) % 9;
        const my = y < 95 ? (y - (yt + 1)) : (y - (yb - 5));
        if (mx >= 2 && mx <= 6 && my >= 0 && my <= 3) {
          if ((mx === 2 || mx === 6) && (my === 0 || my === 3)) return FILM[1];
          return my === 0 ? ALU[1] : ALU[4];
        }
        return y < 95 ? FILM[2] : FILM[1];
      }
      // Subtle glossy amber celluloid frames separated by frame bars
      const fi = Math.floor((x - xs) / 16);
      const lx = (x - xs) % 16;
      const ly = y - (yt + 5);
      if (lx === 0 || lx === 15) return FILM[1];
      if (ly === 0) return FILM[6]; // crisp celluloid specular rim
      // Miniature soft film scene silhouette variation per frame (non-text abstract horizon!)
      const horizon = 6 + ((fi * 3) % 3) + Math.round(Math.sin(lx * 0.45 + fi) * 1.4);
      if (ly < horizon) {
        return pick(FILM, 0.72 - ly * 0.03 + (lx > 4 && lx < 11 ? 0.14 : 0), x, y, 0.35);
      }
      return pick(FILM, 0.45 - (ly - horizon) * 0.04, x, y, 0.38);
    });
  }

  function drawClampArm(hingeX, dir, openRatio) {
    // dir = -1 (left arm pointing right), +1 (right arm pointing left)
    const ang = openRatio * 0.74 * dir;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tp = (lx, ly) => [hingeX + lx * ca - ly * sa, 78 + lx * sa + ly * ca];
    const armLen = 42 * (-dir);

    part(() => {
      // Machined hinge mounting bracket
      poly([tp(-2 * dir, -5), tp(-9 * dir, -4), tp(-9 * dir, 12), tp(-2 * dir, 12)], (x, y) => {
        return brushedSteel(x < hingeX ? 0.56 : 0.32, x, y);
      });
      // Tapered brushed-aluminum lever arm plate
      poly([tp(-5 * dir, -7), tp(armLen, -3), tp(armLen, 8), tp(-5 * dir, 7)], (x, y) => {
        return brushedSteel(0.68 - (y - 60) * 0.004, x, y);
      });
      const hA = tp(-3 * dir, -6), hB = tp(armLen - 2 * (-dir), -2);
      seg(hA[0], hA[1], hB[0], hB[1], ALU[8], 2);
      const bA = tp(-3 * dir, 6), bB = tp(armLen - 2 * (-dir), 7);
      seg(bA[0], bA[1], bB[0], bB[1], ALU[2], 1);

      // Glossy sculpted red bakelite thumb knob gripping arm end
      const kc = tp(armLen * 0.64, -10);
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d2 = (dx / 8) * (dx / 8) + (dy / 6.8) * (dy / 6.8);
          if (d2 > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2));
          const lit = 0.22 + 0.78 * Math.max(0, -0.45 * (dx / 8) - 0.55 * (dy / 7) + 0.65 * z);
          let col = pick(BAKELITE, lit, Math.round(kc[0] + dx), Math.round(kc[1] + dy), 0.34);
          if (dx >= -4 && dx <= -2 && dy >= -4 && dy <= -2) col = BAKELITE[6];
          px(kc[0] + dx, kc[1] + dy, col);
        }
      }
      // Brass knurled pivot hinge pin
      const pv = tp(-1 * dir, 2);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) px(pv[0] + dx, pv[1] + dy, dx + dy < 0 ? BRASS[3] : BRASS[0]);
      }
      px(pv[0] - 1, pv[1] - 1, BRASS[4]);
    });
  }

  function render(f) {
    fb.fill(0);
    let armOpen = 1, gap = 7, bladeDrop = 0;
    if (f < 8) {
      armOpen = 1; gap = 7;
    } else if (f < 17) {
      const t = ease((f - 8) / 9);
      gap = Math.round(7 * (1 - t));
      armOpen = 1;
    } else if (f < 25) {
      gap = 0;
      armOpen = 1 - ease((f - 17) / 8);
    } else if (f < 32) {
      gap = 0;
      armOpen = 0;
      bladeDrop = Math.sin((f - 25) / 7 * Math.PI) * 12;
    } else if (f < 39) {
      gap = 0;
      armOpen = 0;
    } else {
      const t = ease((f - 39) / 9);
      armOpen = t;
      gap = Math.round(7 * t);
    }

    // 1. Baseplate
    for (let i = 0; i < N * N; i++) if (staticBase[i]) fb[i] = staticBase[i];

    // 2. Center guillotine cutter guide tower, helical coil spring & sliding blade
    part(() => {
      // Rear guide tower housing
      box(73, 41, 18, 41, (x, y) => {
        if (x === 73) return ALU[7];
        if (x >= 89) return ALU[1];
        return brushedSteel(0.62 - (x - 73) / 24 * 0.34, x, y);
      });
      seg(74, 41, 89, 41, ALU[8], 2);
      // Central recessed blade guide channel
      box(79, 50, 6, 30, ALU[0]);
      // Coiled return spring atop guide block
      for (let sy = 33; sy < 41; sy += 3) {
        seg(77, sy, 87, sy, ALU[7], 1);
        seg(77, sy + 1, 87, sy + 1, ALU[2], 1);
      }
      box(76, 30, 12, 3, (x) => (x < 81 ? ALU[8] : ALU[4]));
      // Descending razor-edged steel guillotine blade
      const by = Math.round(59 + bladeDrop);
      box(75, by, 14, 19, (x, y) => {
        if (y >= by + 17) return x % 2 === 0 ? ALU[8] : ALU[6];
        if (y >= by + 15) return ALU[7];
        return brushedSteel(x < 82 ? 0.78 : 0.48, x, y);
      });
      // Center locking bolt
      box(80, by + 4, 4, 4, BRASS[2]);
      px(81, by + 5, BRASS[4]);
    });

    // 3. Sepia-brown 35mm movie film strips sliding smoothly together
    part(() => {
      drawFilmHalf(19, 82 - gap);
      drawFilmHalf(82 + gap, 145);
    }, K_FILM);

    // 4. Precision brass alignment pins poking through sprocket holes
    for (const ax of [36, 54, 110, 128]) {
      for (const ay of [89, 105]) {
        box(ax - 1, ay - 1, 3, 4, (x, y) => (y === ay - 1 ? BRASS[4] : (x === ax - 1 ? BRASS[3] : BRASS[0])));
      }
    }

    // 5. Left and right hinged clamp levers snapping cleanly onto film!
    drawClampArm(36, -1, armOpen);
    drawClampArm(128, 1, armOpen);

    // 6. Translucent splice tape sheen & celebratory join sparkle!
    if (gap === 0 && f >= 25 && f <= 37) {
      box(80, 87, 5, 21, (x, y) => {
        if (x === 82) return f % 2 === 0 ? FILM[7] : FILM[6];
        return ((x + y + f) % 3 === 0) ? ALU[7] : 0;
      });
      if (f >= 31 && f <= 36) {
        const r = [2, 5, 8, 6, 3, 0][f - 31];
        if (r > 0) {
          const sx = 82, sy = 97;
          px(sx, sy, SPARK);
          for (let k = 1; k <= r; k++) {
            const c = k >= r - 1 ? BRASS[3] : SPARK;
            px(sx - k, sy, c); px(sx + k, sy, c);
            px(sx, sy - k, c); px(sx, sy + k, c);
          }
        }
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return film_splicer_cutter_hi;
},
function(){
const venturi_tube_flow_hi = (() => {
  // ベンチュリ管　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_GL = rgb("#1b2538");
  const GLASS = [
    rgb("#365973"), rgb("#5984a1"), rgb("#87b4cf"), rgb("#b8ddf0"),
    rgb("#dcf2fc"), rgb("#f2fbff"), rgb("#ffffff")
  ];
  const WATER = [
    rgb("#0a2c59"), rgb("#104482"), rgb("#1862ab"), rgb("#2485d1"),
    rgb("#42a9eb"), rgb("#75ccfa"), rgb("#b0e8ff"), rgb("#e3f8ff")
  ];
  const IRON = [rgb("#1f2533"), rgb("#364054"), rgb("#54627d"), rgb("#7a8aa8"), rgb("#a6b6d1")];
  const BRASS = [rgb("#4f350c"), rgb("#825b16"), rgb("#b88824"), rgb("#e3ba42"), rgb("#fff09c")];
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.36) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function box(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
  }

  function part(fn, edge = K_GL) {
    cur = tmp; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (tmp[i]) { fb[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) tmp.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  const cy = 110;
  // Smooth hourglass Venturi inner/outer half-height at x (20..143)
  function venturiHalf(x) {
    const d = Math.abs(x - 82);
    if (d >= 38) return 19.0;
    const t = d / 38;
    const s = t * t * (3 - 2 * t);
    return 9.6 + 9.4 * s;
  }

  // Precompute sturdy lab clamp stands once
  fb.fill(0);
  part(() => {
    for (const sx of [29, 135]) {
      // Heavy stepped cast-iron lab pedestal foot
      box(sx - 12, 138, 24, 6, (x, y) => {
        if (y === 138) return IRON[3];
        if (y >= 142) return IRON[0];
        return x < sx ? IRON[2] : IRON[1];
      });
      box(sx - 5, 124, 10, 15, (x) => (x < sx - 1 ? IRON[3] : (x > sx + 2 ? IRON[0] : IRON[1])));
      // Machined brass wrap collar & top knurled thumbscrew around glass tube
      box(sx - 5, 88, 10, 44, (x, y) => {
        const u = (x - sx) / 5;
        let lum = 0.56 - u * 0.34;
        if (y <= 90 || y >= 129) lum -= 0.14;
        return pick(BRASS, lum, x, y, 0.3);
      });
      // Vertical clamp rib highlights
      for (let y = 90; y <= 129; y++) {
        px(sx - 3, y, BRASS[4]);
        px(sx + 3, y, BRASS[0]);
      }
      // Side locking nut
      box(sx - 2, 132, 4, 4, BRASS[2]);
      px(sx - 1, 133, BRASS[4]);
    }
  });
  const staticStands = new Uint32Array(fb);

  function render(f) {
    fb.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const flowPulse = 0.62 + 0.38 * Math.sin(ph);

    // 1. Stands
    for (let i = 0; i < N * N; i++) if (staticStands[i]) fb[i] = staticStands[i];

    // 2. Three vertical glass manometer standpipes with concave meniscus & graduation ticks
    const pipes = [
      { x: 43, lvl: 44 - Math.round(flowPulse * 5), top: 22 },
      { x: 82, lvl: 74 + Math.round(flowPulse * 9), top: 22 },
      { x: 121, lvl: 52 - Math.round(flowPulse * 4), top: 22 }
    ];

    part(() => {
      for (const p of pipes) {
        const yBot = Math.round(cy - venturiHalf(p.x)) + 2;
        // Flared ground-glass top rim lip
        box(p.x - 10, p.top, 20, 4, (x, y) => (y === p.top ? W : (y === p.top + 3 ? GLASS[1] : GLASS[4])));
        box(p.x - 8, p.top + 4, 16, yBot - p.top - 3, (x, y) => {
          const u = (x - p.x) / 8;
          if (u < -0.78) return GLASS[4];
          if (u < -0.58) return W;
          if (u > 0.78) return GLASS[1];
          if (u > 0.55) return GLASS[2];
          return (y % 2 === 0 && u > -0.25 && u < 0.25) ? GLASS[5] : GLASS[4];
        });

        // Oscillating azure water column with realistic concave meniscus!
        const bob = Math.sin(ph * 2 + p.x * 0.14) * 1.8;
        const baseLvl = p.lvl + bob;
        for (let x = p.x - 6; x <= p.x + 6; x++) {
          const u = (x - p.x) / 6;
          // Higher water right along inner glass edges (meniscus!)
          const menY = Math.round(baseLvl - u * u * 2.4);
          for (let y = menY; y <= yBot + 1; y++) {
            const distTop = y - menY;
            let lum = 0.56 - u * 0.22;
            if (distTop === 0) lum = 0.96;
            else if (distTop === 1) lum = 0.80;
            else if (distTop === 2) lum = 0.66;
            else if (y > yBot - 6) lum -= 0.12;
            px(x, y, pick(WATER, lum, x, y, 0.34));
          }
        }
        // Bright specular glass highlight stripe running down left inner wall
        for (let y = p.top + 6; y < yBot; y++) {
          if (y % 7 !== 0) {
            px(p.x - 5, y, W);
            px(p.x - 4, y, GLASS[5]);
          }
        }
        // Fine etched white measurement ticks along right wall
        for (let y = p.top + 10; y < yBot - 4; y += 7) {
          const len = ((y - p.top - 10) % 14 === 0) ? 4 : 2;
          for (let k = 0; k < len; k++) px(p.x + 6 - k, y, GLASS[0]);
        }
      }
    });

    // 3. Horizontal borosilicate Venturi tube & accelerated rushing water
    part(() => {
      // Flanged ground-glass inlet & outlet caps
      for (const fx of [14, 144]) {
        box(fx, cy - 23, 6, 46, (x, y) => {
          const v = (y - cy) / 23;
          if (v < -0.78) return W;
          if (v < -0.35) return GLASS[4];
          if (v > 0.65) return GLASS[0];
          return x === fx || x === fx + 5 ? GLASS[1] : GLASS[3];
        });
      }

      for (let x = 20; x <= 143; x++) {
        const hh = venturiHalf(x);
        const y0 = Math.round(cy - hh);
        const y1 = Math.round(cy + hh);
        const throatFactor = 1 - clamp((hh - 9.6) / 9.4, 0, 1); // 1 at narrow throat, 0 at wide ends

        // Upper & lower curved borosilicate glass walls
        px(x, y0, GLASS[3]); px(x, y0 + 1, GLASS[5]); px(x, y0 + 2, GLASS[4]);
        px(x, y1 - 2, GLASS[2]); px(x, y1 - 1, GLASS[1]); px(x, y1, GLASS[0]);

        // Flowing translucent azure water with compressed high-speed streamlines in the throat!
        const yIn0 = y0 + 3, yIn1 = y1 - 3;
        const span = Math.max(1, yIn1 - yIn0);
        for (let y = yIn0; y <= yIn1; y++) {
          const v = (y - yIn0) / span; // 0 top .. 1 bottom
          let lum = 0.72 - v * 0.56;
          if (v < 0.16) lum += 0.16;
          else if (v > 0.84) lum -= 0.12;
          // Flow streaks stretch and accelerate through central narrow throat!
          const warpX = x * (0.42 + (1 - throatFactor) * 0.45) - f * (2.6 + throatFactor * 1.4);
          const waveLine = Math.sin((warpX * 0.42) + Math.sin(v * Math.PI * 3) * 0.6);
          if (waveLine > 0.68 && v > 0.18 && v < 0.78) lum += 0.22 + throatFactor * 0.12;
          px(x, y, pick(WATER, lum, x, y, 0.34));
        }

        // Crisp curved upper borosilicate glass reflection strip
        if (x % 11 !== 0) {
          px(x, y0 + 1, W);
          px(x, y0 + 2, GLASS[6]);
        }
        // Subtle lower inner caustic gleam
        if (x % 7 !== 0 && x % 13 !== 0) px(x, y1 - 2, WATER[6]);
      }

      // Seamless water junctions linking the 3 manometers directly into horizontal tube
      for (const p of pipes) {
        const yJ = Math.round(cy - venturiHalf(p.x));
        box(p.x - 6, yJ - 1, 13, 6, (x, y) => {
          const u = (x - p.x) / 6;
          return pick(WATER, 0.62 - u * 0.2 - (y - yJ) * 0.04, x, y, 0.3);
        });
      }
    });

    // 4. Crisp rushing air bubbles accelerating & elongating across the narrow throat!
    const bubbles = [
      { off: 0, row: -0.40, r: 2.3 },
      { off: 11, row: 0.25, r: 1.8 },
      { off: 20, row: -0.05, r: 2.6 },
      { off: 29, row: 0.35, r: 1.5 },
      { off: 38, row: -0.28, r: 2.1 },
      { off: 7, row: 0.08, r: 1.5 },
      { off: 44, row: -0.18, r: 1.7 },
      { off: 15, row: 0.32, r: 1.4 }
    ];
    for (const b of bubbles) {
      const raw = ((f * 1.45 + b.off) % 48) / 48;
      // Nonlinear velocity mapping: quicker pass around center x=82
      const x = 22 + raw * 119;
      const hh = Math.max(4, venturiHalf(x) - 5.2);
      const y = cy + b.row * hh;
      const squeeze = clamp(1 - Math.abs(x - 82) / 28, 0, 1);
      const rx = Math.max(1.2, b.r * (1 + squeeze * 1.15));
      const ry = Math.max(1.1, b.r * (1 - squeeze * 0.28));
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d2 = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
          if (d2 <= 1) {
            const c = (dx < 0 && dy <= 0) ? W : (d2 > 0.55 ? WATER[5] : WATER[7]);
            px(x + dx, y + dy, c);
          }
        }
      }
    }

    // 5. Tiny bubble gently rising inside the low center manometer column
    const mb = (f * 0.9) % 24;
    if (mb < 17) {
      const bx = 82 + Math.sin(mb * 0.7) * 2.2;
      const by = 98 - mb * 1.3;
      if (by > 77) {
        px(bx, by, W); px(bx + 1, by, WATER[7]); px(bx, by + 1, WATER[6]);
      }
    }

    // 6. Soft inlet directional current chevrons on left lip
    const cw = f % 16;
    if (cw < 9) {
      for (let k = -3; k <= 3; k++) {
        const cx0 = 23 + Math.floor(cw * 0.5) - Math.abs(k);
        px(cx0, cy + k * 2, Math.abs(k) <= 1 ? W : WATER[6]);
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return venturi_tube_flow_hi;
},
function(){
const public_book_drop_chute_hi = (() => {
  // 青い本の返却ポスト　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const sub = new Uint32Array(N * N);
  let cur = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = rgb("#161529");
  const BLUE = [
    rgb("#09152b"), rgb("#10254a"), rgb("#183970"), rgb("#225199"),
    rgb("#2f6bbf"), rgb("#4687d9"), rgb("#6ca7eb"), rgb("#9ecaf7"), rgb("#d1eaff")
  ];
  const RED = [
    rgb("#450c19"), rgb("#6b1424"), rgb("#961e2e"), rgb("#c22c38"),
    rgb("#e04646"), rgb("#f57367"), rgb("#ffad9c")
  ];
  const STEEL = [
    rgb("#2e3545"), rgb("#475266"), rgb("#66748c"), rgb("#8998b0"),
    rgb("#b0bdd1"), rgb("#d4dfed"), rgb("#f2f7fc"), rgb("#ffffff")
  ];
  const BOOK_BLUE = [rgb("#0e2f69"), rgb("#184ba1"), rgb("#286ec7"), rgb("#4d99eb"), rgb("#9bd1ff")];
  const PAGE = [rgb("#b3a486"), rgb("#d6c9ae"), rgb("#f2e8d0"), rgb("#fffbf0")];
  const GOLD = [rgb("#7d5812"), rgb("#ba8922"), rgb("#ebc449"), rgb("#fff2a8")];
  const CAV = rgb("#0d0b1a");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, t, x, y, d = 0.42) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + (bayer(x, y) - 0.5) * d + 0.5);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }

  function box(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const qx = x0 + (x1 - x0) * i / n, qy = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(qx, qy, c);
      else box(Math.round(qx - w * 0.5), Math.round(qy - w * 0.5), w, w, c);
    }
  }

  function part(fn, edge = K_OUT) {
    cur = sub; x0b = y0b = N; x1b = y1b = 0;
    fn();
    cur = fb;
    if (x1b < x0b) return;
    const lx0 = Math.max(4, x0b - 1), lx1 = Math.min(N - 5, x1b + 1);
    const ly0 = Math.max(4, y0b - 1), ly1 = Math.min(N - 5, y1b + 1);
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * N + x;
        if (sub[i]) { fb[i] = sub[i]; continue; }
        if (edge && (sub[i - 1] || sub[i + 1] || sub[i - N] || sub[i + N])) fb[i] = edge;
      }
    }
    for (let y = y0b; y <= y1b; y++) sub.fill(0, y * N + x0b, y * N + x1b + 1);
  }

  // Powder-coat subtle stipple texture
  function coat(ramp, base, x, y) {
    const stipple = (hash2(x, y) - 0.5) * 0.055;
    return pick(ramp, base + stipple, x, y, 0.38);
  }

  // Purely pictorial open-book badge emblem (NO letters or text!)
  function openBookBadge(cx, cy) {
    box(cx - 13, cy - 8, 27, 17, BLUE[0]);
    box(cx - 12, cy - 7, 25, 15, BLUE[1]);
    poly([[cx - 10, cy - 5], [cx, cy - 2], [cx, cy + 6], [cx - 10, cy + 3]], PAGE[2]);
    poly([[cx + 10, cy - 5], [cx, cy - 2], [cx, cy + 6], [cx + 10, cy + 3]], PAGE[1]);
    seg(cx - 9, cy - 4, cx - 1, cy - 1, PAGE[3], 1);
    seg(cx, cy - 2, cx, cy + 6, GOLD[1], 1);
    // Tiny horizontal line strokes evoking illustrated pages (non-letter bars)
    seg(cx - 8, cy - 1, cx - 3, cy + 1, BLUE[3], 1);
    seg(cx - 8, cy + 1, cx - 3, cy + 3, BLUE[2], 1);
    seg(cx + 3, cy + 1, cx + 8, cy - 1, BLUE[2], 1);
    seg(cx + 3, cy + 3, cx + 8, cy + 1, BLUE[1], 1);
  }

  // Precompute static sturdy blue return cabinet & red chute hood
  fb.fill(0);
  part(() => {
    // Heavy bolted dark steel base plinth
    poly([[35, 138], [112, 142], [136, 130], [59, 126]], STEEL[2]);
    poly([[35, 138], [112, 142], [112, 148], [35, 144]], (x, y) => (y > 145 ? STEEL[0] : STEEL[1]));
    poly([[112, 142], [136, 130], [136, 136], [112, 148]], STEEL[0]);
    for (const [bx, by] of [[42, 141], [105, 144], [126, 134]]) {
      px(bx, by, STEEL[5]); px(bx + 1, by + 1, STEEL[0]);
    }

    // Right shaded blue cabinet panel
    poly([[110, 52], [132, 42], [132, 129], [110, 140]], (x, y) => {
      const lum = 0.24 - (y - 42) / 140 * 0.14 + (x > 116 && y < 65 ? 0.12 : 0);
      return coat(BLUE, lum, x, y);
    });
    // Front main powder-coated deep-blue face
    poly([[40, 48], [110, 52], [110, 140], [40, 136]], (x, y) => {
      const u = (x - 40) / 70, v = (y - 48) / 92;
      let lum = 0.56 - u * 0.24 - v * 0.12;
      if (x < 46) lum += 0.22;
      if (y > 130) lum -= 0.14;
      return coat(BLUE, lum, x, y);
    });
    // Curved rounded dome roof with bright metallic sky sheen
    poly([[40, 48], [48, 29], [68, 21], [110, 26], [132, 42], [110, 52]], (x, y) => {
      const v = (y - 21) / 31;
      const u = (x - 40) / 92;
      let lum = 0.90 - v * 0.45 - u * 0.18;
      if (y >= 24 && y <= 29 && x >= 56 && x <= 104) lum += 0.16;
      return coat(BLUE, lum, x, y);
    });
    // Smooth highlight ribbon along curved dome shoulder
    seg(46, 33, 69, 23, BLUE[8], 2);
    seg(44, 46, 108, 50, BLUE[7], 2);

    // Recessed lower collection access door with beveled frame & handle
    poly([[50, 90], [99, 93], [99, 129], [50, 126]], (x, y) => {
      if (y <= 92 && y - 90 < (x - 50) * 0.06 + 1.5) return BLUE[0];
      if (x <= 51) return BLUE[1];
      if (x >= 97 || y >= 127) return BLUE[5];
      return coat(BLUE, 0.44 - (x - 50) / 140, x, y);
    });
    // Door stainless latch handle & key cylinder
    box(89, 106, 5, 11, (x, y) => (x === 89 ? STEEL[7] : (x === 93 ? STEEL[0] : STEEL[4])));
    px(91, 112, STEEL[0]);
    px(91, 109, STEEL[1]);
    // Base edge rivets
    for (const rx of [45, 59, 73, 87, 101]) {
      px(rx, 132, BLUE[6]); px(rx + 1, 132, BLUE[6]);
      px(rx, 133, BLUE[0]); px(rx + 1, 133, BLUE[0]);
    }
    openBookBadge(71, 110);
  });

  // Angled vibrant crimson-red chute hood projecting front-left
  part(() => {
    // Shaded right red hood cheek flange
    poly([[89, 57], [105, 50], [105, 84], [89, 87]], (x, y) => coat(RED, 0.28 - (y - 50) * 0.004, x, y));
    // Slanted rain-shed red roof panel
    poly([[28, 52], [53, 30], [105, 50], [89, 57]], (x, y) => coat(RED, 0.88 - (y - 30) / 36 * 0.32, x, y));
    seg(31, 50, 54, 32, RED[6], 2);
    // Red front surround frame
    poly([[28, 52], [89, 57], [89, 87], [28, 82]], (x, y) => {
      if (y <= 54) return RED[6];
      if (y >= 82) return RED[0];
      return coat(RED, x < 38 ? 0.68 : 0.46, x, y);
    });
    // Side mounting rivets on red hood
    for (const [rx, ry] of [[31, 58], [31, 77], [86, 62], [86, 81]]) {
      px(rx, ry, RED[6]); px(rx + 1, ry + 1, RED[0]);
    }
    // Deep cavernous interior chute mouth
    poly([[35, 57], [82, 61], [82, 79], [35, 75]], CAV);
    // Machined metallic bottom sill lip
    seg(35, 75, 82, 79, STEEL[3], 2);
    seg(35, 77, 82, 81, RED[0], 1);
  });
  const staticCabinet = new Uint32Array(fb);

  function render(f) {
    fb.fill(0);
    let flap = 0, bookU = -1;
    if (f < 22) {
      bookU = f / 22;
      if (f >= 4 && f < 11) flap = ease((f - 4) / 7);
      else if (f >= 11 && f < 19) flap = 1;
      else if (f >= 19) flap = 1 - ease((f - 19) / 3);
    } else if (f < 27) {
      flap = Math.sin((f - 22) / 5 * Math.PI) * 0.14;
    } else if (f >= 40) {
      bookU = -0.35 + (f - 40) / 8 * 0.35;
    }

    for (let i = 0; i < N * N; i++) if (staticCabinet[i]) fb[i] = staticCabinet[i];

    // Hinged brushed-steel deposit flap swinging upward/inward!
    const fyBot = Math.round(75 - flap * 13);
    const fxOff = Math.round(flap * 6);
    part(() => {
      poly([
        [37, 59],
        [80, 62],
        [80 + fxOff, fyBot + 3],
        [37 + fxOff, fyBot]
      ], (x, y) => {
        const v = (y - 59) / Math.max(1, fyBot - 59);
        const sheen = Math.exp(-Math.pow((x - 54) / 14, 2)) * 0.25;
        return pick(STEEL, 0.72 - v * 0.32 + sheen, x, y, 0.36);
      });
      // Ribbed horizontal grip ridge along lower flap edge
      const gy = Math.max(61, fyBot - 2);
      seg(45 + Math.round(fxOff * 0.6), gy, 72 + Math.round(fxOff * 0.6), gy + 2, STEEL[1], 2);
      seg(45 + Math.round(fxOff * 0.6), gy - 1, 72 + Math.round(fxOff * 0.6), gy + 1, STEEL[7], 1);
      // Small brass hinge knuckles
      box(39, 59, 4, 2, GOLD[2]); px(39, 59, GOLD[3]);
      box(75, 62, 4, 2, GOLD[2]); px(75, 62, GOLD[3]);
    });

    // Cerulean hardcover book gliding seamlessly INTO the dark mouth slot!
    if (bookU >= -0.35 && bookU <= 0.92) {
      const clipX = 72 - Math.round(Math.max(0, bookU - 0.35) * 16);
      const bx = 26 + bookU * 40;
      const by = 80 - bookU * 14;
      if (clipX > bx - 9) {
        part(() => {
          const bk = [
            [bx - 10, by + 5],
            [bx + 15, by - 7],
            [bx + 29, by + 4],
            [bx + 4, by + 17]
          ];
          poly(bk, (x, y) => {
            if (x > clipX) return 0;
            // Thick cream stacked page block along right/lower visible edges
            if (y >= by + 11 || (x > bx + 17 && y > by)) {
              const pLine = (y % 2 === 0) ? 0 : 1;
              return PAGE[y > by + 14 ? 0 : 2 + pLine];
            }
            // Textured cerulean cloth hardcover with subtle diagonal light
            const u = (x - bx) / 20, v = (y - by) / 14;
            const tex = (hash2(x, y) - 0.5) * 0.08;
            return pick(BOOK_BLUE, 0.58 - u * 0.22 - v * 0.26 + tex, x, y, 0.35);
          });
          // Gilded geometric emblem lines & red bookmark peeking from page edge
          const rx = Math.round(bx + 4), ry = Math.round(by + 3);
          if (rx < clipX - 4) {
            seg(rx - 4, ry + 1, rx + 4, ry - 3, GOLD[2], 1);
            seg(rx - 2, ry + 3, rx + 6, ry - 1, GOLD[3], 1);
          }
          const bmX = Math.round(bx + 12), bmY = Math.round(by + 12);
          if (bmX < clipX - 1) {
            px(bmX, bmY, RED[4]); px(bmX + 1, bmY + 1, RED[3]); px(bmX + 1, bmY + 2, RED[2]);
          }
        });
      }
    }

    // Crisp metallic glint twinkle dancing across the curved blue top dome
    if (f >= 28 && f <= 35) {
      const r = [0, 2, 5, 8, 5, 3, 1, 0][f - 28];
      if (r > 0) {
        const sx = 58, sy = 31;
        px(sx, sy, STEEL[7]);
        for (let k = 1; k <= r; k++) {
          const c = k >= r - 1 ? BLUE[8] : STEEL[7];
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return public_book_drop_chute_hi;
}
]);
