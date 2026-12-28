window.pixelBatch("6671-16bit",[
function(){
const wooden_pull_along_dog_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Pale birch / white-wood toy body
    wHi: col("#fffcf0"),
    wLt: col("#f5e3c1"),
    wMd: col("#d9b689"),
    wSh: col("#ab7e50"),
    wDp: col("#754d2e"),
    // Warm honey-brown wooden floppy ear & tail accent
    eHi: col("#e3a36d"),
    eLt: col("#bd7742"),
    eMd: col("#8a4b28"),
    eSh: col("#572c18"),
    // Glossy red painted wooden wheels & collar
    rHi: col("#ffa89e"),
    rLt: col("#f24952"),
    rMd: col("#bd2035"),
    rSh: col("#731528"),
    // Cream wheel hub / string
    cHi: col("#fffdf5"),
    cMd: col("#d4c5a9"),
    // Brass bell & eye highlight
    bHi: col("#fff2a1"),
    bMd: col("#d99929"),
    gSh: col("#3d333d")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawEllipse(L, cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          lput(L, x, y, shadeFn(dx, dy, x, y));
        }
      }
    }
  }

  function drawWheel(L, wcx, wcy, r, angle, back) {
    for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
      for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
        const dist = Math.hypot(ox, oy);
        if (dist > r) continue;
        let c;
        if (dist <= 1.9) {
          // Wood axle peg
          c = back ? C.wSh : (ox < 0 && oy < 0 ? C.wHi : C.wMd);
        } else if (dist <= 3.7) {
          // Cream inner ring with rotating spoke notches so rolling is unmistakable!
          const a = Math.atan2(oy, ox) - angle;
          const spoke = Math.abs(Math.sin(a * 2)) < 0.35;
          if (back) c = spoke ? C.rSh : C.cMd;
          else c = spoke ? C.rMd : C.cHi;
        } else {
          // Painted red wooden wheel tire
          if (back) {
            c = oy < -1 ? C.rMd : C.rSh;
          } else {
            const lit = (ox * -0.5 + oy * -0.7) / r;
            c = lit > 0.35 ? C.rHi : (lit > -0.1 ? C.rLt : (lit > -0.5 ? C.rMd : C.rSh));
          }
        }
        lput(L, Math.round(wcx + ox), Math.round(wcy + oy), c);
      }
    }
  }

  const parts = new Uint32Array(W * H);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const bounce = Math.sin(t * 2) * 1.1;
    const wheelAng = -t * 4; // forward counter-clockwise roll to the left
    const earFlap = Math.sin(t * 2 - 0.5) * 0.38;
    const tailWag = Math.sin(t * 4) * 0.42;

    buf.fill(0);
    parts.fill(0);

    // 1. Rear red wheels (slightly offset back-right & shaded darker)
    drawWheel(parts, 30.5, 49.5, 6.2, wheelAng + 0.4, true);
    drawWheel(parts, 48.5, 49.5, 6.2, wheelAng + 0.4, true);

    // 2. Cute stubby wagging wooden tail on the right
    const tailBaseX = 48.5, tailBaseY = 36.5 + bounce * 0.8;
    const tAng = -0.95 + tailWag;
    for (let s = 0; s <= 9.5; s += 0.5) {
      const px = tailBaseX + Math.cos(tAng) * s;
      const py = tailBaseY + Math.sin(tAng) * s;
      const r = 2.6 - (s / 9.5) * 0.8;
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          if (ox * ox + oy * oy <= r * r) {
            lput(parts, Math.round(px + ox), Math.round(py + oy),
              ox < 0 && oy < 0 ? C.eHi : (oy > 1 ? C.eSh : C.eLt));
          }
        }
      }
    }

    // 3. Plump rounded white-wood sausage torso (x=24..50, y=33..48)
    const bodyY = 40.5 + bounce * 0.85;
    drawEllipse(parts, 37.5, bodyY, 13.8, 7.2, (dx, dy, x, y) => {
      const grain = (x + y * 3) % 11 === 0 && dy > -0.2 && dy < 0.5;
      if (dy < -0.52) return C.wHi;
      if (dy < -0.05) return grain ? C.wMd : C.wLt;
      if (dy < 0.48) return grain ? C.wSh : C.wMd;
      return C.wSh;
    });
    // Small rounded carved wooden hip/axle base block
    for (let y = Math.round(bodyY + 4); y <= Math.round(bodyY + 8); y++) {
      for (let x = 25; x <= 49; x++) {
        if (y > 49) continue;
        lput(parts, x, y, x < 35 ? C.wMd : C.wSh);
      }
    }

    // 4. Short cute carved wooden legs/neck + glossy red collar with tiny brass bell
    drawEllipse(parts, 26.5, 31.5 + bounce, 5.2, 6.2, (dx, dy) =>
      dx < -0.2 ? C.wHi : (dx < 0.35 ? C.wLt : C.wMd));
    // Red painted collar band
    for (let ox = -5; ox <= 5; ox++) {
      const cyCol = Math.round(33.5 + bounce + Math.abs(ox) * 0.16);
      lput(parts, 26 + ox, cyCol, ox < -1 ? C.rHi : (ox < 2 ? C.rLt : C.rMd));
      lput(parts, 26 + ox, cyCol + 1, ox > 2 ? C.rSh : C.rMd);
    }
    // Tiny golden bell dangling at chest
    lput(parts, 22, Math.round(36 + bounce), C.bHi);
    lput(parts, 23, Math.round(36 + bounce), C.bMd);
    lput(parts, 22, Math.round(37 + bounce), C.bMd);

    // 5. Adorable rounded white-wood puppy head facing left
    const hcx = 23.0, hcy = 24.5 + bounce;
    // Main cranium
    drawEllipse(parts, hcx + 1.5, hcy - 0.5, 8.6, 8.0, (dx, dy, x, y) => {
      const grain = (x + y * 2) % 13 === 0;
      if (dy < -0.45 && dx < 0.35) return C.wHi;
      if (dy < 0.15) return grain ? C.wMd : C.wLt;
      if (dx > 0.55 || dy > 0.55) return C.wSh;
      return C.wMd;
    });
    // Cute rounded snout jutting left
    drawEllipse(parts, hcx - 6.8, hcy + 1.5, 5.6, 4.4, (dx, dy) => {
      if (dy < -0.35) return C.wHi;
      if (dy < 0.25) return C.wLt;
      return C.wMd;
    });
    // Cute round wooden button nose + happy smile
    drawEllipse(parts, hcx - 10.8, hcy + 0.3, 2.1, 1.8, (dx, dy) =>
      dx < 0 && dy < 0 ? C.wMd : C.K);
    lput(parts, Math.round(hcx - 11), Math.round(hcy - 0.5), C.cHi); // nose shine
    lput(parts, Math.round(hcx - 8), Math.round(hcy + 4), C.wDp);
    lput(parts, Math.round(hcx - 7), Math.round(hcy + 4), C.wDp);
    lput(parts, Math.round(hcx - 6), Math.round(hcy + 3), C.wDp);
    // Warm rosy cheek paint dot
    lput(parts, Math.round(hcx - 3.5), Math.round(hcy + 2.5), C.rHi);
    lput(parts, Math.round(hcx - 2.5), Math.round(hcy + 2.5), C.rHi);
    // Glossy button eye with catchlight
    for (let oy = -2; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        lput(parts, Math.round(hcx - 2 + ox), Math.round(hcy - 1 + oy), C.K);
      }
    }
    lput(parts, Math.round(hcx - 3), Math.round(hcy - 2), C.cHi);

    // 6. Floppy wooden brown ear on hinge peg flapping adorably!
    const epX = hcx + 4.0, epY = hcy - 2.5;
    const ea = 1.45 - earFlap;
    for (let u = 0; u <= 11.5; u += 0.5) {
      const hw = 2.6 + Math.sin((u / 11.5) * Math.PI * 0.85) * 1.9;
      for (let v = -hw; v <= hw; v += 0.5) {
        const px = Math.round(epX + Math.cos(ea) * u - Math.sin(ea) * v);
        const py = Math.round(epY + Math.sin(ea) * u + Math.cos(ea) * v);
        let c;
        if (v > hw * 0.25 && u < 8) c = C.eHi;
        else if (v > -hw * 0.3) c = C.eLt;
        else if (u > 9.5) c = C.eSh;
        else c = C.eMd;
        lput(parts, px, py, c);
      }
    }
    // Small brass hinge pin securing floppy ear
    lput(parts, Math.round(epX), Math.round(epY), C.bHi);

    // 7. Front pair of chunky red wooden wheels (rolling briskly!)
    drawWheel(parts, 26.5, 51.0, 6.8, wheelAng, false);
    drawWheel(parts, 44.5, 51.0, 6.8, wheelAng, false);

    // Twisted cream pull-string leading out front-left with red bead handle (full 48-frame cycle!)
    const strStartX = 20.5, strStartY = 35.5 + bounce * 0.7;
    const beadX = 9.0 + Math.sin(t) * 0.6, beadY = 34.5 + Math.sin(t + 0.7) * 1.9;
    for (let s = 0; s <= 16; s++) {
      const u = s / 16;
      const sx = strStartX + (beadX - strStartX) * u;
      const sy = strStartY + (beadY - strStartY) * u + Math.sin(u * Math.PI) * 2.4;
      lput(parts, Math.round(sx), Math.round(sy), s % 2 === 0 ? C.cHi : C.cMd);
    }
    // Glossy red wooden pull bead at end of cord
    drawEllipse(parts, beadX, beadY, 2.5, 2.5, (dx, dy) =>
      dx < -0.2 && dy < -0.2 ? C.rHi : (dy > 0.35 ? C.rSh : C.rLt));

    // Apply bold crisp dark outline
    applyOutline(parts, buf, C.K);

    // Subtle ground shadow under wheels
    for (let x = 20; x <= 53; x++) {
      if (!buf[58 * W + x]) buf[58 * W + x] = C.gSh;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pull_along_dog_16bit;
},
function(){
const ceramic_maneki_cat_gold_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Rich glossy golden ceramic palette (5 tones!)
    gSp: col("#fffbe0"),
    gHi: col("#ffe875"),
    gLt: col("#f7c139"),
    gMd: col("#d48e1c"),
    gSh: col("#945414"),
    gDp: col("#5e2e12"),
    // Vermilion red collar, inner ears & cushion accents
    rHi: col("#ffa69e"),
    rLt: col("#f2444d"),
    rMd: col("#bf1f35"),
    rSh: col("#731528"),
    // Glossy koban coin gold/cream edge
    kHi: col("#fffce6"),
    kLt: col("#ffdf6b"),
    kMd: col("#cc881c"),
    // Soft cushion base (tiny red-gold zabuton rim!)
    cHi: col("#ff8787"),
    cMd: col("#cc2d40"),
    cSh: col("#751a2e"),
    // Sparkles
    sp1: col("#ffffff"),
    sp2: col("#fff299"),
    fSh: col("#422f3c")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawEllipse(L, cx, cy, rx, ry, shadeFn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          lput(L, x, y, shadeFn(dx, dy, x, y));
        }
      }
    }
  }

  function drawGoldShade(dx, dy) {
    const lit = dx * -0.58 + dy * -0.52;
    if (lit > 0.56) return C.gSp;
    if (lit > 0.25) return C.gHi;
    if (lit > -0.10) return C.gLt;
    if (lit > -0.45) return C.gMd;
    if (lit > -0.75) return C.gSh;
    return C.gDp;
  }

  // Precompute static seated golden lucky cat body, head, ears, collar, bell, koban coin, left paw
  const catBase = new Uint32Array(W * H);
  const cx = 35;

  // 1. Subtle flat vermilion bottom base rim / seated shadow cushion
  drawEllipse(catBase, cx, 57.5, 16.5, 4.2, (dx, dy) =>
    dy < -0.3 ? C.cHi : (dy < 0.25 ? C.cMd : C.cSh));

  // 2. Plump rounded seated golden ceramic torso
  drawEllipse(catBase, cx, 45.5, 14.5, 13.5, (dx, dy) => {
    let c = drawGoldShade(dx, dy);
    // Bright glossy belly sheen crescent
    const sd = ((dx + 0.35) / 0.28) ** 2 + ((dy + 0.15) / 0.35) ** 2;
    if (sd < 0.85) c = C.gSp;
    return c;
  });

  // 3. Cute golden oval koban coin held on the right side of the belly
  drawEllipse(catBase, 41.5, 48.0, 5.2, 7.6, (dx, dy, x, y) => {
    if (Math.abs(dx) > 0.80 || Math.abs(dy) > 0.82) return C.kMd;
    if (dy < -0.35 && dx < 0.2) return C.kHi;
    // Tiny horizontal coin mark lines
    if ((y === 45 || y === 48 || y === 51) && Math.abs(x - 41.5) < 2.2) return C.kMd;
    return C.kLt;
  });
  // Left paw (viewer's right) hugging the koban coin
  drawEllipse(catBase, 46.5, 47.0, 3.8, 5.0, drawGoldShade);
  lput(catBase, 45, 49, C.gSh);
  lput(catBase, 47, 49, C.gSh);

  // Cute tucked seated front bottom paws
  drawEllipse(catBase, 29.0, 56.5, 4.5, 3.0, drawGoldShade);
  drawEllipse(catBase, 40.5, 56.5, 4.5, 3.0, drawGoldShade);

  // 4. Two perky triangular golden ears with bright vermilion inner hollows
  function drawEar(ex, ey, dir) {
    for (let dy = -9; dy <= 5; dy++) {
      const t = (dy + 9) / 14;
      const hw = 1.1 + t * 5.6;
      for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
        const px = Math.round(ex + ox + dir * (1 - t) * 1.4);
        const py = Math.round(ey + dy);
        if (Math.abs(ox) > hw) continue;
        const inner = Math.abs(ox) < hw * 0.52 && dy > -6 && dy < 3;
        let c;
        if (inner) {
          c = dy < -1 ? C.rHi : (ox * dir > 0 ? C.rMd : C.rLt);
        } else {
          c = ox < -1 ? C.gHi : (ox < 1.5 ? C.gLt : C.gSh);
        }
        lput(catBase, px, py, c);
      }
    }
  }
  drawEar(25.5, 16.5, -1);
  drawEar(44.5, 16.5, 1);

  // 5. Big plump charming golden ceramic head
  drawEllipse(catBase, cx, 24.5, 14.2, 11.2, (dx, dy) => {
    let c = drawGoldShade(dx, dy);
    // Iconic rounded forehead specular patch on glossy ceramic glaze!
    const sd = ((dx + 0.36) / 0.25) ** 2 + ((dy + 0.42) / 0.22) ** 2;
    if (sd < 0.85) c = C.gSp;
    return c;
  });

  // Classic red painted bib/collar snug around neck + plump golden bell!
  for (let x = 22; x <= 48; x++) {
    const dx = (x - cx) / 13.0;
    const cyCol = Math.round(33.5 + (1 - dx * dx) * 3.0);
    for (let dy = 0; dy <= 2; dy++) {
      let c;
      if (dy === 0) c = dx < 0 ? C.rHi : C.rLt;
      else if (dy === 1) c = dx < 0.25 ? C.rLt : C.rMd;
      else c = C.rSh;
      lput(catBase, x, cyCol + dy, c);
    }
  }
  // Golden jingle bell at throat center
  drawEllipse(catBase, cx, 38.0, 3.6, 3.5, (dx, dy) => {
    if (dy > 0.25 && dy < 0.55 && Math.abs(dx) < 0.55) return C.K;
    if (dx < -0.25 && dy < -0.25) return C.gSp;
    return dx > 0.35 || dy > 0.35 ? C.gSh : C.gHi;
  });

  // Adorable face features (smiling eyes, cute nose, happy mouth, delicate whiskers!)
  // Smiling curved eyes
  [28, 42].forEach((ex) => {
    lput(catBase, ex - 2, 24, C.K);
    lput(catBase, ex - 1, 23, C.K);
    lput(catBase, ex, 23, C.K);
    lput(catBase, ex + 1, 23, C.K);
    lput(catBase, ex + 2, 24, C.K);
  });
  // Cute rosy cheek blushes
  lput(catBase, 25, 27, C.rHi); lput(catBase, 26, 27, C.rHi);
  lput(catBase, 44, 27, C.rHi); lput(catBase, 45, 27, C.rHi);
  // Little vermilion triangle nose
  lput(catBase, 34, 26, C.rLt); lput(catBase, 35, 26, C.rLt); lput(catBase, 36, 26, C.rMd);
  lput(catBase, 35, 27, C.rMd);
  // Happy cat mouth ω
  lput(catBase, 35, 28, C.K);
  lput(catBase, 33, 29, C.K); lput(catBase, 34, 29, C.K);
  lput(catBase, 36, 29, C.K); lput(catBase, 37, 29, C.K);
  lput(catBase, 32, 28, C.K); lput(catBase, 38, 28, C.K);
  // Whiskers
  [[23, 25], [22, 25], [23, 27], [22, 28]].forEach(([wx, wy]) => lput(catBase, wx, wy, C.gDp));
  [[47, 25], [48, 25], [47, 27], [48, 28]].forEach(([wx, wy]) => lput(catBase, wx, wy, C.gDp));

  // Decorative tiny red forehead coin mark
  lput(catBase, 35, 16, C.rLt); lput(catBase, 34, 17, C.rLt); lput(catBase, 36, 17, C.rMd); lput(catBase, 35, 18, C.rMd);

  const parts = new Uint32Array(W * H);

  function drawSpark(cxS, cyS, sz) {
    cxS = Math.round(cxS); cyS = Math.round(cyS);
    if (cxS < 5 || cxS > W - 6 || cyS < 5 || cyS > H - 6) return;
    if (!buf[cyS * W + cxS]) buf[cyS * W + cxS] = C.sp1;
    if (sz >= 1) {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ox, oy]) => {
        if (!buf[(cyS + oy) * W + (cxS + ox)]) buf[(cyS + oy) * W + (cxS + ox)] = C.sp2;
      });
    }
    if (sz >= 2) {
      [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(([ox, oy]) => {
        if (!buf[(cyS + oy) * W + (cxS + ox)]) buf[(cyS + oy) * W + (cxS + ox)] = C.sp1;
      });
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const wave = Math.sin(t * 2); // 2 adorable beckoning waves per loop!

    buf.fill(0);
    parts.set(catBase);

    // Traditional waving right paw (on viewer's LEFT side) bobbing playfully up & down!
    const shoulderX = 21.5, shoulderY = 39.0;
    const pawX = 16.5 + Math.cos(t * 2) * 0.9;
    const pawY = 25.0 + wave * 6.0;

    // Thick rounded golden ceramic arm connecting shoulder up to waving paw
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const ax = shoulderX + (pawX - shoulderX) * u - Math.sin(u * Math.PI) * 2.5;
      const ay = shoulderY + (pawY - shoulderY) * u;
      const rad = 4.2 + (u > 0.78 ? 0.6 : 0);
      for (let oy = -5; oy <= 5; oy++) {
        for (let ox = -5; ox <= 5; ox++) {
          if (ox * ox + oy * oy <= rad * rad) {
            const nx = ox / rad, ny = oy / rad;
            lput(parts, Math.round(ax + ox), Math.round(ay + oy), drawGoldShade(nx, ny));
          }
        }
      }
    }
    // Cute tiny red toe pad dots on inner raised paw tip!
    if (wave < 0.2) {
      lput(parts, Math.round(pawX - 1), Math.round(pawY - 1), C.rHi);
      lput(parts, Math.round(pawX + 1), Math.round(pawY - 1), C.rLt);
      lput(parts, Math.round(pawX), Math.round(pawY + 1), C.rLt);
    }

    // Glossy outline around cat + moving waving paw
    applyOutline(parts, buf, C.K);

    // Crisp subtle inner dark crease separating raised waving paw from left cheek
    for (let y = 18; y <= 34; y++) {
      const xCrease = 21;
      if (buf[y * W + xCrease] === C.gDp || (buf[y * W + xCrease] === C.gSh && y > 21 && y < 32)) {
        buf[y * W + xCrease] = C.K;
      }
    }

    // Gentle moving glossy shimmer across belly/face glaze
    const glintX = 28 + ((f / 48) * 18);
    for (let y = 16; y <= 31; y++) {
      const gx = Math.round(glintX - (y - 22) * 0.45);
      if (buf[y * W + gx] === C.gLt || buf[y * W + gx] === C.gHi) {
        buf[y * W + gx] = C.gSp;
      }
    }

    // Delicate golden luck sparkles twinkling around raised paw and ears
    const spA = f % 24;
    if (spA < 8) {
      drawSpark(12, 16, spA === 4 ? 2 : (spA > 1 && spA < 7 ? 1 : 0));
    }
    const spB = (f + 12) % 24;
    if (spB < 8) {
      drawSpark(53, 21, spB === 4 ? 2 : (spB > 1 && spB < 7 ? 1 : 0));
    }
    const spC = (f + 6) % 24;
    if (spC < 6) {
      drawSpark(52, 43, spC === 3 ? 1 : 0);
    }

    // Ground shadow
    for (let x = 20; x <= 50; x++) {
      if (!buf[62 * W + x]) buf[62 * W + x] = C.fSh;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_maneki_cat_gold_16bit;
},
function(){
const archery_quiver_arrows_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Rich tooled brown leather quiver
    lHi: col("#e3a268"),
    lLt: col("#b8713b"),
    lMd: col("#854724"),
    lSh: col("#572c18"),
    lDp: col("#361a12"),
    // Decorative brass trims & buckles
    bHi: col("#fff2a1"),
    bLt: col("#f0be4d"),
    bMd: col("#bd8024"),
    bSh: col("#734517"),
    // Wooden arrow shafts
    shHi: col("#fae6b4"),
    shMd: col("#c99652"),
    shSh: col("#7a5026"),
    // Vivid red & crisp white fletching feathers
    fRedHi: col("#ffa8a8"),
    fRedMd: col("#e8384a"),
    fRedSh: col("#941c32"),
    fWhtHi: col("#ffffff"),
    fWhtMd: col("#dce6f2"),
    fWhtSh: col("#94a3bd"),
    // Steel arrowhead broadhead
    mHi: col("#ffffff"),
    mLt: col("#d4e4f5"),
    mMd: col("#8ca3bd"),
    mSh: col("#4d5d78"),
    gSh: col("#382b33")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  function drawLineThick(L, x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
          if (ox * ox + oy * oy <= r * r) {
            lput(L, Math.round(cx + ox), Math.round(cy + oy), fn(ox, oy, u));
          }
        }
      }
    }
  }

  // Draw one feathered arrow sticking out from quiver mouth (swaying slightly at tip!)
  function drawArrow(L, x0, y0, ang, len, swayOff, style) {
    const a = ang + swayOff * 0.04;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;
    // Wooden shaft
    for (let u = 0; u <= len; u += 0.5) {
      const sx = x0 + ca * u;
      const sy = y0 + sa * u;
      for (let v = -1.0; v <= 1.0; v += 0.5) {
        lput(L, Math.round(sx + nx * v), Math.round(sy + ny * v),
          v < -0.2 ? C.shHi : (v > 0.4 ? C.shSh : C.shMd));
      }
    }
    // Red & white barred fletching vanes on both sides of upper shaft
    for (let u = len - 12.5; u <= len - 1.5; u += 0.5) {
      const t = (u - (len - 12.5)) / 11.0;
      const vaneW = 3.2 * Math.sin(t * Math.PI * 0.85) + 0.5;
      const isWhite = style === "rw" ? (t > 0.35 && t < 0.72) : (style === "wr" ? !(t > 0.3 && t < 0.68) : (Math.floor(t * 4) % 2 === 1));
      for (let side = -1; side <= 1; side += 2) {
        for (let v = 1.0; v <= vaneW; v += 0.5) {
          const px = Math.round(x0 + ca * u + nx * (side * v));
          const py = Math.round(y0 + sa * u + ny * (side * v));
          let c;
          if (isWhite) c = side < 0 ? C.fWhtHi : (v > vaneW - 1 ? C.fWhtSh : C.fWhtMd);
          else c = side < 0 ? C.fRedHi : (v > vaneW - 1 ? C.fRedSh : C.fRedMd);
          lput(L, px, py, c);
        }
      }
    }
    // Tiny horn nock notch at tip
    lput(L, Math.round(x0 + ca * (len + 0.8)), Math.round(y0 + sa * (len + 0.8)), C.fWhtHi);
  }

  // Diagonal brown leather quiver body precomputed cleanly
  const qBase = new Uint32Array(W * H);

  // Diagonal axis from top-right mouth (40, 29) down to bottom-left base (23, 55)
  const qTopX = 39.5, qTopY = 27.5;
  const qBotX = 23.0, qBotY = 55.5;

  // Curved leather shoulder strap sweeping gracefully behind/around quiver
  for (let s = 0; s <= 40; s++) {
    const u = s / 40;
    const bx = 26 + u * 18 + Math.sin(u * Math.PI) * 14.5;
    const by = 50 - u * 21 + Math.sin(u * Math.PI) * 10.0;
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 3.6) {
          lput(qBase, Math.round(bx + ox), Math.round(by + oy),
            ox < 0 && oy < 0 ? C.lLt : (oy > 1 ? C.lDp : C.lSh));
        }
      }
    }
  }

  // Quiver cylinder body drawn along diagonal vector
  const qLen = Math.hypot(qBotX - qTopX, qBotY - qTopY);
  const dxA = (qBotX - qTopX) / qLen, dyA = (qBotY - qTopY) / qLen;
  const pxA = -dyA, pyA = dxA; // perpendicular pointing roughly right-down

  // Dark mouth interior recess (drawn before front arrows)
  const mouthBack = new Uint32Array(W * H);
  for (let v = -11; v <= 11; v += 0.5) {
    for (let u = -4; u <= 4; u += 0.5) {
      if ((v / 10.5) ** 2 + (u / 3.8) ** 2 <= 1.0) {
        lput(mouthBack, Math.round(qTopX + pxA * v + dxA * u),
          Math.round(qTopY + pyA * v + dyA * u), u < 0 ? C.lSh : C.lDp);
      }
    }
  }

  // Front tapered decorated leather barrel
  for (let u = 0; u <= qLen; u += 0.4) {
    const t = u / qLen;
    const hw = 10.8 - t * 3.0; // slightly wider mouth tapering gracefully to rounded boot
    for (let v = -hw; v <= hw; v += 0.4) {
      const nv = v / hw;
      const gx = Math.round(qTopX + dxA * u + pxA * v);
      const gy = Math.round(qTopY + dyA * u + pyA * v);
      let c;
      if (t < 0.14 || (t > 0.48 && t < 0.56) || t > 0.87) {
        // Reinforced leather collar + brass-studded bands!
        if (nv < -0.35) c = C.bHi;
        else if (nv < 0.15) c = C.bLt;
        else if (nv < 0.6) c = C.bMd;
        else c = C.bSh;
        if (t > 0.87) {
          c = nv < -0.2 ? C.lMd : (nv < 0.45 ? C.lSh : C.lDp);
        }
      } else {
        // Tooled leather shading + subtle diamond stitched embossing
        const diamond = ((Math.floor(u * 0.5 + v * 0.5) + Math.floor(u * 0.5 - v * 0.5)) % 4 === 0) && Math.abs(nv) < 0.7;
        if (nv < -0.48) c = C.lHi;
        else if (nv < -0.05) c = diamond ? C.lHi : C.lLt;
        else if (nv < 0.45) c = diamond ? C.lLt : C.lMd;
        else if (nv < 0.78) c = C.lSh;
        else c = C.lDp;
      }
      // Subtle top mouth curve lip edge
      if (u < 1.8 && nv > -0.85 && nv < 0.85) c = nv < 0 ? C.lHi : C.lMd;
      lput(qBase, gx, gy, c);
    }
  }
  // Tiny brass studs along upper collar band & lower strap buckle
  [-0.55, 0, 0.55].forEach((nv) => {
    const sx = Math.round(qTopX + dxA * 2.5 + pxA * (nv * 10.5));
    const sy = Math.round(qTopY + dyA * 2.5 + pyA * (nv * 10.5));
    lput(qBase, sx, sy, C.bHi);
    const sx2 = Math.round(qTopX + dxA * (qLen * 0.52) + pxA * (nv * 9.0));
    const sy2 = Math.round(qTopY + dyA * (qLen * 0.52) + pyA * (nv * 9.0));
    lput(qBase, sx2, sy2, C.bHi);
  });

  // Side display leather loop holding one extra visible arrow with a crisp diamond steel broadhead!
  const ahX = 16.5, ahY = 40.5;
  drawLineThick(qBase, 27.5, 21.5, ahX, ahY, 0.9, (ox) => ox < 0 ? C.shHi : C.shMd);
  // Crisp sharp triangular steel arrowhead pointing cleanly down-left
  for (let u = 0; u <= 9.0; u += 0.4) {
    const hw = u < 3.0 ? 1.5 + u * 1.0 : Math.max(0.2, 4.5 * (1 - (u - 3.0) / 6.0));
    for (let v = -hw; v <= hw; v += 0.4) {
      const px = Math.round(ahX - 0.50 * u + 0.86 * v);
      const py = Math.round(ahY + 0.86 * u + 0.50 * v);
      let c;
      if (v < -0.5) c = C.mHi;
      else if (v < 0.8) c = C.mLt;
      else c = C.mSh;
      if (Math.abs(v) > hw - 0.7 && u > 1.5) c = C.K; // crisp razor edge outline
      lput(qBase, px, py, c);
    }
  }
  // Leather clasp securing arrow shaft to quiver rim
  lput(qBase, 22, 32, C.bHi); lput(qBase, 23, 33, C.bMd); lput(qBase, 21, 33, C.lLt);

  const parts = new Uint32Array(W * H);

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const breeze = Math.sin(t * 2);

    buf.fill(0);
    parts.fill(0);

    // 1. Copy dark back rim of quiver mouth
    for (let i = 0; i < W * H; i++) {
      if (mouthBack[i]) parts[i] = mouthBack[i];
    }

    // 2. Four lively fletched arrows fanning gracefully out of the leather mouth (full 48-frame cycle!)
    drawArrow(parts, 36.5, 29.0, -1.28, 22.5, Math.sin(t) * 1.1, "rw");
    drawArrow(parts, 40.5, 28.5, -1.04, 24.5, Math.sin(t * 2 + 0.7), "wr");
    drawArrow(parts, 43.0, 30.0, -0.82, 23.0, Math.sin(t + 1.4), "rw");
    drawArrow(parts, 45.5, 32.0, -0.58, 20.5, Math.sin(t * 2 + 2.1), "stripe");

    // 3. Copy front tooled leather barrel & diagonal side arrow with gleaming steel broadhead
    for (let i = 0; i < W * H; i++) {
      if (qBase[i]) parts[i] = qBase[i];
    }

    // Apply bold crisp dark outline
    applyOutline(parts, buf, C.K);

    // Crisp metallic glint sparkling on the steel broadhead arrowhead!
    const gl = f % 24;
    if (gl < 8) {
      const gx = 13, gy = 46;
      buf[gy * W + gx] = C.mHi;
      if (gl >= 2 && gl <= 6) {
        buf[gy * W + gx - 1] = C.mLt; buf[gy * W + gx + 1] = C.mLt;
        buf[(gy - 1) * W + gx] = C.mLt; buf[(gy + 1) * W + gx] = C.mLt;
      }
      if (gl === 4) {
        buf[gy * W + gx - 2] = C.mHi; buf[gy * W + gx + 2] = C.mHi;
        buf[(gy - 2) * W + gx] = C.mHi; buf[(gy + 2) * W + gx] = C.mHi;
      }
    }

    // Secondary soft glint on brass quiver band
    const gl2 = (f + 12) % 24;
    if (gl2 < 6) {
      const bx = 34, by = 32;
      buf[by * W + bx] = C.bHi;
      if (gl2 > 1 && gl2 < 5) {
        buf[by * W + bx - 1] = C.bLt; buf[by * W + bx + 1] = C.bLt;
        buf[(by - 1) * W + bx] = C.bLt; buf[(by + 1) * W + bx] = C.bLt;
      }
    }

    // Ground shadow beneath bottom tip
    for (let x = 16; x <= 32; x++) {
      if (!buf[60 * W + x]) buf[60 * W + x] = C.gSh;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archery_quiver_arrows_16bit;
},
function(){
const wooden_pan_flute_pipe_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Sunlit warm bamboo pipe tones
    bHi: col("#fff6ba"),
    bLt: col("#edd176"),
    bMd: col("#c79a40"),
    bSh: col("#8f6123"),
    bDp: col("#573515"),
    hole: col("#361f12"),
    // Crimson red binding cord & tassels
    rHi: col("#ffa8a8"),
    rLt: col("#f04654"),
    rMd: col("#bd1e36"),
    rSh: col("#75152a"),
    // Pale aqua wind musical notes & breeze wisps
    nHi: col("#ffffff"),
    nLt: col("#b8f5ff"),
    nMd: col("#59d4ed"),
    gSh: col("#3d3538")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  // Seven graduated bamboo tubes left (tallest) -> right (shortest)
  const fluteBase = new Uint32Array(W * H);
  const startX = 15, topY = 23, pipeW = 5.4;
  const lengths = [37, 33, 29, 25, 22, 19, 16];

  for (let p = 0; p < 7; p++) {
    const px = Math.round(startX + p * 5.6);
    const len = lengths[p];
    const botY = topY + len;
    const nodeY = topY + Math.round(len * 0.55);

    // Cylindrical bamboo tube body
    for (let y = topY; y <= botY; y++) {
      const isNode = (y === nodeY || y === nodeY + 1);
      for (let ox = 0; ox < 5; ox++) {
        let c;
        if (isNode) {
          c = ox === 0 ? C.bLt : (ox < 3 ? C.bMd : C.bDp);
        } else if (y === botY) {
          c = ox < 2 ? C.bMd : C.bDp;
        } else {
          if (ox === 0) c = C.bHi;
          else if (ox === 1) c = C.bLt;
          else if (ox === 2) c = C.bMd;
          else if (ox === 3) c = C.bSh;
          else c = C.bDp;
        }
        lput(fluteBase, px + ox, y, c);
      }
    }
    // Rounded open oval bamboo mouth rim at top!
    lput(fluteBase, px, topY - 1, C.bHi);
    lput(fluteBase, px + 1, topY - 1, C.bHi);
    lput(fluteBase, px + 2, topY - 1, C.bLt);
    lput(fluteBase, px + 3, topY - 1, C.bMd);
    lput(fluteBase, px + 4, topY - 1, C.bSh);
    // Dark circular air bore opening
    lput(fluteBase, px + 1, topY, C.hole);
    lput(fluteBase, px + 2, topY, C.hole);
    lput(fluteBase, px + 3, topY, C.hole);
    lput(fluteBase, px + 2, topY + 1, C.hole);
  }

  // Two woven crimson binding cords holding all 7 graduated bamboo pipes!
  // Upper cord band horizontal across all 7 pipes
  for (let x = 13; x <= 54; x++) {
    const seg = (x - 13) % 6;
    lput(fluteBase, x, 28, seg < 2 ? C.rHi : C.rLt);
    lput(fluteBase, x, 29, seg > 3 ? C.rMd : C.rLt);
    lput(fluteBase, x, 30, seg > 2 ? C.rSh : C.rMd);
  }
  // Diagonal lower crimson binding cord wrapping neatly down the stepped curve!
  for (let p = 0; p < 7; p++) {
    const px = Math.round(startX + p * 5.6);
    const bandY = 36 - p * 1.1; // subtle gentle diagonal following tube lengths
    for (let ox = -1; ox <= 5; ox++) {
      const yy = Math.round(bandY);
      lput(fluteBase, px + ox, yy, ox < 1 ? C.rHi : C.rLt);
      lput(fluteBase, px + ox, yy + 1, ox > 3 ? C.rSh : C.rMd);
      lput(fluteBase, px + ox, yy + 2, C.rSh);
    }
    // Cute woven X cross-stitch on upper & lower cords
    lput(fluteBase, px + 2, 29, C.rHi);
  }
  // Red tie knot loops on the left anchor edge
  lput(fluteBase, 12, 29, C.rHi);
  lput(fluteBase, 12, 30, C.rMd);
  lput(fluteBase, 13, 36, C.rHi);
  lput(fluteBase, 13, 37, C.rMd);

  const parts = new Uint32Array(W * H);

  function drawNote(cxN, cyN, dbl, cCore, cRim) {
    cxN = Math.round(cxN); cyN = Math.round(cyN);
    if (cxN < 5 || cxN > W - 6 || cyN < 5 || cyN > 24) return;
    const pts = dbl
      ? [[0, 0], [1, 0], [0, 1], [1, 1], [1, -1], [1, -2], [1, -3], [1, -4], [1, -5],
         [2, -5], [3, -5], [4, -5], [2, -4], [3, -4], [4, -4], [4, -3], [4, -2], [4, -1], [3, -1], [4, 0], [3, 0]]
      : [[0, 0], [1, 0], [0, 1], [1, 1], [1, -1], [1, -2], [1, -3], [1, -4], [2, -3], [3, -2]];
    for (let k = 0; k < pts.length; k++) {
      const px = cxN + pts[k][0], py = cyN + pts[k][1];
      if (!buf[py * W + px]) buf[py * W + px] = (k < 2 || k === 7 || k === 8) ? cCore : cRim;
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 1.4;

    buf.fill(0);
    parts.set(fluteBase);

    // Cute dangling red tassel cords on the right side swaying gently in wind!
    const tEndX = 55.5 + sway;
    for (let s = 0; s <= 11; s++) {
      const u = s / 11;
      const sx = 54 + (tEndX - 54) * u;
      const sy = 29 + s;
      lput(parts, Math.round(sx), Math.round(sy), s % 2 === 0 ? C.rLt : C.rMd);
      if (s >= 8) {
        lput(parts, Math.round(sx - 1), Math.round(sy), C.rHi);
        lput(parts, Math.round(sx + 1), Math.round(sy), C.rSh);
      }
    }

    // Apply bold crisp dark outline
    applyOutline(parts, buf, C.K);

    // Highlight active pipe mouth pulsing softly with aqua breath glow
    const activePipe = Math.floor((f / 48) * 7) % 7;
    const apx = Math.round(startX + activePipe * 5.6);
    buf[22 * W + apx + 1] = C.nHi;
    buf[22 * W + apx + 2] = C.nLt;
    buf[22 * W + apx + 3] = C.nHi;

    // Pale aqua wind musical notes floating up from the bamboo pipe mouths!
    const notes = [
      { p: 0, off: 0.0, dbl: true },
      { p: 3, off: 0.33, dbl: false },
      { p: 5, off: 0.66, dbl: true }
    ];
    notes.forEach((n, ni) => {
      const ph = (f / 48 + n.off) % 1;
      const ny = 20 - ph * 13;
      const nx = startX + n.p * 5.6 + 1 + Math.sin(ph * Math.PI * 2 + ni) * 3.0;
      if (ny >= 6 && ny <= 20) {
        drawNote(nx, ny, n.dbl, C.nHi, ph < 0.5 ? C.nLt : C.nMd);
      }
    });

    // Tiny airy aqua sparkle motes drifting upward alongside notes
    for (let m = 0; m < 3; m++) {
      const ph = (f / 48 + m * 0.33 + 0.15) % 1;
      const my = 20 - ph * 12;
      const mx = 20 + m * 12 + Math.cos(ph * Math.PI * 2 + m) * 2.5;
      if (my >= 6 && my <= 21) {
        const ix = Math.round(mx), iy = Math.round(my);
        if (!buf[iy * W + ix]) buf[iy * W + ix] = C.nHi;
      }
    }

    // Subtle ground shadow directly under longest bamboo tubes
    for (let x = 15; x <= 26; x++) {
      if (!buf[61 * W + x]) buf[61 * W + x] = C.gSh;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pan_flute_pipe_16bit;
},
function(){
const spun_raw_silk_skein_16bit = (() => {
  const W = 68, H = 68;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);

  function col(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Pure pearlescent white silk palette with cool silver-blue luster shadows
    sSp: col("#ffffff"),
    sHi: col("#f5f9ff"),
    sLt: col("#e2eaf7"),
    sMd: col("#c2d0e8"),
    sSh: col("#8f9fbf"),
    sDp: col("#5c688c"),
    // Smooth silver-white animated satin sheen wave
    wave1: col("#ffffff"),
    wave2: col("#dcf4ff"),
    // Delicate crimson & gold artisan tie band cinching the waist
    tHi: col("#ffabab"),
    tLt: col("#e84654"),
    tMd: col("#a81e36"),
    tSh: col("#691629"),
    gold: col("#ffe07d"),
    gSh: col("#3c384a")
  };

  function lput(L, x, y, c) {
    x |= 0; y |= 0;
    if (x < 3 || x >= W - 3 || y < 3 || y >= H - 3) return;
    L[y * W + x] = c;
  }

  function applyOutline(src, dst, outCol) {
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x;
        if (src[i]) {
          dst[i] = src[i];
        } else if (src[i - 1] || src[i + 1] || src[i - W] || src[i + W]) {
          dst[i] = outCol;
        }
      }
    }
  }

  // Precompute a sleek, softly-twisted diagonal hank of pure white raw silk (生糸の綛)
  const silkBase = new Uint32Array(W * H);
  const fiberCoord = new Int16Array(W * H);
  fiberCoord.fill(-999);

  const cx = 34, cy = 34;
  const ang = -Math.PI / 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);

  // Soft plump almond-shaped silk loop folds at both ends (no clunky donut holes!)
  function drawSilkFoldCap(lx, ly, dirSign) {
    for (let v = -10; v <= 10; v += 0.4) {
      for (let u = -9; u <= 9; u += 0.4) {
        const su = u * dirSign;
        // Teardrop rounded silhouette wider near waist, smoothly rounded at outer fold
        const rx = 8.4;
        const ry = 8.2 * (1 - 0.14 * Math.max(0, su / rx));
        const d2 = (u / rx) ** 2 + (v / ry) ** 2;
        if (d2 > 1.0) continue;
        const px = Math.round(lx + u * ca - v * sa);
        const py = Math.round(ly + u * sa + v * ca);
        if (px < 4 || px >= W - 4 || py < 4 || py >= H - 4) continue;

        // Narrow curved almond crease line inside the folded silk loop
        const crease = Math.abs(v) < 1.25 && su > -2.5 && su < 4.0;
        const striation = Math.floor((v + 12) * 0.9) & 1;
        const lit = (-v * 0.08 - su * 0.05) + 0.25;
        let c;
        if (crease) {
          c = Math.abs(v) < 0.55 ? C.sDp : C.sSh;
        } else if (d2 > 0.72 && (v > 2 || su > 2)) {
          c = C.sSh;
        } else if (lit > 0.45) {
          c = striation ? C.sSp : C.sHi;
        } else if (lit > 0.15) {
          c = striation ? C.sHi : C.sLt;
        } else {
          c = striation ? C.sLt : C.sMd;
        }
        lput(silkBase, px, py, c);
        fiberCoord[py * W + px] = Math.round((dirSign < 0 ? 10 : 50) + u * dirSign * 0.8);
      }
    }
  }

  function drawStrand(sStart, sEnd, phaseOff, radiusScale, backPass) {
    const steps = 200;
    for (let k = 0; k <= steps; k++) {
      const u = sStart + (sEnd - sStart) * (k / steps);
      const twistPhase = u * Math.PI * 2.25 + phaseOff;
      const pinch = 0.55 + 0.45 * Math.abs(u - 0.5) * 2.0; // slender waist, plump shoulders!
      const side = Math.sin(twistPhase) * (6.8 * pinch);
      const depth = Math.cos(twistPhase);
      if (backPass && depth > 0.05) continue;
      if (!backPass && depth <= 0.05) continue;

      const along = (u - 0.5) * 44.0;
      const sx = cx + along * ca - side * sa;
      const sy = cy + along * sa + side * ca;
      const rad = radiusScale * (4.1 + pinch * 1.4);

      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          if (ox * ox + oy * oy > rad * rad) continue;
          const px = Math.round(sx + ox);
          const py = Math.round(sy + oy);
          if (px < 4 || px >= W - 4 || py < 4 || py >= H - 4) continue;

          const across = Math.abs((-ox * sa + oy * ca) * 1.4);
          const striation = Math.floor(across) % 2 === 0;
          const lit = (-ox * 0.55 - oy * 0.65) / rad + depth * 0.25;

          let c;
          if (depth < -0.3) {
            c = striation ? C.sMd : C.sSh;
            if (lit < -0.22) c = C.sDp;
          } else if (lit > 0.52) {
            c = C.sSp;
          } else if (lit > 0.20) {
            c = striation ? C.sSp : C.sHi;
          } else if (lit > -0.15) {
            c = striation ? C.sHi : C.sLt;
          } else if (lit > -0.48) {
            c = striation ? C.sLt : C.sMd;
          } else {
            c = striation ? C.sMd : C.sSh;
          }

          // Crisp shadow groove along edge where front twist overlaps back twist
          if (oy > rad - 1.0 && !backPass && depth < 0.45) c = C.sSh;

          const idx = py * W + px;
          silkBase[idx] = c;
          fiberCoord[idx] = Math.round((u * 60) + (side * 0.4));
        }
      }
    }
  }

  // Smooth rounded silk fold loops at bottom-left and top-right
  drawSilkFoldCap(18.0, 50.0, -1);
  drawSilkFoldCap(50.0, 18.0, 1);

  // Back interwoven twisted ribbons
  drawStrand(0.05, 0.95, 0.0, 1.0, true);
  drawStrand(0.05, 0.95, Math.PI, 0.96, true);

  // Front glossy interwoven twisted ribbons
  drawStrand(0.05, 0.95, 0.0, 1.0, false);
  drawStrand(0.05, 0.95, Math.PI, 0.96, false);

  // Delicate crimson-and-gold artisan tie ribbon cinched neatly at narrow waist + tiny hanging tails!
  for (let v = -8; v <= 8; v += 0.4) {
    for (let u = -1.9; u <= 1.9; u += 0.4) {
      const px = Math.round(cx + u * ca - v * sa);
      const py = Math.round(cy + u * sa + v * ca);
      let c;
      if (Math.abs(u) < 0.65 && v > -3.5 && v < 3.5) c = C.gold;
      else if (v < -3) c = C.tHi;
      else if (v < 2) c = C.tLt;
      else if (v < 5.5) c = C.tMd;
      else c = C.tSh;
      lput(silkBase, px, py, c);
      if (px >= 4 && px < W - 4 && py >= 4 && py < H - 4) fiberCoord[py * W + px] = -999;
    }
  }
  // Tiny dainty ribbon bow knot ends hanging down-right from waist
  [[38, 39], [39, 40], [40, 41], [37, 40], [38, 41]].forEach(([tx, ty], i) => {
    lput(silkBase, tx, ty, i < 2 ? C.tLt : C.tMd);
    fiberCoord[ty * W + tx] = -999;
  });

  const staticOut = new Uint32Array(W * H);
  applyOutline(silkBase, staticOut, C.K);

  // Soft ground shadow beneath lower-left loop
  for (let x = 14; x <= 32; x++) {
    if (!staticOut[59 * W + x]) staticOut[59 * W + x] = C.gSh;
  }

  const sparks = [
    { x: 20, y: 40, off: 0 },
    { x: 43, y: 19, off: 16 },
    { x: 29, y: 27, off: 32 }
  ];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    buf.set(staticOut);

    // Smooth silver-white anisotropic sheen wave gliding along twisted fibers!
    const wavePos = -8 + (f / 48) * 78;
    for (let y = 5; y < H - 5; y++) {
      for (let x = 5; x < W - 5; x++) {
        const i = y * W + x;
        const fc = fiberCoord[i];
        if (fc === -999) continue;
        const d = fc - wavePos;
        if (Math.abs(d) < 3.4) {
          buf[i] = C.wave1;
        } else if (Math.abs(d) < 6.4 && ((x + y) & 1) === 0) {
          if (buf[i] !== C.sSp && buf[i] !== C.sDp) buf[i] = C.wave2;
        }
      }
    }

    // Delicate pearlescent sparkle glints
    sparks.forEach((sp) => {
      const age = (f + sp.off) % 24;
      if (age < 7) {
        const sz = age === 3 ? 2 : (age >= 1 && age <= 5 ? 1 : 0);
        const sx = sp.x, sy = sp.y;
        buf[sy * W + sx] = C.wave1;
        if (sz >= 1) {
          buf[sy * W + sx - 1] = C.wave2; buf[sy * W + sx + 1] = C.wave2;
          buf[(sy - 1) * W + sx] = C.wave2; buf[(sy + 1) * W + sx] = C.wave2;
        }
        if (sz >= 2) {
          buf[sy * W + sx - 2] = C.wave1; buf[sy * W + sx + 2] = C.wave1;
          buf[(sy - 2) * W + sx] = C.wave1; buf[(sy + 2) * W + sx] = C.wave1;
        }
      }
    });

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spun_raw_silk_skein_16bit;
},
function(){
const woven_bamboo_colander_16bit = (() => {
  // 竹ざる　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = rgb("#2b1914"), W = rgb("#fff8dc");
  const P = {
    b0: rgb("#5c3416"), b1: rgb("#824e21"), b2: rgb("#a96d2c"),
    b3: rgb("#cb9242"), b4: rgb("#e6b963"), b5: rgb("#f7d98e"),
    r0: rgb("#6a3b18"), r1: rgb("#9c5d26"), r2: rgb("#c98a3b"),
    r3: rgb("#ecc26e"), k0: rgb("#422410"), k1: rgb("#6d3e18"),
    k2: rgb("#9d6328")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rim(c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!T[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) add.push(i);
      }
    }
    for (const i of add) T[i] = c;
  }
  function weaveTone(u, v, x, y, inner) {
    const ax = x + y, ay = x - y;
    const band = Math.floor(ax / 4);
    const phase = ((ay + (band & 1) * 2) % 6 + 6) % 6;
    const strip = (ax % 4 + 4) % 4;
    const dirA = ((Math.floor(ax / 4) + Math.floor(ay / 4)) & 1) === 0;
    const local = dirA ? strip : (phase % 4);
    const edge = local === 0 || (dirA && phase === 0);
    let shade = inner ? (0.48 - 0.25 * u - 0.28 * v + (u * u + v * v) * 0.22) : (0.58 - 0.35 * u - 0.15 * v);
    if (dirA) shade += 0.1; else shade -= 0.06;
    if (edge) shade -= 0.28;
    else if (local === 1) shade += 0.14;
    if (inner && v < -0.52) shade -= 0.18;
    if (inner && u > 0.4 && v < 0.2) shade -= 0.14;
    if (shade < 0.18) return P.b0;
    if (shade < 0.34) return P.b1;
    if (shade < 0.5) return P.b2;
    if (shade < 0.68) return P.b3;
    if (shade < 0.84) return P.b4;
    return P.b5;
  }
  function drawScene(f) {
    const sway = Math.sin(f * Math.PI / 24);
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 1.4);
    const cx = 34 + Math.round(sway * 1.5);
    const cy = 32 + bob;
    const tilt = sway * 0.04;
    // Outer bowl bottom curve (visible front belly)
    for (let y = 30; y <= 55; y++) {
      for (let x = 7; x <= 60; x++) {
        const u = (x - cx) / 26;
        const t = (y - (cy + 2)) / 21;
        if (t < 0) continue;
        const maxU = Math.sqrt(Math.max(0, 1 - t * t));
        if (Math.abs(u) <= maxU) {
          const curveY = cy + 2 + Math.sqrt(Math.max(0, 1 - u * u)) * 18.5;
          if (y <= curveY + 1) {
            let c = weaveTone(u, t, x, y, false);
            if (y > curveY - 2) c = P.b0;
            else if (y > curveY - 4 && c === P.b4) c = P.b2;
            px(x, y, c);
          }
        }
      }
    }
    // Inner concave woven bamboo surface
    const ry = 17.5 + tilt * 8;
    ell(cx, cy - 2, 24.5, ry, (x, y, u, v) => weaveTone(u, v, x, y, true));
    // Recessed inner shadow band under back rim
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy - 1); y++) {
      for (let x = Math.floor(cx - 25); x <= Math.ceil(cx + 25); x++) {
        const u = (x - cx) / 24.5, v = (y - (cy - 2)) / ry;
        const d = u * u + v * v;
        if (d <= 1 && d > 0.72 && v < 0.05) {
          const i = y * S + x;
          if (T[i] === P.b4 || T[i] === P.b5) T[i] = P.b2;
          else if (T[i] === P.b3) T[i] = P.b1;
          else T[i] = P.b0;
        }
      }
    }
    // Wrapped outer bamboo rim ring
    for (let a = 0; a < 180; a++) {
      const th = a * Math.PI * 2 / 180;
      const rx = 25.5, ryRim = ry + 1;
      const px0 = cx + Math.cos(th) * rx;
      const py0 = cy - 2 + Math.sin(th) * ryRim + Math.sin(th) * 0.4;
      const topHalf = Math.sin(th) < 0;
      const col = topHalf
        ? (Math.cos(th) < 0.1 ? P.r3 : P.r2)
        : (Math.cos(th) < -0.2 ? P.r2 : Math.cos(th) < 0.45 ? P.r1 : P.r0);
      for (let dy = -1; dy <= 2; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 2.4) {
            let c = col;
            if (dy === -1 && !topHalf) c = P.r3;
            if (dy === 2) c = P.r0;
            px(px0 + dx, py0 + dy, c);
          }
        }
      }
    }
    // Binding cane wraps evenly around rim
    for (let k = 0; k < 10; k++) {
      const th = k * Math.PI * 2 / 10 + 0.15 + sway * 0.05;
      const bx = cx + Math.cos(th) * 25.5;
      const by = cy - 2 + Math.sin(th) * (ry + 1);
      px(bx, by - 1, P.k2);
      px(bx, by, P.k1);
      px(bx, by + 1, P.k0);
      px(bx + (Math.sin(th) > 0 ? 0 : 1), by, P.k0);
    }
    // Traveling warm glossy sheen across the woven bamboo surface
    const shPos = (f % 48) * 1.65 - 32;
    for (let y = Math.floor(cy - ry + 2); y <= Math.ceil(cy + ry - 3); y++) {
      for (let x = Math.floor(cx - 21); x <= Math.ceil(cx + 21); x++) {
        const u = (x - cx) / 22.5, v = (y - (cy - 2)) / (ry - 1.5);
        if (u * u + v * v > 0.92) continue;
        const d = (x - cx) + (y - cy) * 0.8 - shPos;
        if (d > -2 && d < 2) {
          const i = y * S + x;
          if (T[i] === P.b4 || T[i] === P.b5) T[i] = W;
          else if (T[i] === P.b3) T[i] = P.b5;
          else if (T[i] === P.b2) T[i] = P.b4;
        }
      }
    }
    rim(K);
    // Tiny floating glint near top-left rim
    const gp = (f + 8) % 48;
    if (gp < 10) {
      const r = [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][gp];
      if (r > 0) {
        const gx = cx - 14, gy = cy - 11;
        px(gx, gy, W);
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? P.b5 : W;
          px(gx - k, gy, cc); px(gx + k, gy, cc);
          px(gx, gy - k, cc); px(gx, gy + k, cc);
        }
      }
    }
  }
  return function(frame = 0) {
    out.fill(0); T = out;
    drawScene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return woven_bamboo_colander_16bit;
},
function(){
const arcane_rune_ring_glow_16bit = (() => {
  // 蒼い魔法陣リング　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = rgb("#131c3d"), D = rgb("#1e3d82"), B = rgb("#2e72d6");
  const C = rgb("#55b8ff"), L = rgb("#9ce8ff"), W = rgb("#f0fcff");
  const T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) T[y * S + x] = c;
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function ring(cx, cy, r, c, w = 1, a0 = 0, a1 = Math.PI * 2, sy = 1) {
    const n = Math.max(16, Math.ceil(r * Math.abs(a1 - a0) * 1.8));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * sy;
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x - 1, y, c); px(x, y + 1, c); px(x, y - 1, c); }
    }
  }
  function diamond(cx, cy, r, col, edge) {
    const R = Math.ceil(r);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= r) px(cx + dx, cy + dy, d > r - 1 ? edge : d < r * 0.45 ? W : col);
      }
    }
  }
  function rim() {
    const add = [];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!T[i] && (T[i - 1] || T[i + 1] || T[i - S] || T[i + S])) add.push(i);
      }
    }
    for (const i of add) T[i] = K;
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    px(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : L;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  const motes = [
    [16, 0, 1], [23, 12, 0], [34, 24, 1], [46, 6, 0], [52, 18, 1],
    [28, 34, 0], [41, 40, 1], [19, 28, 0], [48, 31, 0]
  ];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(0);
    const a = f * Math.PI * 2 / N;
    const hover = Math.sin(a) * 1.8;
    const cx = 34, cy = 36 + hover;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);

    // Outer thick ring backdrop band
    ring(cx, cy, 24, D, 2);
    ring(cx, cy, 24, B, 1);
    ring(cx, cy, 25, C, 1);
    ring(cx, cy, 18.5, D, 2);
    ring(cx, cy, 18.5, C, 1);
    ring(cx, cy, 10.5, B, 1);
    ring(cx, cy, 21.3, pulse > 0.5 ? L : C, 1);

    // Rotating rune ticks between outer and mid ring
    for (let i = 0; i < 12; i++) {
      const th = a + i * Math.PI / 6;
      const x0 = cx + Math.cos(th) * 19.6, y0 = cy + Math.sin(th) * 19.6;
      const x1 = cx + Math.cos(th) * 23.0, y1 = cy + Math.sin(th) * 23.0;
      seg(x0, y0, x1, y1, (i % 2 === 0) ? W : L, 1);
      // Tiny cross glyph on alternating rune slots
      if (i % 2 === 0) {
        const mx = cx + Math.cos(th + 0.13) * 21.4, my = cy + Math.sin(th + 0.13) * 21.4;
        px(mx, my, C); px(mx + 1, my, L);
      }
    }

    // Two counter-rotating inscribed triangles forming a hexagram
    const tri = (off, col) => {
      const pts = [];
      for (let i = 0; i < 3; i++) {
        const th = off + i * Math.PI * 2 / 3;
        pts.push([cx + Math.cos(th) * 17.5, cy + Math.sin(th) * 17.5]);
      }
      for (let i = 0; i < 3; i++) {
        const p = pts[i], q = pts[(i + 1) % 3];
        seg(p[0], p[1], q[0], q[1], col, 1);
      }
      for (const p of pts) diamond(p[0], p[1], 2.2, C, B);
    };
    tri(-a, B);
    tri(-a + Math.PI / 3, C);
    ring(cx, cy, 17.2, L, 1, a, a + 0.9);
    ring(cx, cy, 17.2, L, 1, a + Math.PI, a + Math.PI + 0.9);

    // Highlight flashes orbiting outer rim
    for (let k = 0; k < 4; k++) {
      const th = a * 2 + k * Math.PI / 2;
      const hx = cx + Math.cos(th) * 24, hy = cy + Math.sin(th) * 24;
      diamond(hx, hy, 2 + (pulse > 0.6 ? 0.8 : 0), L, B);
    }

    // Inner glowing arcane core crystal
    diamond(cx, cy, 5.2 + pulse * 1.1, C, D);
    diamond(cx, cy, 2.8 + pulse * 0.5, W, L);

    // Outline entire arcane assembly cleanly before motes
    rim();

    // Rising magic star motes drifting upward from ring edge
    for (const [mx, phase, big] of motes) {
      const t = (f + phase) % 48;
      const u = t / 48;
      const y = 52 - u * 43;
      const x = mx + Math.sin(u * Math.PI * 4 + phase) * 2.2;
      if (y < 6 || y > 58) continue;
      if (big && u > 0.15 && u < 0.85) {
        star(Math.round(x), Math.round(y), u > 0.35 && u < 0.65 ? 2 : 1, C);
      } else {
        px(x, y, u < 0.5 ? L : W);
        px(x, y + 1, B);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return arcane_rune_ring_glow_16bit;
},
function(){
const silver_key_inventory_16bit = (() => {
  // 銀の鍵インベントリ枠　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#101326"), n0: rgb("#162044"), n1: rgb("#1f3062"), n2: rgb("#2c4684"),
    n3: rgb("#4265b0"), g0: rgb("#6a4a18"), g1: rgb("#b8892c"), g2: rgb("#f0c858"),
    g3: rgb("#fff09e"), s0: rgb("#485675"), s1: rgb("#7486a8"), s2: rgb("#a8b9d6"),
    s3: rgb("#d8e4f5"), W: rgb("#ffffff"), cy: rgb("#8fe9ff"), cyD: rgb("#3b9fd4")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x0, y0, w, h, r, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
        const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
        if (dx * dx + dy * dy <= r * r + 0.3) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function star(cx, cy, r, col) {
    if (r < 1) return;
    px(cx, cy, P.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : P.W;
      px(cx - k, cy, c); px(cx + k, cy, c); px(cx, cy - k, c); px(cx, cy + k, c);
    }
  }
  function drawKey(cx, cy, bayerFlash) {
    const keyBuf = new Uint32Array(S * S);
    const prev = T; T = keyBuf;
    const putR = (u, v, c) => {
      // Rotate -42 degrees to sit diagonally inside slot
      const ca = 0.743, sa = -0.669;
      const x = Math.round(cx + u * ca - v * sa);
      const y = Math.round(cy + u * sa + v * ca);
      px(x, y, c);
    };
    const boxR = (u0, v0, u1, v1, fn) => {
      for (let v = v0; v <= v1; v += 0.5) {
        for (let u = u0; u <= u1; u += 0.5) putR(u, v, fn(u, v));
      }
    };
    // Ornate bow ring (-18..-3, -10..10)
    for (let v = -11; v <= 11; v += 0.5) {
      for (let u = -22; u <= -4; u += 0.5) {
        const d = Math.hypot((u + 13) / 8.5, v / 9.2);
        if (d <= 1.0 && d >= 0.52) {
          const lit = -0.5 * ((u + 13) / 8.5) - 0.65 * (v / 9.2);
          putR(u, v, lit > 0.35 ? P.W : lit > 0 ? P.s3 : lit > -0.35 ? P.s2 : lit > -0.65 ? P.s1 : P.s0);
        }
      }
    }
    // Fleur-de-lis finials on bow
    for (const [bu, bv, r] of [[-21.5, 0, 2.5], [-13, -9.8, 2], [-13, 9.8, 2]]) {
      for (let dv = -r; dv <= r; dv += 0.5) for (let du = -r; du <= r; du += 0.5) {
        if (du * du + dv * dv <= r * r) putR(bu + du, bv + dv, dv < 0 ? P.s3 : P.s1);
      }
    }
    // Inner glowing cyan jewel inside bow heart
    for (let v = -3; v <= 3; v += 0.5) for (let u = -16; u <= -10; u += 0.5) {
      if (Math.abs(u + 13) + Math.abs(v) <= 3.2) {
        putR(u, v, v < -0.5 && u < -12 ? P.W : v < 1 ? P.cy : P.cyD);
      }
    }
    // Decorative collar ring
    boxR(-5, -4.5, -2.5, 4.5, (u, v) => v < -1.5 ? P.W : v < 1.5 ? P.s2 : P.s0);
    // Grooved silver shaft
    boxR(-2.5, -2.3, 19.5, 2.3, (u, v) => v < -1.0 ? P.W : v < 0.2 ? P.s3 : v < 1.3 ? P.s2 : P.s0);
    // Rounded shaft tip
    boxR(19, -2.8, 21.5, 2.8, (u, v) => v < -0.5 ? P.s3 : P.s1);
    // Intricate teeth (bitting)
    boxR(10, 2.3, 13, 9.5, (u, v) => u < 11.2 ? P.s3 : P.s1);
    boxR(13, 6.2, 15.5, 9.5, (u, v) => v < 7.5 ? P.s2 : P.s0);
    boxR(15.5, 2.3, 19, 10.5, (u, v) => u < 16.8 ? P.s3 : u < 18 ? P.s2 : P.s0);
    // Dark outline around key
    const ol = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!keyBuf[i] && (keyBuf[i - 1] || keyBuf[i + 1] || keyBuf[i - S] || keyBuf[i + S])) ol.push(i);
      }
    }
    T = prev;
    for (const i of ol) T[i] = P.K;
    for (let i = 0; i < S * S; i++) {
      if (!keyBuf[i]) continue;
      let c = keyBuf[i];
      const x = i % S, y = (i / S) | 0;
      if (bayerFlash(x, y)) c = c === P.s0 ? P.s2 : P.W;
      T[i] = c;
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(0);
    const sweep = (f * 2.5) - 22;
    const pulse = Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5;
    // Outer slot casing shadow & dark navy border
    rrect(8, 8, 52, 52, 6, P.K);
    rrect(10, 10, 48, 48, 5, (x, y) => {
      const band = Math.abs((x + y) - sweep);
      const hot = band < 5;
      if (y < 14 || x < 14) return hot ? P.g3 : P.g2;
      if (y > 53 || x > 53) return hot ? P.g2 : P.g0;
      return hot ? P.g3 : P.g1;
    });
    // Beveled inner dark-navy slot plate
    rrect(13, 13, 42, 42, 3, P.K);
    rrect(14, 14, 40, 40, 2, (x, y) => {
      const d = Math.hypot(x - 34, y - 34);
      const diag = (x + y) - sweep;
      if (diag > -3.2 && diag < 3.2) return diag > -1.2 && diag < 1.2 ? P.cy : P.n3;
      if (d < 13 + pulse * 3) return P.n2;
      if ((x === 14 || y === 14)) return P.n3;
      if (y > 46) return P.n0;
      return P.n1;
    });
    // Corner rivet gems on frame
    for (const [rx, ry] of [[11, 11], [54, 11], [11, 54], [54, 54]]) {
      rect(rx, ry, 3, 3, P.g0);
      px(rx + 1, ry + 1, pulse > 0.5 ? P.g3 : P.g2);
    }
    // Subtle corner notches inside plate
    for (const [cx, cy, dx, dy] of [[16, 16, 1, 1], [51, 16, -1, 1], [16, 51, 1, -1], [51, 51, -1, -1]]) {
      px(cx, cy, P.n3); px(cx + dx, cy, P.n2); px(cx, cy + dy, P.n2);
    }
    // Silver key slightly floating on pulse
    const bob = f < 24 ? (f < 12 ? 0 : -1) : (f < 36 ? 0 : 0);
    drawKey(34, 34 + bob, (x, y) => {
      const d = Math.abs((x + y) - sweep);
      return d < 2.2;
    });
    // Corner acquisition sparkles
    const sp1 = (f + 4) % 48;
    if (sp1 < 10) star(48, 20, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][sp1], P.cy);
    const sp2 = (f + 26) % 48;
    if (sp2 < 10) star(20, 48, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][sp2], P.g3);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_key_inventory_16bit;
},
function(){
const yellow_harbor_tugboat_16bit = (() => {
  // 黄色いタグボート　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201826"), r0: rgb("#6e1a24"), r1: rgb("#a82430"), r2: rgb("#df4040"), r3: rgb("#ff7a6a"),
    y0: rgb("#9e6212"), y1: rgb("#d99418"), y2: rgb("#ffca2c"), y3: rgb("#fff08a"),
    w0: rgb("#b8c2d4"), w1: rgb("#e6ecf5"), w2: rgb("#ffffff"),
    t0: rgb("#2c2a36"), t1: rgb("#4c485a"),
    g0: rgb("#1d5a8a"), g1: rgb("#48a4db"), g2: rgb("#a8ecff"),
    b0: rgb("#14427a"), b1: rgb("#1d6bc2"), b2: rgb("#3c9df0"), b3: rgb("#8be0ff"),
    s0: rgb("#8d99b3"), s1: rgb("#d2dbee")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
      }
    }
  }
  function rim(target, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!target[i] && (target[i - 1] || target[i + 1] || target[i - S] || target[i + S])) add.push(i);
      }
    }
    for (const i of add) target[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 1.6);
    const shift = Math.round(Math.cos(a * 2) * 0.8);
    // Smoke puffs rising behind boat
    const puffBuf = new Uint32Array(S * S);
    const prev = T; T = puffBuf;
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const sx = 24 - t * 14 + Math.sin(t * Math.PI * 3 + i) * 1.6;
      const sy = 21 - t * 12 + bob * (1 - t);
      const r = 2.2 + Math.sin(t * Math.PI) * 3.2;
      if (sy >= 6 && sx >= 8) {
        ell(sx, sy, r, r * 0.82, t > 0.65 ? P.s1 : P.w1);
        ell(sx - 0.8, sy - 0.8, r * 0.58, r * 0.5, P.w2);
      }
    }
    T = prev;
    rim(puffBuf, P.s0);

    // Boat assembly
    const bx = shift, by = bob;
    const boat = new Uint32Array(S * S);
    T = boat;
    // Mast & beacon on wheelhouse roof
    rect(35 + bx, 21 + by, 2, 7, P.t0);
    px(35 + bx, 20 + by, P.y3); px(36 + bx, 20 + by, (f % 16 < 8) ? P.r3 : P.y2);
    // Smokestack (red with white & yellow stripe)
    rect(21 + bx, 22 + by, 9, 14, P.r2);
    rect(27 + bx, 22 + by, 3, 14, P.r0);
    rect(21 + bx, 22 + by, 2, 14, P.r3);
    rect(21 + bx, 26 + by, 9, 3, P.w1);
    rect(27 + bx, 26 + by, 3, 3, P.w0);
    rect(20 + bx, 21 + by, 11, 2, P.t1);
    // Wheelhouse cabin (bright yellow)
    rect(29 + bx, 27 + by, 16, 13, P.y2);
    rect(41 + bx, 27 + by, 4, 13, P.y1);
    rect(29 + bx, 27 + by, 2, 13, P.y3);
    rect(28 + bx, 26 + by, 18, 2, P.w1);
    rect(28 + bx, 25 + by, 18, 1, P.w2);
    // Wheelhouse windows
    for (const wx of [31, 36, 41]) {
      rect(wx + bx, 30 + by, 3, 5, P.g1);
      rect(wx + bx, 30 + by, 2, 2, P.g2);
      px(wx + bx + 2, 34 + by, P.g0);
    }
    // Lower deckhouse
    rect(15 + bx, 36 + by, 32, 6, P.y1);
    rect(16 + bx, 35 + by, 30, 2, P.w2);
    rect(44 + bx, 36 + by, 3, 6, P.y0);
    // Porthole
    ell(21 + bx, 39 + by, 1.8, 1.8, P.g0);
    px(21 + bx, 38 + by, P.g2);
    // Chunky tugboat hull (red top, dark red belly, bow curve)
    poly([[8 + bx, 40 + by], [58 + bx, 38 + by], [54 + bx, 51 + by], [12 + bx, 51 + by]], P.r2);
    poly([[10 + bx, 46 + by], [56 + bx, 46 + by], [54 + bx, 51 + by], [12 + bx, 51 + by]], P.r0);
    rect(10 + bx, 40 + by, 46, 2, P.y2);
    rect(11 + bx, 44 + by, 44, 2, P.r1);
    // White bow trim & anchor highlight
    px(54 + bx, 41 + by, P.r3); px(55 + bx, 40 + by, P.r3);
    rect(50 + bx, 42 + by, 2, 2, P.w2);
    // Rubber bumper tires strapped along the hull
    for (const tx of [18, 28, 38, 48]) {
      ell(tx + bx, 45 + by, 2.5, 2.5, P.t0);
      px(tx + bx - 1, 44 + by, P.t1);
      px(tx + bx, 45 + by, P.r1);
    }
    T = prev;
    rim(boat, P.K);

    // Composite smoke behind boat
    for (let i = 0; i < S * S; i++) if (puffBuf[i]) T[i] = puffBuf[i];
    for (let i = 0; i < S * S; i++) if (boat[i]) T[i] = boat[i];

    // Sculpted blue harbor waves overlapping waterline
    const waveBuf = new Uint32Array(S * S);
    T = waveBuf;
    for (let x = 6; x <= 61; x++) {
      const w1 = Math.sin(x * 0.28 + a * 2) * 1.8;
      const w2 = Math.sin(x * 0.5 - a * 4) * 0.7;
      const topY = Math.round(50 + w1 + w2);
      const botY = Math.round(56 + Math.sin(x * 0.2 + 0.5) * 1.2);
      for (let y = topY; y <= botY; y++) {
        if (y === topY) px(x, y, (x + Math.floor(f / 2)) % 5 < 3 ? P.w2 : P.b3);
        else if (y === topY + 1) px(x, y, P.b2);
        else if (y < botY - 1) px(x, y, P.b1);
        else px(x, y, P.b0);
      }
    }
    // Splash droplets off bow
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const sx = 54 + u * 6;
      const sy = 48 - Math.sin(u * Math.PI) * 5;
      if (u < 0.85) { px(sx, sy, P.w2); px(sx + 1, sy, P.b3); }
    }
    T = prev;
    rim(waveBuf, P.K);
    for (let i = 0; i < S * S; i++) if (waveBuf[i]) T[i] = waveBuf[i];

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yellow_harbor_tugboat_16bit;
},
function(){
const stone_dovecote_tower_16bit = (() => {
  // 石造りの鳩舎塔　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#231922"), s0: rgb("#55525c"), s1: rgb("#7c7782"), s2: rgb("#a6a0a8"),
    s3: rgb("#d0c9c4"), s4: rgb("#eae2d8"), r0: rgb("#631f1b"), r1: rgb("#9c3326"),
    r2: rgb("#c84d34"), r3: rgb("#ea7b54"), w0: rgb("#422818"), w1: rgb("#6e4426"),
    w2: rgb("#9c683b"), g0: rgb("#365d2f"), g1: rgb("#5e9442"), g2: rgb("#90c858"),
    d0: rgb("#bac4d6"), d1: rgb("#eef3fb"), d2: rgb("#ffffff"), beak: rgb("#f0a430")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rim(target, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!target[i] && (target[i - 1] || target[i + 1] || target[i - S] || target[i + S])) add.push(i);
      }
    }
    for (const i of add) target[i] = c;
  }
  // Bake static tower body
  const base = new Uint32Array(S * S);
  T = base;
  // Grassy stone base mound
  ell(34, 57, 19, 4.5, P.g1);
  ell(34, 58, 17, 3.2, P.g0);
  // Cylindrical stone wall (slight taper)
  for (let y = 26; y <= 57; y++) {
    const t = (y - 26) / 31;
    const hw = 13.5 + t * 2.2;
    for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
      const u = (x - 34) / hw;
      // Brick stone courses
      const row = Math.floor((y - 26) / 4);
      const col = Math.floor((x + (row & 1) * 3) / 6);
      const mortar = ((y - 26) % 4 === 0) || (((x + (row & 1) * 3) % 6 + 6) % 6 === 0);
      const n = hash(col, row);
      let shade = 0.55 - 0.38 * u + (n - 0.5) * 0.16;
      if (y < 29) shade -= 0.25;
      if (mortar) shade -= 0.32;
      let c = shade < 0.22 ? P.s0 : shade < 0.42 ? P.s1 : shade < 0.62 ? P.s2 : shade < 0.8 ? P.s3 : P.s4;
      if (y > 53 && hash(x, y) > 0.55) c = u < 0 ? P.g1 : P.g0;
      px(x, y, c);
    }
  }
  // Stone stringcourse cornice under roof & mid-band
  for (const by of [30, 44]) {
    for (let x = 19; x <= 49; x++) {
      const u = (x - 34) / 15;
      px(x, by, u < 0 ? P.s4 : u < 0.5 ? P.s2 : P.s1);
      px(x, by + 1, u < 0.2 ? P.s1 : P.s0);
    }
  }
  // Wooden arched doorway at bottom
  for (let y = 47; y <= 57; y++) {
    for (let x = 30; x <= 38; x++) {
      if (y < 51 && Math.hypot(x - 34, y - 51) > 4.2) continue;
      const edge = (y === 47 || x === 30 || x === 38);
      px(x, y, edge ? P.w0 : ((x % 3 === 0) ? P.w0 : x < 34 ? P.w2 : P.w1));
    }
  }
  px(36, 53, P.s4);
  // Nesting holes with timber perches (rows on upper half)
  for (const [hx, hy] of [[25, 36], [42, 36], [26, 41], [41, 41], [34, 41]]) {
    rect(hx - 1, hy - 2, 3, 4, P.K);
    px(hx, hy - 2, P.s0);
    rect(hx - 2, hy + 2, 5, 1, P.w2);
    px(hx + 2, hy + 2, P.w0);
  }
  // Larger main nesting arch where white dove peeks out
  rect(31, 32, 7, 6, P.K);
  px(31, 32, P.s0); px(37, 32, P.s0);
  rect(29, 38, 11, 2, P.w2);
  rect(30, 39, 9, 1, P.w0);
  // Conical terracotta roof with overlapping scallops
  for (let y = 9; y <= 29; y++) {
    const t = (y - 9) / 20;
    const hw = 1.2 + t * 18.5;
    for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
      const u = (x - 34) / hw;
      const row = Math.floor((y - 9) / 3);
      const tile = (y - 9) % 3 === 0 || ((x + row * 2) % 4 === 0 && (y - 9) % 3 === 2);
      let s = 0.62 - 0.42 * u + (tile ? -0.18 : 0.08);
      if (y === 29) s -= 0.25;
      px(x, y, s < 0.22 ? P.r0 : s < 0.48 ? P.r1 : s < 0.72 ? P.r2 : P.r3);
    }
  }
  // Roof finial spire
  rect(33, 6, 2, 4, P.s2);
  px(33, 6, P.s4);
  px(34, 8, P.s1);
  // Little ground tuft leaves
  px(18, 56, P.g2); px(17, 57, P.g1); px(50, 56, P.g2); px(51, 57, P.g1);
  rim(base, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    T = out;
    const pop = Math.max(0, Math.sin(f * Math.PI * 2 / N));
    const flap = Math.sin(f * Math.PI * 8 / N);
    const dy = Math.round(pop * 2);
    // White dove peeking out and flapping at main perch (34, 36)
    const dove = new Uint32Array(S * S);
    T = dove;
    const dx = 34, by = 36 - dy;
    // Dove wings flapping
    const wy = Math.round(flap * 3);
    ell(dx - 5, by - 1 + wy, 3.6, 1.8, P.d2);
    ell(dx - 5, by + wy, 3, 1.2, P.d1);
    ell(dx + 5, by - 1 - wy * 0.6, 3.6, 1.8, P.d1);
    // Round white chest and head
    ell(dx, by + 1, 3.2, 2.8, P.d2);
    ell(dx + 1, by + 2, 2.2, 1.6, P.d0);
    ell(dx + 0.5, by - 2, 2.4, 2.2, P.d2);
    px(dx + 2, by - 2, P.K); // cute eye
    px(dx + 3, by - 1, P.beak); px(dx + 4, by - 1, P.beak);
    T = out;
    rim(dove, P.K);
    for (let i = 0; i < S * S; i++) if (dove[i]) out[i] = dove[i];
    // Second small dove fluttering lazily near roof peak
    const a = f * Math.PI * 2 / N;
    const fx = Math.round(48 + Math.cos(a) * 6);
    const fy = Math.round(16 + Math.sin(a * 2) * 3.5);
    const fw = Math.sin(f * Math.PI * 6 / N) > 0 ? -1 : 1;
    px(fx, fy, P.d2); px(fx + 1, fy, P.d1);
    px(fx - 1, fy + fw, P.d2); px(fx + 2, fy + fw, P.d2);
    px(fx - 2, fy + fw * 2, P.K); px(fx + 3, fy + fw * 2, P.K);
    px(fx, fy + 1, P.d0); px(fx + 1, fy + 1, P.K);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_dovecote_tower_16bit;
}
]);
