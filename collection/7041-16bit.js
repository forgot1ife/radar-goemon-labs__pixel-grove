window.pixelBatch("7041-16bit",[
function(){
const striped_tiger_tail_16bit = (() => {
  // 力強く揺れるトラの尻尾　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    fur0: rgb("#9e340e"),
    fur1: rgb("#d45c18"),
    fur2: rgb("#f78b22"),
    fur3: rgb("#ffb442"),
    furH: rgb("#ffd97a"),
    belly0: rgb("#d8be98"),
    belly1: rgb("#f9ecd4"),
    stripe0: rgb("#20141c"),
    stripe1: rgb("#38232d"),
    tip0: rgb("#1e131b"),
    tip1: rgb("#362530"),
    spark: rgb("#ffe89e"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Tapered alternating triangular tiger stripes along spine (not uniform rings!)
  const stripes = [
    [0.18, 1, 0.042],
    [0.28, -1, 0.040],
    [0.38, 1, 0.039],
    [0.48, -1, 0.038],
    [0.58, 1, 0.036],
    [0.68, -1, 0.035],
    [0.77, 1, 0.033],
    [0.85, -1, 0.030],
  ];

  function art(f) {
    const phase = (f / 48) * Math.PI * 2;
    const segs = 28;
    const spine = [];
    // Iconic sinuous feline S-curve sweeping broadly left & right!
    for (let i = 0; i <= segs; i++) {
      const s = i / segs; // 0 = base hip tuft, 1 = sleek curled tail tip
      const baseEnv = Math.sin(s * Math.PI * 2.05 - 0.15) * (9.0 + s * 4.5);
      const wave = Math.sin(phase - s * 2.9) * (1.2 + Math.pow(s, 1.15) * 11.5);
      const x = 33 + baseEnv * 0.92 + wave * 0.65;
      // Compact vertical range y=55 -> y=10 (height ~50px incl radius -> ~82% occupancy!)
      const y = 55 - s * 42 + Math.sin(s * Math.PI) * 1.5 - Math.cos(phase - s * 2.0) * 1.4 * s;
      // Plush thick base tapering cleanly to a sleek feline rounded tip
      const r = 6.9 * (1 - s * 0.44) + (s < 0.1 ? (0.1 - s) * 11 : 0);
      spine.push({ x, y, r, s });
    }

    part(() => {
      // Sweep plush curved tiger tail along spine with crisp tapered chevron stripes!
      for (let i = 0; i <= segs; i++) {
        const p = spine[i];
        const prev = spine[Math.max(0, i - 1)];
        const next = spine[Math.min(segs, i + 1)];
        let tx = next.x - prev.x, ty = next.y - prev.y;
        const tl = Math.sqrt(tx * tx + ty * ty) || 1;
        tx /= tl; ty /= tl;
        const nx = -ty, ny = tx;
        const tuft = (i % 5 === 2 && i > 2 && i < segs - 3) ? 0.6 : 0;
        const rr = p.r + tuft;
        const rr2 = (rr + 0.15) * (rr + 0.15);
        const invR = 1 / (rr || 1);
        const rCeil = Math.ceil(rr + 1);
        // Filter stripes near this spine segment once instead of 8x per pixel
        const near = [];
        if (p.s > 0.12 && p.s <= 0.89) {
          for (let k = 0; k < stripes.length; k++) {
            const st = stripes[k];
            if (p.s >= st[0] - st[2] - 0.01 && p.s <= st[0] + st[2] + 0.04) near.push(st);
          }
        }
        const isTip = p.s > 0.89;
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          const dy2 = dy * dy;
          for (let dx = -rCeil; dx <= rCeil; dx++) {
            if (dx * dx + dy2 > rr2) continue;
            const x = Math.round(p.x + dx);
            const y = Math.round(p.y + dy);
            const lit = (-0.52 * dx - 0.6 * dy) * invR;
            if (isTip) {
              px(x, y, lit > 0.2 ? C.tip1 : C.tip0);
              continue;
            }
            const u = (dx * nx + dy * ny) * invR;
            let isStripe = false;
            if (near.length) {
              const curveS = p.s - u * u * 0.025;
              for (let k = 0; k < near.length; k++) {
                const st = near[k];
                const sf = (u * st[1] + 0.92) / 1.45;
                if (sf > 0.08) {
                  const clamped = sf > 1 ? 1 : sf;
                  if (Math.abs(curveS - st[0]) < st[2] * clamped) {
                    isStripe = true;
                    break;
                  }
                }
              }
            }
            if (isStripe) {
              px(x, y, lit > 0.25 ? C.stripe1 : C.stripe0);
              continue;
            }
            let col = C.fur2;
            if (u > 0.56 && p.s < 0.72) col = lit > 0.05 ? C.belly1 : C.belly0;
            else if (lit > 0.52) col = C.furH;
            else if (lit > 0.16) col = C.fur3;
            else if (lit < -0.46) col = C.fur0;
            else if (lit < -0.14) col = C.fur1;
            px(x, y, col);
          }
        }
      }
      // Subtle glossy orange highlights along curved spine crest
      for (let i = 3; i < 24; i += 6) {
        const p = spine[i];
        px(p.x - p.r * 0.35, p.y - 1, C.furH);
      }
      // Soft plush fluffy hip-root tuft blend sealing bottom smoothly
      for (let y = 50; y <= 60; y++) {
        for (let x = 22; x <= 44; x++) {
          const dx = (x - spine[0].x) / 8.8;
          const dy = (y - (spine[0].y + 1.0)) / 4.2;
          const d = dx * dx + dy * dy;
          if (d > 1) continue;
          if (d > 0.9 && (x % 3 === 0)) continue;
          if (dy > 0.32) px(x, y, C.belly0);
          else if (dy < -0.25 && dx < 0.25) px(x, y, C.fur3);
          else px(x, y, dy > 0.08 ? C.fur1 : C.fur2);
        }
      }
    }, C.K, 1);

    // Playful subtle motion spark accents tracing tail swing
    const tip = spine[segs];
    const speed = Math.abs(Math.cos(phase - 2.9));
    if (speed > 0.65) {
      const dir = Math.cos(phase - 2.9) > 0 ? -1 : 1;
      const sx = Math.round(tip.x + dir * 7);
      const sy = Math.round(tip.y + 1);
      if (sx >= 5 && sx <= N - 6 && sy >= 5 && sy <= N - 6) {
        px(sx, sy, C.furH);
        px(sx + dir * 2, sy + 3, C.spark);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_tiger_tail_16bit;
},
function(){
const electric_pepper_grinder_16bit = (() => {
  // 片手で挽く電動ペッパーミル　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    blk0: rgb("#181922"),
    blk1: rgb("#282c3a"),
    blk2: rgb("#3e4456"),
    blk3: rgb("#5c647a"),
    sil0: rgb("#586274"),
    sil1: rgb("#8492a6"),
    sil2: rgb("#b8c4d4"),
    sil3: rgb("#e0e8f2"),
    silW: rgb("#ffffff"),
    red0: rgb("#701220"),
    red1: rgb("#b01e2e"),
    red2: rgb("#e63842"),
    red3: rgb("#ff736b"),
    redW: rgb("#ffe0dc"),
    acr0: rgb("#2c2224"),
    acr1: rgb("#423334"),
    pBlk: rgb("#1b171b"),
    pBrn: rgb("#5c3a28"),
    pTan: rgb("#9e7048"),
    pWht: rgb("#d8c2a0"),
    glHi: rgb("#d8f0ff"),
    glW: rgb("#ffffff"),
    glEdge: rgb("#88b4cc"),
    led0: rgb("#d89a28"),
    led1: rgb("#ffd24c"),
    led2: rgb("#fff4a0"),
    ledW: rgb("#ffffff"),
    speck0: rgb("#2a2024"),
    speck1: rgb("#593e30"),
    speck2: rgb("#8a684e"),
    shad: rgb("#b0a6b4"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Deterministic seed peppercorns inside clear acrylic chamber
  const corns = [];
  for (let i = 0; i < 34; i++) {
    const hx = ((i * 37 + 11) % 19) - 9;
    const hy = (i * 19 + 5) % 11;
    const kind = i % 5;
    corns.push([hx, hy, kind]);
  }
  // Falling ground pepper grains
  const grains = [
    [-6, 0.0, 0], [-2, 0.14, 1], [3, 0.28, 0], [6, 0.42, 2],
    [-4, 0.56, 1], [0, 0.68, 0], [4, 0.82, 1], [-1, 0.91, 2],
    [-7, 0.35, 1], [5, 0.12, 0], [1, 0.49, 2], [-3, 0.77, 0],
  ];

  function art(f) {
    // Active grinding cycle covers frame 0 too, with a short crisp pause near loop end
    const on = f < 40 || f >= 46;
    const btnPress = on ? 1 : 0;
    const vib = on && (f % 2 === 0) ? 1 : 0;
    const cx = 34;
    const shPos = ((f % 48) / 48) * 28 - 14;

    // Warm LED glow rays fanning downward from the bottom ring while grinding!
    if (on) {
      for (let y = 48; y <= 57; y++) {
        const hw = Math.round(5 + (y - 48) * 0.9);
        for (let x = cx - hw; x <= cx + hw; x++) {
          if (y <= 51 && Math.abs(x - cx) <= 6) {
            if ((x + y + f) % 2 === 0) px(x, y, C.led2);
          } else if (y <= 55 && Math.abs(x - cx) <= hw - 1) {
            if ((x * 3 + y * 2) % 5 === 0) px(x, y, C.led1);
          }
        }
      }
    }

    // Small resting cracked pepper specks near bottom base line
    for (const [ox, oy, c] of [[-9, 59, C.speck0], [-5, 60, C.speck1], [-1, 59, C.speck0], [3, 60, C.speck2], [7, 59, C.speck0], [10, 60, C.speck1], [-3, 58, C.speck0], [4, 58, C.speck0]]) {
      px(cx + ox, oy, c);
    }

    // Falling cracked black & tan pepper grains showering cleanly downward
    for (const [ox, start, kind] of grains) {
      const p = ((f / 24) + start) % 1;
      if (!on && p < 0.25) continue;
      const gy = 48 + Math.floor(p * 11);
      const gx = cx + ox + Math.round(Math.sin(p * 5 + ox) * 1.2) + (vib && p < 0.4 ? 0 : 0);
      if (gy <= 60) {
        const col = kind === 0 ? C.speck0 : kind === 1 ? C.speck1 : C.speck2;
        px(gx, gy, col);
        if (kind === 0 && p < 0.5) px(gx + 1, gy, C.speck1);
      }
    }

    // Grinder main vertical cylindrical body
    const topY = 12;
    part(() => {
      // Bottom rounded grinding collar (matte black)
      oval(cx, 46, 11.5, 4, C.blk0);
      for (let y = 39; y <= 46; y++) {
        for (let x = cx - 11; x <= cx + 11; x++) {
          const u = (x - cx) / 11;
          let col = C.blk1;
          if (u < -0.35 && u > -0.78) col = C.blk3;
          else if (u < 0.15) col = C.blk2;
          else if (u > 0.65) col = C.blk0;
          px(x, y, col);
        }
      }
      // Subtle metal bevel ring above base
      rect(cx - 11, 39, 23, 2, C.sil2);
      rect(cx - 9, 39, 4, 2, C.silW);
      rect(cx + 6, 39, 6, 2, C.sil0);

      // Transparent acrylic chamber (100% opaque peppercorns + crisp specular bars!)
      for (let y = 28; y <= 38; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          px(x, y, (x < cx - 7 || x > cx + 7) ? C.acr0 : C.acr1);
        }
      }
      // Crisp plump peppercorns packed inside the chamber (jitter 1px softly when grinding)
      for (let i = 0; i < corns.length; i++) {
        const [hx, hy, kind] = corns[i];
        const jx = (on && i % 3 === 0) ? ((f + i) % 2) : 0;
        const pxX = cx + hx + jx, pxY = 28 + hy;
        const col = kind === 0 ? C.pBlk : kind === 1 ? C.pBrn : kind === 2 ? C.pTan : C.pBlk;
        px(pxX, pxY, col);
        if (kind === 3 && pxY < 38) px(pxX, pxY, C.pWht);
        if (pxX > cx - 8 && pxX < cx + 8 && kind === 1) px(pxX, pxY - 1, C.pTan);
      }
      // Crisp opaque glass cylinder reflection streaks framing the chamber
      line(cx - 9, 28, cx - 9, 38, C.glEdge);
      line(cx - 6, 28, cx - 6, 38, C.glW);
      line(cx - 5, 29, cx - 5, 37, C.glHi);
      line(cx + 8, 28, cx + 8, 38, C.glEdge);
      // Slight rim sheen around chamber bottom
      rect(cx - 10, 27, 21, 1, C.sil2);

      // Main upper brushed stainless-steel cylinder body
      for (let y = 14; y <= 27; y++) {
        for (let x = cx - 11; x <= cx + 11; x++) {
          const u = (x - cx) / 11;
          let col = C.sil1;
          if (u >= -0.68 && u <= -0.35) col = C.silW;
          else if (u >= -0.82 && u < -0.68) col = C.sil3;
          else if (u > -0.35 && u <= 0.1) col = C.sil3;
          else if (u > 0.1 && u <= 0.48) col = C.sil2;
          else if (u > 0.72) col = C.sil0;
          // Moving brushed sheen glint across metal
          if (Math.abs((x - cx) - shPos) < 1.3 && u > -0.5 && u < 0.7) col = C.silW;
          px(x, y, col);
        }
      }
      // Crisp subtle highlight seam between steel and black cap
      rect(cx - 11, 26, 23, 1, C.sil3);
      rect(cx - 11, 15, 23, 1, C.sil0);

      // Matte-black angled/rounded upper cap hosting the red button
      oval(cx, topY + 2, 11.2, 4, C.blk1);
      oval(cx, topY + 1, 10.6, 3.6, C.blk2);
      rect(cx - 11, topY + 1, 23, 3, C.blk1);
      rect(cx - 9, topY + 1, 5, 2, C.blk3);
      rect(cx + 6, topY + 1, 6, 3, C.blk0);

      // Subtle glowing warm LED lamp bar embedded on front bottom rim!
      const ledCol = on ? C.ledW : C.led0;
      const ledRim = on ? C.led1 : C.blk0;
      oval(cx, 48, 4.5, 1.5, ledRim);
      rect(cx - 3, 47, 7, 1, on ? C.led2 : C.blk2);
      rect(cx - 2, 48, 5, 1, ledCol);
    }, C.K, 1);

    // Prominent glossy RED thumb button mounted proudly on top!
    part(() => {
      const by = 9 + btnPress;
      oval(cx, by + 1.5, 5.8, 2.8, C.red0);
      oval(cx, by, 5.5, 2.7, C.red2);
      oval(cx - 1, by - 0.6, 3.4, 1.5, C.red3);
      px(cx - 2, by - 1, C.redW);
      px(cx - 1, by - 1, C.redW);
    }, C.K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_pepper_grinder_16bit;
},
function(){
const cranberry_rosemary_fizz_16bit = (() => {
  // 赤い実とハーブのクランベリー炭酸　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    glass0: rgb("#7d9fb6"),
    glass1: rgb("#b4d2e4"),
    glass2: rgb("#dff0fa"),
    glassW: rgb("#ffffff"),
    base0: rgb("#899db0"),
    base1: rgb("#c4d8e6"),
    ruby0: rgb("#4f081e"),
    ruby1: rgb("#80102e"),
    ruby2: rgb("#b82040"),
    ruby3: rgb("#e03e56"),
    ruby4: rgb("#f76c7d"),
    rubyH: rgb("#ffa8b0"),
    berry0: rgb("#630816"),
    berry1: rgb("#a81226"),
    berry2: rgb("#df2a3a"),
    berry3: rgb("#ff6464"),
    berryW: rgb("#ffe6e6"),
    ice0: rgb("#a6445e"),
    ice1: rgb("#db8a9e"),
    ice2: rgb("#f6cbd4"),
    iceW: rgb("#fff2f5"),
    stem0: rgb("#4e3422"),
    stem1: rgb("#7a5438"),
    herb0: rgb("#1d4d32"),
    herb1: rgb("#2d7548"),
    herb2: rgb("#48a462"),
    herb3: rgb("#7ed086"),
    herbH: rgb("#bbf0b2"),
    bub: rgb("#ffeef2"),
    bubW: rgb("#ffffff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Rising sparkling soda bubbles inside ruby drink
  const bubbles = [
    [-7, 0.05, 1], [-3, 0.25, 0], [1, 0.48, 1], [6, 0.14, 0],
    [-8, 0.62, 0], [-1, 0.78, 1], [4, 0.86, 0], [8, 0.40, 1],
    [-5, 0.44, 0], [2, 0.18, 0], [5, 0.65, 1], [-2, 0.92, 0],
    [0, 0.32, 0], [7, 0.72, 0],
  ];

  function drawBerry(cx, cy, r) {
    oval(cx, cy, r, r, C.berry1);
    oval(cx - 0.5, cy - 0.5, r - 0.8, r - 0.8, C.berry2);
    px(cx - 1, cy - 1.5, C.berry3);
    px(cx - 1, cy - 1, C.berryW);
    px(cx + 1, cy + 1, C.berry0);
  }

  function art(f) {
    const phase = (f / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 1.4;
    const bob1 = Math.round(Math.sin(phase) * 0.8);
    const bob2 = Math.round(Math.sin(phase + 1.8) * 0.8);
    const cx = 33;

    // Back side of tall clear highball glass rim
    part(() => {
      oval(cx, 19, 13.5, 3.6, C.glass1);
      oval(cx, 19, 12.2, 2.6, C.glass2);
    }, C.K, 1);

    // Tall fresh green rosemary sprig rising gracefully out behind/from the drink!
    part(() => {
      const tipX = 43 + sway;
      const tipY = 7;
      // Lower woody stem dipping into glass edge
      line(37, 25, tipX, tipY, C.stem1, 2);
      line(37, 25, tipX - 1, tipY, C.stem0, 1);
      // Slender crisp pine-like rosemary needles radiating both sides
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        const bx = 37 + (tipX - 37) * t;
        const by = 24 + (tipY - 24) * t;
        const len = 5.5 - t * 1.6;
        // Left needle
        line(bx, by, bx - len * 0.85, by - len * 0.55, i % 2 ? C.herb2 : C.herb3, 1);
        px(bx - len * 0.85, by - len * 0.55, C.herbH);
        // Right needle
        line(bx, by, bx + len * 0.9, by - len * 0.25, i % 2 ? C.herb1 : C.herb2, 1);
        if (i < 5) px(bx + len * 0.7, by - len * 0.15, C.herb3);
      }
      // Crown tip needle pair
      line(tipX, tipY, tipX + 2, tipY - 1, C.herbH, 1);
      line(tipX, tipY, tipX - 1, tipY - 1, C.herb3, 1);
    }, C.K, 1);

    // Tall clear highball glass volume with deep luminous RUBY soda (NO alpha!)
    part(() => {
      const gTop = 19, gBot = 59;
      for (let y = gTop; y <= gBot; y++) {
        const t = (y - gTop) / (gBot - gTop);
        const hw = Math.round(13.5 - t * 1.8);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const inner = Math.abs(x - cx) <= hw - 2;
          if (y >= 54) {
            // Thick clear heavy glass bottom base with bright curved refraction!
            const rimU = (x - cx) / hw;
            if (y === 55 && Math.abs(rimU) < 0.75) px(x, y, C.glassW);
            else if (y === 57 && Math.abs(rimU) < 0.65) px(x, y, C.glass2);
            else if (y === 59) px(x, y, C.glass0);
            else px(x, y, Math.abs(rimU) > 0.7 ? C.base0 : C.base1);
          } else if (y < 24) {
            // Upper empty glass wall above soda line
            if (!inner) px(x, y, x < cx ? C.glass2 : C.glass0);
            else px(x, y, x < cx - 5 ? C.glassW : C.glass2);
          } else {
            // Deep ruby cranberry soda volume!
            if (!inner) {
              px(x, y, x < cx ? C.glass1 : C.glass0);
            } else {
              const u = (x - cx) / (hw - 2);
              const v = (y - 24) / 30;
              // Rich glowing ruby ramp: deep dark bottom/right, luminous crimson core, bright top-left light
              let col = C.ruby2;
              if (v > 0.85 || u > 0.68) col = C.ruby0;
              else if (v > 0.6 || u > 0.38) col = C.ruby1;
              else if (u < -0.3 && v < 0.6) col = C.ruby3;
              if (y === 24) col = C.rubyH;
              if (y === 25 && u < 0.4) col = C.ruby4;
              px(x, y, col);
            }
          }
        }
      }

      // Faceted clear ice cubes refracting inside the ruby soda (100% opaque rose/white!)
      const drawIce = (ix, iy, sz) => {
        rect(ix, iy, sz, sz, C.ice1);
        rect(ix, iy, sz, 2, C.ice2);
        rect(ix, iy, 2, sz, C.ice2);
        line(ix, iy, ix + sz - 2, iy, C.iceW);
        line(ix, iy, ix, iy + sz - 2, C.iceW);
        rect(ix + sz - 2, iy + 2, 2, sz - 2, C.ice0);
        rect(ix + 2, iy + sz - 2, sz - 2, 2, C.ice0);
      };
      drawIce(cx - 8, 30, 8);
      drawIce(cx + 1, 37, 8);
      drawIce(cx - 6, 44, 7);

      // Plump crimson cranberries nested inside soda + bobbing at top meniscus
      drawBerry(cx - 5, 25 + bob1, 3.1);
      drawBerry(cx + 2, 26 + bob2, 3.2);
      drawBerry(cx + 6, 33, 2.8);
      drawBerry(cx - 3, 39, 2.9);

      // Top sparkling meniscus wave highlight
      for (let x = cx - 11; x <= cx + 11; x++) {
        const wy = 24 + Math.round(Math.sin((x - cx) * 0.45 + phase * 2) * 0.4);
        px(x, wy, Math.abs(x - cx) < 6 ? C.bubW : C.rubyH);
      }

      // Energetic tiny white carbonation bubbles rising continuously!
      for (let i = 0; i < bubbles.length; i++) {
        const [bxOff, start, big] = bubbles[i];
        const p = ((f / 48) * (big ? 2 : 3) + start) % 1;
        const by = Math.round(52 - p * 27);
        const bx = Math.round(cx + bxOff + Math.sin(p * 10 + i) * 1.1);
        if (by >= 25 && by <= 53) {
          px(bx, by, C.bubW);
          if (big) {
            px(bx + 1, by, C.bub);
            px(bx, by + 1, C.bub);
          }
        }
        // Cute pop ring when bubble reaches top meniscus!
        if (p > 0.92 && by <= 26) {
          px(bx - 1, 23, C.bubW);
          px(bx + 1, 23, C.bubW);
        }
      }

      // Crisp tall vertical specular glass streaks over the entire highball front!
      for (let y = 20; y <= 55; y++) {
        const t = (y - 19) / 40;
        const hw = Math.round(13.5 - t * 1.8);
        // Main crisp left white reflection bar
        const lx = cx - hw + 3;
        if (y % 9 !== 5) {
          px(lx, y, C.glassW);
          if (y < 48) px(lx + 1, y, y % 2 ? C.glass2 : C.glassW);
        }
        // Thin right cool rim reflection
        if (y > 22 && y < 52 && y % 6 !== 0) {
          px(cx + hw - 2, y, C.glass1);
        }
      }

      // Front glass rim lip curve
      for (let x = cx - 12; x <= cx + 12; x++) {
        const u = (x - cx) / 12;
        const ry = Math.round(19 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.8);
        px(x, ry, u < 0.2 ? C.glassW : C.glass1);
      }
      // Crisp oval base bottom reflection
      oval(cx, 57.5, 9, 1.4, C.glassW);
    }, C.K, 1);

    // Floating fizzy pop sparkle dots just above the soda rim
    if (f % 16 < 8) {
      px(cx - 4, 21 - Math.floor((f % 16) / 3), C.bubW);
    }
    if ((f + 8) % 18 < 9) {
      px(cx + 3, 22 - Math.floor(((f + 8) % 18) / 3), C.bubW);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cranberry_rosemary_fizz_16bit;
},
function(){
const blue_agapanthus_globe_16bit = (() => {
  // 水色の小花が球状に咲くアガパンサス　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    stem0: rgb("#1e5032"),
    stem1: rgb("#327848"),
    stem2: rgb("#52a45e"),
    stemH: rgb("#8ad07e"),
    leaf0: rgb("#18422a"),
    leaf1: rgb("#286a40"),
    leaf2: rgb("#429654"),
    leaf3: rgb("#72c472"),
    fl0: rgb("#36458c"),
    fl1: rgb("#5268c2"),
    fl2: rgb("#7896ea"),
    fl3: rgb("#a6c2ff"),
    fl4: rgb("#d4e6ff"),
    flW: rgb("#f5faff"),
    pol: rgb("#ffe885"),
    spark: rgb("#d8eeff"),
    sparkW: rgb("#ffffff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawStarFloret(fx, fy, ang, shade) {
    // Crisp 6-petal star-shaped blue agapanthus floret facing outward
    const base = shade === 0 ? C.fl1 : shade === 1 ? C.fl2 : C.fl3;
    const tip = shade === 0 ? C.fl3 : shade === 1 ? C.fl4 : C.flW;
    const hi = C.flW;
    for (let k = 0; k < 6; k++) {
      const pa = ang + (k / 6) * Math.PI * 2;
      const dx = Math.cos(pa), dy = Math.sin(pa);
      px(fx + dx * 1.5, fy + dy * 1.5, base);
      px(fx + dx * 2.8, fy + dy * 2.8, tip);
      if (k === 1 || k === 4 || shade === 2) px(fx + dx * 3.5, fy + dy * 3.5, hi);
    }
    // Rich indigo floret heart & bright tiny golden stamen dot
    oval(fx, fy, 1.3, 1.3, C.fl0);
    px(fx, fy, C.pol);
  }

  // Outer firework burst of radiating pedicels & star florets
  const outerRing = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    outerRing.push([a, 12.6 + (i % 2) * 1.5]);
  }
  const midRing = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    midRing.push([a, 7.6]);
  }

  function art(f) {
    const phase = (f / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 3.2;
    const gx = 34 + sway;
    const gy = 23 + Math.abs(sway) * 0.25;

    // Strap-like fanning green rosette leaves grounding the base
    part(() => {
      const drawBlade = (dir, len, lift, colMain, colHi) => {
        for (let i = 0; i <= 18; i++) {
          const t = i / 18;
          const x = 34 + dir * t * len + sway * 0.14 * t;
          const y = 59 - Math.sin(t * Math.PI * 0.85) * lift + t * 1.5;
          const w = (1 - t) * 2.4 + 0.5;
          oval(x, y, w, w * 0.75, colMain);
          if (t < 0.75) px(x, y - 1, colHi);
        }
      };
      drawBlade(-1, 18, 9, C.leaf0, C.leaf1);
      drawBlade(1, 19, 10, C.leaf0, C.leaf1);
      drawBlade(-1, 15, 14, C.leaf1, C.leaf2);
      drawBlade(1, 15, 13, C.leaf1, C.leaf2);
      drawBlade(-1, 11, 10, C.leaf2, C.leaf3);
      drawBlade(1, 10, 9, C.leaf2, C.leaf3);
      // Center base sheath
      oval(34, 58, 4.2, 2.5, C.leaf1);
      px(33, 57, C.leaf3);
    }, C.K, 1);

    // Tall straight emerald stem bending gracefully in the summer breeze
    part(() => {
      for (let i = 0; i <= 34; i++) {
        const t = i / 34; // 0 = base, 1 = flower globe center
        const bx = 34 + sway * t * t;
        const by = 58 - t * 35;
        rect(Math.round(bx - 1), Math.round(by), 3, 2, C.stem1);
        px(Math.round(bx - 1), Math.round(by), C.stem2);
        px(Math.round(bx + 1), Math.round(by), C.stem0);
        if (i % 5 === 0) px(Math.round(bx - 1), Math.round(by), C.stemH);
      }
      // Subtle swollen green receptacle collar right under the umbel burst
      oval(gx, gy + 5, 3.2, 2.0, C.stem2);
      px(gx - 1, gy + 4, C.stemH);
    }, C.K, 1);

    // Firework-like radiating stems & lush spherical cluster of sky-blue star florets!
    part(() => {
      // Inner soft blue umbel core backing so silhouettes look rich & cohesive
      oval(gx, gy, 9.0, 8.6, C.fl0);
      oval(gx - 0.8, gy - 0.8, 7.6, 7.2, C.fl1);

      // Radiating green-tipped pedicel stalks outward to each outer floret!
      for (let i = 0; i < outerRing.length; i++) {
        const [a, rad] = outerRing[i];
        const fx = gx + Math.cos(a + sway * 0.015) * rad;
        const fy = gy + Math.sin(a + sway * 0.015) * rad;
        line(gx, gy + 2, fx, fy, C.stem1, 1);
        line(gx, gy + 1, fx * 0.6 + gx * 0.4, fy * 0.6 + gy * 0.4, C.stem2, 1);
      }

      // Draw outer firework star florets
      for (let i = 0; i < outerRing.length; i++) {
        const [a, rad] = outerRing[i];
        const wobble = Math.sin(phase * 2 + i) * 0.5;
        const fx = gx + Math.cos(a) * (rad + wobble);
        const fy = gy + Math.sin(a) * (rad + wobble);
        const lit = -0.5 * Math.cos(a) - 0.6 * Math.sin(a);
        const shade = lit > 0.35 ? 2 : lit > -0.25 ? 1 : 0;
        drawStarFloret(fx, fy, a, shade);
      }

      // Draw middle ring florets for plush spherical volume
      for (let i = 0; i < midRing.length; i++) {
        const [a, rad] = midRing[i];
        const fx = gx + Math.cos(a) * rad;
        const fy = gy + Math.sin(a) * rad;
        const lit = -0.5 * Math.cos(a) - 0.6 * Math.sin(a);
        drawStarFloret(fx, fy, a + 0.5, lit > 0.1 ? 2 : 1);
      }

      // Top-center hero floret shining brightest!
      drawStarFloret(gx - 0.5, gy - 0.5, 0.2 + sway * 0.03, 2);
    }, C.K, 1);

    // Subtle summer breeze sparkle flecks floating lazily near the flower globe
    const sp1 = (f + 4) % 48;
    if (sp1 < 18) {
      const sx = Math.round(gx + 16 - sp1 * 0.25);
      const sy = Math.round(gy - 11 + Math.sin(sp1 * 0.4) * 2);
      px(sx, sy, sp1 % 4 < 2 ? C.sparkW : C.spark);
    }
    const sp2 = (f + 28) % 48;
    if (sp2 < 16) {
      const sx = Math.round(gx - 17 + sp2 * 0.25);
      const sy = Math.round(gy + 4 + Math.sin(sp2 * 0.4) * 2);
      px(sx, sy, sp2 % 4 < 2 ? C.sparkW : C.spark);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_agapanthus_globe_16bit;
},
function(){
const focus_zen_halo_ui_16bit = (() => {
  // 集中モードを示す静かな同心円UI　12fps・48コマ
  const N = 68;
  const K = "#14262e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const colCache = {};

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    rim0: rgb("#0f2830"),
    rim1: rgb("#1d4550"),
    rim2: rgb("#326b76"),
    bg0: rgb("#133640"),
    bg1: rgb("#1c4a56"),
    bg2: rgb("#27626e"),
    bg3: rgb("#367d88"),
    core0: rgb("#0b2f38"),
    core1: rgb("#155360"),
    core2: rgb("#247b88"),
    core3: rgb("#42aab2"),
    core4: rgb("#7ee0dc"),
    coreW: rgb("#e6fffc"),
    ringEdge: rgb("#5b9aa6"),
    ringW: rgb("#ffffff"),
    tick0: rgb("#3d7f8a"),
    tick1: rgb("#98e2de"),
    tickW: rgb("#ffffff"),
  };

  function art(f) {
    const cx = 34, cy = 34;
    const t = (f / 48) * Math.PI * 2;
    // Serene slow breathing wave (0..1)
    const b1 = (Math.sin(t) + 1) * 0.5;
    const b2 = (Math.sin(t - 0.85) + 1) * 0.5;

    // Outer deep-teal calm badge framing the breathing white rings clearly on light backdrops!
    const R_OUT = 27.0;
    const rRingOuter = 20.0 + b1 * 3.2; // breathes 20..23.2
    const rRingInner = 12.6 + b2 * 2.8; // breathes 12.6..15.4
    const rCore = 7.4 + b1 * 0.7;

    for (let y = 3; y <= N - 4; y++) {
      for (let x = 3; x <= N - 4; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R_OUT + 0.5) continue;

        const i = y * N + x;
        // Crisp 2px dark outer ink border
        if (r >= R_OUT - 1.45) {
          main[i] = C.K;
          continue;
        }
        // Subtle beveled outer frame rim (top-left light catch)
        if (r >= R_OUT - 3.0) {
          const lit = (-0.58 * dx - 0.62 * dy) / R_OUT;
          main[i] = lit > 0.2 ? C.rim2 : lit < -0.25 ? C.rim0 : C.rim1;
          continue;
        }

        // Calm deep blue-teal concentric interior field
        let col = C.bg1;
        if (r > 19.5) col = C.bg0;
        else if (r > 13.5) col = C.bg1;
        else col = C.bg2;

        // Subtle radial glow echoing the breathing rings
        const d1 = Math.abs(r - rRingOuter);
        const d2 = Math.abs(r - rRingInner);
        if (d1 < 2.2 || d2 < 2.2) col = C.bg3;

        // Tiny serene cardinal diamond tick dots between outer rim and rings
        if (Math.abs(dx) < 0.8 && Math.abs(dy) >= 22.8 && Math.abs(dy) <= 23.6) {
          col = b1 > 0.55 ? C.tick1 : C.tick0;
        }
        if (Math.abs(dy) < 0.8 && Math.abs(dx) >= 22.8 && Math.abs(dx) <= 23.6) {
          col = b1 > 0.55 ? C.tick1 : C.tick0;
        }

        // Two crisp thin PURE WHITE concentric breathing rings!
        if (d1 <= 0.62) {
          col = C.ringW;
        } else if (d1 <= 1.05) {
          col = C.ringEdge;
        }
        if (d2 <= 0.62) {
          col = C.ringW;
        } else if (d2 <= 1.05) {
          col = C.ringEdge;
        }

        // Deep blue-teal tranquil center dot with glossy 16bit depth
        if (r <= rCore + 0.9 && r > rCore - 0.1) {
          col = C.K;
        } else if (r <= rCore - 0.1) {
          const nx = dx / rCore, ny = dy / rCore;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const lit = -0.5 * nx - 0.58 * ny + 0.65 * nz;
          if (lit > 0.86) col = C.coreW;
          else if (lit > 0.62) col = C.core4;
          else if (lit > 0.34) col = C.core3;
          else if (lit > 0.05) col = C.core2;
          else if (lit > -0.24) col = C.core1;
          else col = C.core0;
          // Crisp tiny upper-left specular glint inside zen center dot
          if (Math.hypot(dx + 2.2, dy + 2.4) < 1.15) col = C.coreW;
        }

        main[i] = col;
      }
    }

    // Subtle crisp breathing specular bead gliding around outer rim top-left arc
    const beadAng = -2.35 + Math.sin(t) * 0.25;
    const bx = Math.round(cx + Math.cos(beadAng) * (R_OUT - 2.2));
    const by = Math.round(cy + Math.sin(beadAng) * (R_OUT - 2.2));
    main[by * N + bx] = C.tickW;
    main[(by + 1) * N + bx] = C.tick1;
    main[by * N + (bx + 1)] = C.tick1;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return focus_zen_halo_ui_16bit;
},
function(){
const autumn_vineyard_arch_16bit = (() => {
  // 黄金のぶどう棚が続く秋の道　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const colCache = {};

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    sky0: rgb("#e68c4c"),
    sky1: rgb("#f5ba68"),
    sky2: rgb("#fde096"),
    sky3: rgb("#fff5cc"),
    hill0: rgb("#a85c28"),
    hill1: rgb("#cc7d34"),
    path0: rgb("#633e2c"),
    path1: rgb("#8a5838"),
    path2: rgb("#b87c4a"),
    path3: rgb("#dfaa66"),
    pathH: rgb("#f5d484"),
    grass0: rgb("#424a24"),
    grass1: rgb("#6a6828"),
    grass2: rgb("#9e8430"),
    wood0: rgb("#2d1812"),
    wood1: rgb("#4a291c"),
    wood2: rgb("#6e3f28"),
    wood3: rgb("#945b38"),
    leaf0: rgb("#6e1a22"),
    leaf1: rgb("#a82c26"),
    leaf2: rgb("#d85222"),
    leaf3: rgb("#ef8624"),
    leaf4: rgb("#f7be3e"),
    leafH: rgb("#ffe882"),
    grp0: rgb("#2c1438"),
    grp1: rgb("#4e2262"),
    grp2: rgb("#783690"),
    grp3: rgb("#a658bc"),
    grpH: rgb("#e09ef0"),
    mote: rgb("#fff4b0"),
    moteW: rgb("#ffffff"),
    frameHi: rgb("#5c3a28"),
  };

  const X0 = 6, Y0 = 6, X1 = 61, Y1 = 61, RAD = 6;
  function inFrame(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = x < X0 + RAD ? (X0 + RAD - x) : x > X1 - RAD ? (x - (X1 - RAD)) : 0;
    const dy = y < Y0 + RAD ? (Y0 + RAD - y) : y > Y1 - RAD ? (y - (Y1 - RAD)) : 0;
    return dx * dx + dy * dy <= RAD * RAD;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || !inFrame(x, y)) return;
    main[y * N + x] = c;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }

  function drawGrapeCluster(gx, gy, scale, sway) {
    const cx = gx + sway;
    const rows = scale > 0.9 ? [3, 3, 2, 1] : [2, 2, 1];
    const r = scale > 0.9 ? 1.8 : 1.4;
    let cy = gy;
    for (let row = 0; row < rows.length; row++) {
      const cnt = rows[row];
      for (let k = 0; k < cnt; k++) {
        const bx = cx + (k - (cnt - 1) / 2) * (r * 1.75);
        oval(bx, cy, r, r, C.grp1);
        px(bx - 0.5, cy - 0.5, C.grp2);
        if (k === 0) px(bx - 0.8, cy - 0.8, C.grp3);
        if (row === 0 && k === 0) px(bx - 0.8, cy - 0.8, C.grpH);
        px(bx + 0.8, cy + 0.8, C.grp0);
      }
      cy += r * 1.55;
    }
  }

  function drawLeafPatch(cx, cy, rx, ry, pal) {
    oval(cx, cy, rx, ry, pal[0]);
    oval(cx - 0.7, cy - 0.7, rx * 0.82, ry * 0.78, pal[1]);
    oval(cx - 1.2, cy - 1.2, rx * 0.52, ry * 0.48, pal[2]);
  }

  // Sun motes drifting lazily through golden autumn light beams
  const motes = [
    [22, 27, 0.0], [34, 24, 0.25], [44, 30, 0.5],
    [27, 37, 0.7], [38, 35, 0.15], [31, 44, 0.85],
    [41, 42, 0.4], [25, 32, 0.6],
  ];

  function art(f) {
    const phase = (f / 48) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.9;
    const lightPulse = (Math.sin(phase) + 1) * 0.5;

    // 1. Warm golden autumn sky backdrop + distant rolling vineyard hills
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inFrame(x, y)) continue;
        if (y < 41) {
          let col = C.sky0;
          if (y > 32) col = C.sky3;
          else if (y > 24) col = C.sky2;
          else if (y > 16) col = C.sky1;
          // Diagonal shimmering autumn sun rays streaming through trellis
          const ray = (x - 34) * 0.6 + (y - 12) * 0.45;
          if (y > 16 && y < 40 && Math.abs(Math.sin(ray * 0.22 + phase * 0.5)) > 0.88) {
            col = col === C.sky3 ? C.moteW : C.sky3;
          }
          main[y * N + x] = col;
        } else {
          // Ground meadow flanks
          const dx = Math.abs(x - 34);
          main[y * N + x] = dx > 16 ? C.grass0 : (y % 4 === 0 ? C.grass2 : C.grass1);
        }
      }
    }
    // Soft glowing low sun horizon arc
    oval(34, 39, 9, 5, C.mote);
    oval(34, 39, 5, 3, C.moteW);
    // Gentle distant golden hills
    oval(22, 42, 14, 5, C.hill0);
    oval(46, 42, 15, 5, C.hill1);

    // 2. Receding sunlit dirt/stone vineyard path narrowing toward horizon
    for (let y = 40; y <= Y1; y++) {
      const t = (y - 40) / (Y1 - 40); // 0 = horizon, 1 = foreground
      const hw = 2.5 + t * 18.5;
      for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
        if (!inFrame(x, y)) continue;
        const u = Math.abs(x - 34) / hw;
        // Dappled sunlight pools swaying softly across the path!
        const dapple = Math.sin(y * 0.45 - Math.sin(phase) * 0.8) + Math.cos((x - 34) * 0.28);
        let col = C.path2;
        if (u > 0.82) col = C.path0;
        else if (dapple > (0.65 - lightPulse * 0.25)) col = t < 0.45 ? C.pathH : C.path3;
        else if (dapple < -0.55) col = C.path1;
        // Cobblestone / sunlit soil texture lines
        if ((y === 47 || y === 53 || y === 58) && (x + y * 3) % 7 < 4 && u < 0.78) col = C.path1;
        if (t > 0.3 && (x * 5 + y * 7) % 19 === 0 && u < 0.75) col = C.pathH;
        main[y * N + x] = col;
      }
    }

    // 3. Receding wooden pergola / arched vineyard trellis ribs!
    const drawArch = (xL, xR, yTop, yBot, w, col, colHi) => {
      // Two vertical timber posts
      line(xL, yTop + 10, xL, yBot, col, w);
      line(xR, yTop + 10, xR, yBot, col, w);
      if (colHi) {
        line(xL - 1, yTop + 10, xL - 1, yBot, colHi, 1);
      }
      // Graceful curved arch spanning overhead
      const cx = (xL + xR) / 2;
      const rx = (xR - xL) / 2;
      for (let i = 0; i <= 28; i++) {
        const a = Math.PI + (i / 28) * Math.PI;
        const ax = cx + Math.cos(a) * rx;
        const ay = yTop + 10 + Math.sin(a) * 10;
        oval(ax, ay, w * 0.55, w * 0.55, col);
        if (colHi && i > 4 && i < 18) px(ax, ay - 1, colHi);
      }
    };
    // Back distant arch
    drawArch(24, 44, 24, 43, 1.5, C.wood2, C.wood3);
    // Midground arch
    drawArch(17, 51, 18, 49, 2.5, C.wood1, C.wood2);
    // Connecting overhead wooden perspective purlins
    line(11, 20, 24, 28, C.wood1, 1);
    line(57, 20, 44, 28, C.wood1, 1);
    line(22, 11, 29, 25, C.wood2, 1);
    line(46, 11, 39, 25, C.wood2, 1);
    // Foreground bold dark walnut arch posts
    drawArch(9, 59, 9, 60, 4.0, C.wood0, C.wood2);

    // 4. Lush crimson, burnt-orange & golden autumn grapevine canopy!
    const redPal = [C.leaf0, C.leaf1, C.leaf2];
    const orgPal = [C.leaf1, C.leaf2, C.leaf3];
    const gldPal = [C.leaf2, C.leaf4, C.leafH];
    // Back & side canopy layers
    drawLeafPatch(15, 22, 7, 5, orgPal);
    drawLeafPatch(53, 22, 7, 5, redPal);
    drawLeafPatch(11, 32, 5, 7, redPal);
    drawLeafPatch(57, 32, 5, 7, orgPal);
    drawLeafPatch(12, 41, 4, 6, gldPal);
    drawLeafPatch(56, 41, 4, 6, redPal);
    // Lush overhead arch canopy draping richly across top
    drawLeafPatch(16, 12, 8, 5, redPal);
    drawLeafPatch(26, 10, 8, 5, gldPal);
    drawLeafPatch(37, 9, 9, 5, orgPal);
    drawLeafPatch(48, 11, 8, 5, gldPal);
    drawLeafPatch(54, 15, 7, 5, redPal);
    drawLeafPatch(20, 17, 6, 4, gldPal);
    drawLeafPatch(32, 15, 7, 4, gldPal);
    drawLeafPatch(44, 16, 6, 4, orgPal);
    // Crisp bright autumn leaf sparkles/edge highlights
    for (const [lx, ly] of [[24, 9], [28, 13], [36, 8], [46, 10], [18, 16], [52, 14]]) {
      px(lx, ly, C.leafH);
    }

    // 5. Plump hanging PURPLE grape clusters swaying subtly from the trellis!
    drawGrapeCluster(21, 19, 1.0, sway * 0.8);
    drawGrapeCluster(30, 17, 0.78, sway * 0.5);
    drawGrapeCluster(40, 18, 0.85, sway * 0.6);
    drawGrapeCluster(49, 20, 1.0, sway * 0.9);
    drawGrapeCluster(14, 30, 0.85, sway * 0.7);
    drawGrapeCluster(54, 31, 0.8, sway * 0.7);

    // 6. Floating shimmering golden autumn sun motes & one falling golden leaf!
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, off] = motes[i];
      const p = ((f / 48) + off) % 1;
      const dx = Math.sin(p * Math.PI * 2 + i) * 2.2;
      const dy = Math.cos(p * Math.PI * 2 + i * 1.7) * 1.8;
      const col = Math.sin(p * Math.PI * 2 * 2) > 0.3 ? C.moteW : C.mote;
      px(mx + dx, my + dy, col);
    }
    // Single fluttering golden leaf drifting gently downward into sunlit path
    const lp = f / 48;
    const fx = 34 + Math.sin(lp * Math.PI * 4) * 7.5;
    const fy = 22 + lp * 32;
    px(fx, fy, C.leaf4);
    px(fx + 1, fy, C.leafH);
    px(fx, fy + 1, C.leaf2);

    // 7. Crisp rounded-rectangle dark vignette diorama border (2px ink outline)
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inFrame(x, y)) continue;
        let distOut = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
          if (!inFrame(x + dx, y + dy)) { distOut = Math.abs(dx) + Math.abs(dy); break; }
        }
        if (distOut === 1) main[y * N + x] = C.K;
        else if (distOut === 2) {
          // Subtle inner warm wooden bevel edge inside the dark ink outline
          main[y * N + x] = (x + y < 68) ? C.frameHi : C.K;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_vineyard_arch_16bit;
},
function(){
const leather_stitching_pony_16bit = (() => {
  // 革を挟んで縫う木製レーシングポニー　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    wood0: rgb("#5c3218"),
    wood1: rgb("#8a5228"),
    wood2: rgb("#ba7842"),
    wood3: rgb("#de9e5e"),
    woodH: rgb("#f5ca8a"),
    knob0: rgb("#6e101c"),
    knob1: rgb("#a81e2c"),
    knob2: rgb("#dc3842"),
    knob3: rgb("#ff6e6a"),
    knobW: rgb("#ffe0dc"),
    lea0: rgb("#661220"),
    lea1: rgb("#a62030"),
    lea2: rgb("#d83c48"),
    lea3: rgb("#f56e6e"),
    stitch: rgb("#fff2cc"),
    steel0: rgb("#5c687c"),
    steel1: rgb("#98a8be"),
    steel2: rgb("#d4e2f2"),
    steelW: rgb("#ffffff"),
    sparkY: rgb("#fff09c"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) === r ? C.sparkY : C.steelW);
        px(x, y + i, Math.abs(i) === r ? C.sparkY : C.steelW);
      }
    }, C.K, 1);
  }

  function art(f) {
    const phase = (f / 48) * Math.PI * 2;
    const cx = 34;

    // Wide beveled wooden horizontal base seat plank
    part(() => {
      // Top bevel surface
      poly([[11, 51], [57, 51], [59, 55], [9, 55]], C.wood3);
      for (let x = 12; x < 56; x += 5) px(x, 52, C.woodH);
      // Thick front plank face
      rect(9, 55, 51, 5, C.wood1);
      rect(9, 55, 51, 1, C.wood2);
      rect(9, 59, 51, 1, C.wood0);
      for (let x = 13; x < 55; x += 6) line(x, 57, x + 3, 57, C.wood0);
      // Tiny brass joinery dowels on base front
      px(26, 57, C.steel2); px(42, 57, C.steel2);
    }, C.K, 1);

    // Back / left upright wooden clamping jaw (angled subtly inward toward top!)
    part(() => {
      poly([[22, 52], [29, 52], [32, 23], [27, 23]], C.wood1);
      line(23, 51, 27, 24, C.wood2, 1);
      line(24, 51, 28, 24, C.wood3, 1);
      // Slight rounded jaw bevel facing front
      rect(27, 21, 5, 4, C.wood2);
      line(27, 21, 31, 21, C.woodH, 1);
      // Subtle wood grain lines
      line(25, 44, 28, 30, C.wood0);
    }, C.K, 1);

    // Back steel end-washer peeking out left jaw
    part(() => {
      oval(21, 36, 2.2, 3.2, C.steel1);
      px(20, 35, C.steelW);
    }, C.K, 1);

    // Vivid RED leather strap clamped tightly between the top jaws!
    part(() => {
      poly([[28, 22], [38, 22], [40, 12], [27, 12]], C.lea1);
      rect(29, 13, 6, 9, C.lea2);
      line(28, 13, 28, 21, C.lea3, 1);
      line(38, 13, 39, 21, C.lea0, 1);
      // Top folded crease highlight
      line(27, 12, 39, 12, C.lea3, 1);
      // Neat cream saddle-stitch dashes along leather edge
      for (const sy of [14, 17, 20]) {
        px(33, sy, C.stitch);
        px(34, sy, C.stitch);
      }
    }, C.K, 1);

    // Front / right upright wooden clamping jaw curving gracefully to pinch top!
    part(() => {
      poly([[37, 52], [44, 52], [39, 23], [34, 23]], C.wood2);
      // Shaded side thickness face for 3D depth
      poly([[44, 52], [47, 51], [42, 23], [39, 23]], C.wood0);
      // Highlight edge along front jaw
      line(37, 51, 34, 24, C.woodH, 1);
      line(38, 51, 35, 24, C.wood3, 1);
      // Rounded top clamping lip
      rect(34, 21, 6, 3, C.wood3);
      line(34, 21, 39, 21, C.woodH, 1);
      // Subtle grain flecks
      line(40, 44, 37, 30, C.wood1);
      // Tiny dark narrow slot shadow visible near base
      line(31, 48, 34, 31, C.wood0);
    }, C.K, 1);

    // Horizontal steel threaded bolt passing cleanly through the clamping jaws
    part(() => {
      rect(21, 35, 29, 3, C.steel1);
      rect(21, 35, 29, 1, C.steelW);
      rect(21, 37, 29, 1, C.steel0);
      for (let x = 23; x < 48; x += 2) px(x, 36, C.steel0);
      // Round metal washer resting against right jaw
      oval(44, 36.5, 2.0, 3.6, C.steel2);
      line(43, 34, 43, 39, C.steelW);
    }, C.K, 1);

    // Prominent RED carved tightening screw knob / wingnut on the right!
    part(() => {
      const kx = 51, ky = 36.5;
      // Winged star knob shape
      oval(kx, ky, 4.2, 4.5, C.knob1);
      oval(kx, ky - 5.2, 2.6, 2.4, C.knob2);
      oval(kx, ky + 5.2, 2.6, 2.4, C.knob0);
      // Rich glossy cel shading
      oval(kx - 0.8, ky - 1, 2.8, 2.8, C.knob2);
      px(kx - 1.5, ky - 2, C.knob3);
      px(kx - 1, ky - 5.8, C.knobW);
      px(kx - 1, ky - 2.2, C.knobW);
      // Central brass/steel cap nut
      oval(kx + 1, ky, 1.4, 1.4, C.steel2);
      px(kx + 1, ky - 0.5, C.steelW);
    }, C.K, 1);

    // Animated gleaming SILVER sewing needle sliding cleanly across the red leather!
    const pull = Math.sin(phase + 0.85); // starts clearly emerging diagonally on frame 0!
    const nx0 = 23 + pull * 10;
    const ny0 = 15.0 - Math.abs(pull) * 1.1;
    const nx1 = nx0 + 16;
    const ny1 = ny0 - 5.2;

    // Cream waxed stitching thread trailing playfully behind the needle eye!
    part(() => {
      const txEnd = nx0 - 1;
      const tyEnd = ny0 + 0.5;
      const droop = 4.2 + Math.cos(phase + 0.85) * 1.8;
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const pxX = 33 + (txEnd - 33) * t;
        const pxY = 17 + (tyEnd - 17) * t + Math.sin(t * Math.PI) * droop;
        px(pxX, pxY, C.stitch);
      }
    }, C.wood0, 0);

    part(() => {
      line(nx0, ny0, nx1, ny1, C.steel1, 2);
      line(nx0 + 2, ny0 - 0.6, nx1, ny1, C.steel2, 1);
      // Gleaming sharp needle point
      px(nx1, ny1, C.steelW);
      px(nx1 - 1, ny1, C.steelW);
      // Tiny dark needle eye at tail
      px(nx0, ny0, C.K);
    }, C.K, 1);

    // Sharp sparkling glint flashing on the silver needle tip as it pulls clear!
    if (f <= 8 || (f >= 24 && f <= 34)) {
      const r = f <= 8 ? [2, 3, 4, 4, 3, 2, 1, 0, 0][f] : [0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0][f - 24];
      star(Math.round(nx1), Math.round(ny1), r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_stitching_pony_16bit;
},
function(){
const wooden_spice_mill_duo_16bit = (() => {
  // 丸頭の白木と茶木の塩胡椒挽き　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    maple: [rgb("#8e6c44"), rgb("#b89566"), rgb("#dbbe8f"), rgb("#f0dcb4"), rgb("#fff4da")],
    walnut: [rgb("#2a1812"), rgb("#472a1e"), rgb("#6c412c"), rgb("#966040"), rgb("#c48a5f")],
    brass0: rgb("#784c14"),
    brass1: rgb("#bd8628"),
    brass2: rgb("#ecc04c"),
    brassW: rgb("#fff4b2"),
    sil0: rgb("#6a7688"),
    sil1: rgb("#aebcd0"),
    silW: rgb("#ffffff"),
    sparkY: rgb("#ffe885"),
    sparkW: rgb("#ffffff"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) === r ? C.sparkY : C.sparkW);
        px(x, y + i, Math.abs(i) === r ? C.sparkY : C.sparkW);
      }
    }, C.K, 1);
  }

  function millProfile(t) {
    // Turned classic hourglass spice mill profile: t=0 top neck seam, t=1 foot base
    if (t < 0.14) return 7.4 - t * 9;
    if (t < 0.42) return 6.2 + Math.sin(((t - 0.14) / 0.28) * Math.PI * 0.5) * 1.4 - (t - 0.14) * 5;
    if (t < 0.65) return 5.8 + (t - 0.42) * 16;
    if (t < 0.88) return 9.5 - Math.sin(((t - 0.65) / 0.23) * Math.PI) * 1.1;
    return 9.8 + (t - 0.88) * 6;
  }

  function drawMill(cx, yBase, height, pal, isLight, rotAng, f) {
    const bodyTop = yBase - height + 16;
    const headCy = bodyTop - 7;
    const sh = ((f % 48) / 48) * 1.8 - 0.9;

    // Stationary turned hourglass wooden mill body
    part(() => {
      for (let y = bodyTop; y <= yBase; y++) {
        const t = (y - bodyTop) / (yBase - bodyTop);
        const hw = Math.round(millProfile(t));
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          // Cylindrical directional light + distinct warm turned wood grain curves
          const grain = Math.sin(u * 6.5 + t * 2.1 + (isLight ? 0.2 : 1.7)) * 0.28;
          let lit = -0.55 * u + 0.34 + grain;
          if (Math.abs(u - sh * 0.45) < 0.16 && u > -0.7 && u < 0.5) lit += 0.34;
          let idx = 2;
          if (lit > 0.72) idx = 4;
          else if (lit > 0.42) idx = 3;
          else if (lit > 0.08) idx = 2;
          else if (lit > -0.25) idx = 1;
          else idx = 0;
          px(x, y, pal[idx]);
        }
      }
      // Crisp turned waist decorative groove + brass collar ring!
      const neckY = bodyTop + 1;
      for (let x = cx - 7; x <= cx + 7; x++) {
        const u = (x - cx) / 7;
        px(x, neckY, u < -0.2 ? C.brassW : u < 0.35 ? C.brass2 : u < 0.7 ? C.brass1 : C.brass0);
      }
      // Foot bevel ring shadow
      for (let x = cx - 9; x <= cx + 9; x++) {
        px(x, yBase - 1, pal[0]);
      }
    }, C.K, 1);

    // Spinning round wooden BALL HEAD with clearly rotating curved wood grain!
    part(() => {
      const rx = 8.4, ry = 8.0;
      for (let y = Math.floor(headCy - ry - 1); y <= Math.ceil(headCy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const nx = (x - cx) / rx, ny = (y - headCy) / ry;
          const d = nx * nx + ny * ny;
          if (d > 1) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d));
          // True 3D spherical longitude angle rotated smoothly!
          const lon = Math.atan2(nx, nz) + rotAng;
          // Distinct wrapping wood grain ribbons so spinning reads unmistakably!
          const stripe = Math.sin(lon * 3.0 + ny * 1.15);
          const grainBoost = stripe > 0.45 ? -0.52 : stripe < -0.55 ? 0.22 : 0;
          const lit = -0.48 * nx - 0.54 * ny + 0.62 * nz + grainBoost;
          let idx = 2;
          if (lit > 0.78) idx = 4;
          else if (lit > 0.44) idx = 3;
          else if (lit > 0.12) idx = 2;
          else if (lit > -0.2) idx = 1;
          else idx = 0;
          // Glossy upper-left lacquer highlight dot
          if (Math.hypot(nx + 0.42, ny + 0.42) < 0.25) idx = 4;
          px(x, y, pal[idx]);
        }
      }
      // Subtle top metal tension finial knob ("S" silver on maple, brass on walnut!)
      const fy = headCy - ry - 1;
      oval(cx, fy, 2.2, 1.5, isLight ? C.sil1 : C.brass1);
      px(cx - 1, fy - 0.5, isLight ? C.silW : C.brassW);
      px(cx + 1, fy + 0.5, isLight ? C.sil0 : C.brass0);
    }, C.K, 1);
  }

  function art(f) {
    const angL = (f / 48) * Math.PI * 2;
    const angR = -(f / 48) * Math.PI * 2 + 0.8;

    // Friendly pair standing side-by-side: pale maple (left) & rich walnut (right)
    drawMill(22, 59, 48, C.maple, true, angL, f);
    drawMill(46, 59, 51, C.walnut, false, angR, f + 12);

    // Crisp twinkles kissing the glossy spinning ball heads!
    if (f >= 4 && f <= 14) {
      star(18, 16, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][f - 4]);
    }
    if (f >= 26 && f <= 36) {
      star(43, 13, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][f - 26]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spice_mill_duo_16bit;
},
function(){
const rotary_dial_encoder_16bit = (() => {
  // 大きな銀ノブの映像編集ダイヤル　12fps・48コマ
  const N = 68;
  const K = "#141620";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    base0: rgb("#161924"),
    base1: rgb("#232838"),
    base2: rgb("#343c50"),
    base3: rgb("#4c566e"),
    baseH: rgb("#6d7a96"),
    sil0: rgb("#586274"),
    sil1: rgb("#8490a4"),
    sil2: rgb("#b4c0d2"),
    sil3: rgb("#dce6f2"),
    silW: rgb("#ffffff"),
    dimMark: rgb("#1d2638"),
    ledOff: rgb("#20364c"),
    led0: rgb("#1674c4"),
    led1: rgb("#3ab8ff"),
    led2: rgb("#9ce8ff"),
    ledW: rgb("#ffffff"),
    foot: rgb("#0e1018"),
    accent: rgb("#e65848"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(f) {
    const cx = 34;
    const phase = (f / 48) * Math.PI * 2;
    // Smooth back-and-forth rotary sweep from -115° to +115° around top (-π/2)!
    const sweep = Math.sin(phase); // -1..+1
    const knobAng = -Math.PI / 2 + sweep * (Math.PI * 0.64);

    // Subtle rubber feet under heavy black chassis
    part(() => {
      rect(13, 56, 8, 3, C.foot);
      rect(47, 56, 8, 3, C.foot);
    }, C.K, 1);

    // Heavy sleek matte-black beveled desktop controller base
    part(() => {
      // Elevated 3/4 oval-rect top surface + thick chamfered front apron
      const rx = 26.5, ry = 19.5;
      // Front thick vertical housing skirt
      for (let y = 37; y <= 55; y++) {
        const sh = y === 55 ? C.base0 : y < 40 ? C.base3 : y < 49 ? C.base1 : C.base0;
        const hw = Math.round(rx - (y > 51 ? (y - 51) * 1.1 : 0));
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          let col = sh;
          if (u < -0.78 && y < 52) col = C.base2;
          else if (u > 0.78) col = C.base0;
          px(x, y, col);
        }
      }
      // Subtle machined front bevel accent line & tiny red status dot
      for (let x = cx - 22; x <= cx + 22; x++) px(x, 47, C.base2);
      px(cx + 17, 51, C.accent);
      px(cx + 18, 51, C.accent);
      rect(cx - 19, 51, 6, 1, C.base3);

      // Top angled matte-black deck surface
      oval(cx, 33, rx, ry, C.base2);
      oval(cx, 33, rx - 1.5, ry - 1.2, C.base1);
      // Top bevel catch highlight
      for (let i = 0; i <= 36; i++) {
        const a = Math.PI * 1.08 + (i / 36) * Math.PI * 0.84;
        px(cx + Math.cos(a) * (rx - 1.2), 33 + Math.sin(a) * (ry - 1.0), C.baseH);
      }
      // Recessed subtle circular track groove around the silver knob
      oval(cx, 32, 20.5, 14.5, C.base0);
      oval(cx, 32, 18.8, 13.0, C.base1);

      // 13 glowing BLUE LED scale tick lights arranged around top horseshoe arc!
      const ledCount = 13;
      const startA = -Math.PI / 2 - Math.PI * 0.68;
      const endA = -Math.PI / 2 + Math.PI * 0.68;
      for (let i = 0; i < ledCount; i++) {
        const t = i / (ledCount - 1);
        const a = startA + (endA - startA) * t;
        const lx = Math.round(cx + Math.cos(a) * 21.8);
        const ly = Math.round(32 + Math.sin(a) * 15.6);
        // Active glow tracks the knob pointer smoothly!
        const lit = a <= knobAng + 0.14;
        const head = Math.abs(a - knobAng) < 0.24;
        if (head) {
          oval(lx, ly, 1.8, 1.4, C.led2);
          px(lx, ly, C.ledW);
          px(lx + Math.cos(a) * 1.2, ly + Math.sin(a) * 0.9, C.led1);
        } else if (lit) {
          oval(lx, ly, 1.4, 1.1, C.led1);
          px(lx, ly, C.led2);
        } else {
          oval(lx, ly, 1.1, 0.9, C.ledOff);
        }
      }
    }, C.K, 1);

    // Big hero machined brushed-SILVER rotary dial knob rising from center!
    part(() => {
      const kx = cx, kyTop = 21, kyBot = 33, r = 14.5, ry = 9.8;
      // Cylindrical thick knurled silver side skirt
      for (let y = kyTop; y <= kyBot + 3; y++) {
        for (let x = kx - r; x <= kx + r; x++) {
          const dx = x - kx;
          const u = dx / r;
          if (Math.abs(u) > 1) continue;
          const rimY = kyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.82;
          if (y > rimY) continue;
          // Rotating machined vertical knurling ridges along knob perimeter!
          const ridge = Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 14 + knobAng * 6);
          let col = C.sil1;
          if (u >= -0.7 && u <= -0.3) col = ridge > 0.3 ? C.silW : C.sil3;
          else if (u < 0.15) col = ridge > 0.2 ? C.sil3 : C.sil2;
          else if (u < 0.65) col = ridge > 0.25 ? C.sil2 : C.sil1;
          else col = ridge > 0.3 ? C.sil1 : C.sil0;
          if (y > rimY - 1.2) col = C.sil0;
          px(x, y, col);
        }
      }
      // Top circular machined brushed-silver face (3/4 oval)
      for (let y = Math.floor(kyTop - ry - 1); y <= Math.ceil(kyTop + ry + 1); y++) {
        for (let x = Math.floor(kx - r - 1); x <= Math.ceil(kx + r + 1); x++) {
          const nx = (x - kx) / r, ny = (y - kyTop) / ry;
          const d = nx * nx + ny * ny;
          if (d > 1) continue;
          // Outer chamfered bright rim ring
          if (d > 0.84) {
            px(x, y, (-nx - ny > 0.2) ? C.silW : C.sil2);
            continue;
          }
          // Smooth brushed-aluminum conical radial sheen rotating subtly with knob
          const a = Math.atan2(ny, nx);
          const sheen = Math.cos((a + 2.35) * 2) * 0.5 + 0.5;
          const micro = Math.sin((a - knobAng) * 6) * 0.05;
          const v = sheen + micro;
          let col = C.sil2;
          if (v > 0.86) col = C.silW;
          else if (v > 0.52) col = C.sil3;
          else if (v < 0.18) col = C.sil1;
          // Subtle inner dish ring bevel
          if (d < 0.36 && d > 0.3) col = C.sil1;
          px(x, y, col);
        }
      }
      // Recessed engraved pointer dimple rotating smoothly along top rim!
      const dx = kx + Math.cos(knobAng) * (r * 0.62);
      const dy = kyTop + Math.sin(knobAng) * (ry * 0.62);
      oval(dx, dy, 2.3, 1.8, C.dimMark);
      oval(dx, dy, 1.4, 1.0, C.led1);
      px(dx, dy, C.ledW);
      // Small bright line connecting dimple toward outer bezel edge
      const pxOut = kx + Math.cos(knobAng) * (r * 0.85);
      const pyOut = kyTop + Math.sin(knobAng) * (ry * 0.85);
      px(pxOut, pyOut, C.led2);
    }, C.K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rotary_dial_encoder_16bit;
},
function(){
const coral_branch_ring_holder_16bit = (() => {
  // 赤い珊瑚枝の指輪ディスプレイ　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const colCache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = colCache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }
  const C = {
    K: rgb(K),
    dish0: rgb("#8a9ab4"),
    dish1: rgb("#b8c8dc"),
    dish2: rgb("#dce6f2"),
    dish3: rgb("#f2f6fc"),
    dishW: rgb("#ffffff"),
    coral0: rgb("#63141c"),
    coral1: rgb("#9e2226"),
    coral2: rgb("#d83c32"),
    coral3: rgb("#f56a4c"),
    coralH: rgb("#ffa682"),
    gold0: rgb("#784812"),
    gold1: rgb("#be841e"),
    gold2: rgb("#f0be3c"),
    gold3: rgb("#ffe47a"),
    goldW: rgb("#fffbe0"),
    gem0: rgb("#2084b8"),
    gem1: rgb("#5cd2f5"),
    gem2: rgb("#c2f6ff"),
    gemW: rgb("#ffffff"),
    sparkY: rgb("#fff09c"),
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function branch(x0, y0, x1, y1, r0, r1) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      const rc = Math.ceil(r + 0.5);
      for (let dy = -rc; dy <= rc; dy++) {
        for (let dx = -rc; dx <= rc; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 0.15) continue;
          const lit = (-0.55 * dx - 0.55 * dy) / (r || 1);
          let col = C.coral2;
          if (lit > 0.52) col = C.coralH;
          else if (lit > 0.16) col = C.coral3;
          else if (lit < -0.42) col = C.coral0;
          else if (lit < -0.14) col = C.coral1;
          px(x + dx, y + dy, col);
        }
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t >= 10) return;
    const r = [0, 1, 2, 3, 4, 4, 3, 2, 1, 0][t];
    if (r < 1) return;
    post.push([x, y, C.gemW]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.gemW;
      post.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function art(f) {
    const cx = 34;
    const shX = 12 + ((f % 48) / 48) * 44;

    // Glossy round WHITE glazed porcelain jewelry dish at bottom!
    part(() => {
      // Lower curved base shadow skirt
      oval(cx, 52, 23.5, 7.8, C.dish0);
      oval(cx, 50, 24.5, 8.2, C.dish1);
      oval(cx, 49, 24.5, 7.8, C.dish2);
      // Inner glazed basin pool
      oval(cx, 49, 20.5, 5.8, C.dish1);
      oval(cx, 48.5, 19.2, 4.9, C.dish3);
      // Subtle glossy moving luster sheen gliding across white porcelain dish!
      for (let y = 44; y <= 55; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          const sx = Math.round(shX + dx - (y - 49) * 0.6);
          if (sx > 12 && sx < 56) {
            const u = (sx - cx) / 23.5, v = (y - 49) / 7.5;
            if (u * u + v * v <= 0.94) {
              px(sx, y, Math.abs(dx) <= 1 ? C.dishW : C.dish3);
            }
          }
        }
      }
      // Subtle soft rosy coral reflection shadow right beneath stem root
      oval(cx, 48.5, 7.5, 2.2, C.dish0);
      // Crisp bright white porcelain front lip rim highlight
      for (let i = 0; i <= 26; i++) {
        const a = 0.25 + (i / 26) * 2.6;
        px(cx + Math.cos(a) * 23.2, 49.5 + Math.sin(a) * 7.2, (i > 2 && i < 14) ? C.dishW : C.dish3);
      }
    }, C.K, 1);

    // Vivid vermilion-red branching CORAL tree sculpture rising from the porcelain dish!
    part(() => {
      // Base mount trunk
      oval(cx, 47.5, 5.2, 2.8, C.coral1);
      branch(cx, 47, cx - 1, 35, 3.8, 3.0);
      // Central tall crown branch
      branch(cx - 1, 35, cx - 2, 18, 2.9, 2.2);
      branch(cx - 2, 18, cx + 2, 9, 2.1, 1.5);
      // Upper left forked antler branch
      branch(cx - 2, 24, 21, 14, 2.3, 1.6);
      branch(21, 14, 17, 10, 1.6, 1.2);
      branch(22, 17, 26, 11, 1.6, 1.2);
      // Mid left sturdy horizontal branch (holds the hanging gold ring clearly!)
      branch(cx - 1, 36, 17, 29, 2.5, 1.8);
      branch(17, 29, 13, 24, 1.7, 1.2);
      // Prominent right sweeping coral fork
      branch(cx, 33, 45, 24, 2.7, 2.0);
      branch(45, 24, 51, 16, 1.9, 1.3);
      branch(44, 25, 42, 15, 1.8, 1.2);
      // Tiny lower right nub branch
      branch(cx + 2, 39, 46, 36, 2.2, 1.5);
      // Organic tiny coral pore texture dots
      for (const [dx, dy] of [[33, 41], [35, 34], [32, 28], [40, 29], [25, 31], [33, 21], [47, 20], [19, 27]]) {
        px(dx, dy, C.coral0);
      }
      // Upper specular coral luster dots
      for (const [dx, dy] of [[34, 10], [17, 10], [26, 11], [50, 16], [42, 15], [15, 24]]) {
        px(dx, dy, C.coralH);
      }
    }, C.K, 1);

    // Back arc of the hanging GOLD ring looping cleanly behind the coral branch!
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI + (i / 20) * Math.PI;
        const rx = 18.5 + Math.cos(a) * 5.2;
        const ry = 31.5 + Math.sin(a) * 4.4;
        oval(rx, ry, 1.0, 1.0, C.gold0);
      }
    }, C.K, 1);

    // Front arc of the hanging GOLD ring + gleaming faceted GEMSTONE!
    part(() => {
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI;
        const rx = 18.5 + Math.cos(a) * 5.4;
        const ry = 31.5 + Math.sin(a) * 5.2;
        const col = i < 10 ? C.gold3 : i < 18 ? C.gold2 : C.gold1;
        oval(rx, ry, 1.15, 1.15, col);
        if (i > 4 && i < 10) px(rx, ry - 1, C.goldW);
      }
      // Faceted prong setting & icy diamond gemstone shining at front bottom of hanging ring!
      const gx = 18.5, gy = 37;
      oval(gx, gy, 2.9, 2.6, C.gold2);
      oval(gx, gy - 0.5, 2.1, 1.9, C.gem0);
      px(gx - 1, gy - 1, C.gem1);
      px(gx, gy - 1, C.gem2);
      px(gx + 1, gy - 1, C.gem1);
      px(gx, gy, C.gem1);
      px(gx - 1, gy - 2, C.gemW);
      px(gx, gy - 2, C.gem2);
    }, C.K, 1);

    // Crisp twinkling sparkles on the gemstone & porcelain dish rim!
    twinkle(f, 0, 19, 36, C.gem2);
    twinkle(f, 24, 19, 36, C.sparkY);
    twinkle(f, 18, 46, 51, C.sparkY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    post.length = 0;
    art(f);
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) main[y * N + x] = c;
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_branch_ring_holder_16bit;
}
]);
