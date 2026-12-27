window.pixelBatch("6271-hi",[
function(){
const lantern_paper_workshop_hi = (() => {
  // 提灯職人の古い町家　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("1c1020 ffffff");
  const TILE = pal("14142c 24264a 383c68 525884 7078a0 9aa0c0");
  const WOOD = pal("28100c 42201400 5c3020 7c4428 9c5c34 bc7c48".replace("42201400", "422014"));
  const PLS = pal("9c8464 bca480 d8c49c ecdcb8 faf0d4");
  const GLOW = pal("a84408 dc6c0c ff9c1c ffc444 ffe480 fffad0");
  const RD = pal("4c0818 7c101c b41c24 e43430 ff5c44 ff9474");
  const PAP = pal("b0946c d4bc90 ecdcb4 fcf2d4 ffffff");
  const STN = pal("34303c 504c5c 706c80 9490a4 bcb8c8");
  const house = grab(() => {
    draw(box(28, 58, 109, 83), grad(PLS, 140, 130, 40, 60, .2), O, 1.5);
    draw(box(28, 58, 109, 12), grad(PLS, 0, 56, 0, 84, .1));
    const timber = (x, y) => pick(WOOD, .6 + Math.sin(x * 1.3 + Math.sin(y / 9) * 2) * .14, x, y);
    for (const x of [28, 128]) draw(box(x, 58, 9, 83), timber, O, 1.3);
    draw(box(50, 81, 65, 60), timber, O, 1.5);
    for (const x of [39, 118]) {
      draw(box(x, 102, 8, 27), grad(GLOW, x, 140, x + 8, 100), O, 1.3);
      for (let k = x + 2; k < x + 8; k += 3) line([k, 102, k, 128], .4, WOOD[1]);
    }
    for (let x = 22, i = 0; x < 142; x += 17, i++) draw(box(x, 141, 17, 11, 3), lit(STN, x + 5, 143, 16, 12, .25), O, 1.3);
    draw(poly(32, 21, 132, 21, 151, 53, 14, 53), (x, y) => {
      const row = Math.floor((y - 21) / 8), u = (x - 82) * (1 - (y - 37) / 220) + (row & 1) * 4.5 + 900;
      const c = (u % 9) / 9, v = ((y - 21) % 8) / 8;
      let val = .66 - Math.abs(c - .35) * .8 - (v > .72 ? .3 : 0) + (v < .2 ? .14 : 0) - (x - 82) / 500;
      return pick(TILE, val, x, y);
    }, O, 1.5);
    draw(box(35, 14, 95, 9, 3), grad(TILE, 0, 24, 0, 13), O, 1.5);
    for (const x of [33, 125]) draw(box(x, 10, 8, 14, 3), lit(TILE, x + 2, 14, 7, 11), O, 1.3);
    line([43, 16, 122, 16], .4, TILE[5]);
    for (let x = 42; x < 126; x += 7) draw(ell(x, 19, 1.6), TILE[4], TILE[1], 1);
    draw(box(19, 52, 127, 9, 2), grad(WOOD, 0, 62, 0, 50), O, 1.5);
    for (let x = 24; x < 144; x += 9) draw(box(x, 56, 4, 4, 1), WOOD[5], WOOD[0], 1);
  });
  const LANT = [32, 57, 82, 107, 132];
  const shades = LANT.map((x, k) => grab(() => {
    const red = k % 2 === 0, R = red ? RD : PAP;
    draw(ell(x, 83, 11, 15), (i, j) => {
      const d = (i - x) / 11, curveY = j - 71 - Math.round(d * d * 3);
      const heart = 1 - Math.hypot(i - x + 2, j - 85) / 17;
      if (curveY % 5 === 0) return pick(R, .34 - d * .2, i, j);
      if (heart > .46) return pick(red ? GLOW.slice(0, 5) : GLOW.slice(2), heart + .15, i, j);
      return pick(R, .72 - d * .42 - Math.abs(j - 83) / 60, i, j);
    }, O, 1.5);
    for (const y of [66, 95]) draw(box(x - 7, y, 15, 6, 2), cyl(STN, x, 9), O, 1.3);
  }));
  function paint(t) {
    blit(house);
    const flick = t % 12 < 3 ? -.08 : 0;
    draw(box(54, 86, 57, 53), (x, y) => pick(GLOW, 1.02 + flick - Math.hypot(x - 82, (y - 118) * 1.1) / 46, x, y));
    for (let x = 54; x <= 110; x += 8) draw(box(x, 86, 2, 53), WOOD[1]);
    for (let y = 86; y <= 134; y += 13) draw(box(54, y, 57, 2), WOOD[1]);
    draw(box(80, 86, 5, 53), WOOD[0]);
    draw(box(76, 110, 2, 8), GLOW[4]); draw(box(87, 110, 2, 8), GLOW[4]);
    LANT.forEach((x, k) => {
      const dx = Math.round(wave(t, 24, k * .9) * 4);
      line([x, 60, x + dx, 67], .6, O);
      blit(shades[k], dx, 0);
      const tx = x + dx;
      line([tx, 101, tx + Math.round(dx * .4), 106], 1.2, k % 2 ? GLOW[2] : RD[3]);
      for (const s of [-1.5, 0, 1.5]) line([tx + Math.round(dx * .4) + s, 107, tx + Math.round(dx * .6) + s * 1.6, 112], .4, k % 2 ? GLOW[3] : RD[4]);
    });
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lantern_paper_workshop_hi;
},
function(){
const herbalist_bandolier_hi = (() => {
  // 薬草師の斜め掛け革帯　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function rot(s, a, cx, cy) {
    const co = Math.cos(a), si = Math.sin(a);
    const pts = [[s[0], s[1]], [s[2], s[1]], [s[0], s[3]], [s[2], s[3]]]
      .map(([x, y]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) =>
      s[4](cx + (x - cx) * co + (y - cy) * si, cy - (x - cx) * si + (y - cy) * co)];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("281410 ffffff");
  const LTH = pal("2c140c 482414 68381c 8a4e28 aa6a38 c88a50 e4ac70");
  const BRS = pal("643808 985c08 cc8c14 f4bc34 ffe070 fff8c0");
  const DRY = pal("3c3c18 5c5c24 808034 a4a048 c4bc64 dcd48c");
  const TAN = pal("6c4018 946024 bc8838 dcb054 f0d480");
  const GLS = pal("0c5c44 148860 24b47c 4cd898 90f4bc d8ffe8");
  const belt = grab(() => {
    const across = (x, y) => ((y - 25) - (x - 28) * .885) / 18;
    draw(cap(28, 25, 134, 119, 13.5), (x, y) => {
      const v = .6 - across(x, y) * .34 + (hash(x >> 1, y >> 1) - .5) * .16 - (x - 80) / 700;
      return pick(LTH, v, x, y);
    }, O, 1.5);
    line([37, 23, 141, 115], .5, LTH[1]);
    line([21, 34, 126, 127], .5, LTH[1]);
    for (let k = 0; k < 19; k++) {
      const x = 24 + k * 5.8, y = 31 + k * 5.14;
      line([x, y, x + 3, y + 2.7], .5, LTH[6]);
      line([x + 12, y - 10, x + 15, y - 7.3], .5, LTH[6]);
    }
    draw(rot(box(26, 15, 31, 29, 7), .72, 41, 29), grad(BRS, 62, 48, 26, 14), O, 1.5);
    draw(rot(box(33, 22, 17, 15, 3), .72, 41, 29), LTH[2], BRS[0], 1.3);
    line([35, 23, 49, 36], 1.8, BRS[3]);
    line([35, 22, 49, 35], .4, BRS[5]);
    for (const [x, y] of [[62, 55], [110, 97]]) draw(ell(x, y, 2.6), BRS[2], LTH[0], 1);
  });
  function herb(x, y, dx, round) {
    line([x, y, x + dx * .4, y + 13], 1.4, LTH[2]);
    const R = round ? TAN : DRY;
    [[-15, 34, -1], [15, 33, 1], [-9, 42, -1], [9, 42, 1], [0, 47, 0], [-3, 32, -1], [4, 36, 1]].forEach(([ox, oy, side], i) => {
      const bx = x + dx * .4, by = y + 15, ex = x + dx + ox, ey = y + oy;
      line([bx, by, ex, ey], .6, DRY[1]);
      if (round) {
        for (let k = 1; k <= 3; k++) {
          const cx = bx + (ex - bx) * k / 3 + (k & 1 ? 2.4 : -2.4), cy = by + (ey - by) * k / 3;
          draw(ell(cx, cy, 3.8, 4.2), lit(R, cx - 1, cy - 1, 4.8, 5.2, .25), R[0], 1);
        }
      } else {
        const mx = (bx + ex) / 2 + side * 4, my = (by + ey) / 2 + 3;
        const nx = -(ey - by), ny = ex - bx, n = Math.hypot(nx, ny) || 1;
        draw(poly(bx, by, mx + nx / n * 4.4, my + ny / n * 4.4, ex, ey, mx - nx / n * 4.4, my - ny / n * 4.4), pick(R, .3 + (i % 4) * .2, 0, 0), R[0], 1);
        line([bx, by, mx, my, ex, ey], .4, R[5]);
      }
    });
    draw(box(x + Math.round(dx * .4) - 8, y + 10, 17, 8, 3), cyl(TAN, x + dx * .4, 9), O, 1.3);
    for (let k = -5; k <= 5; k += 4) line([x + dx * .4 + k, y + 10, x + dx * .4 + k - 2, y + 17], .4, TAN[0]);
  }
  function vial(x, y, dx, t) {
    line([x, y, x + dx * .4, y + 10], 1.8, LTH[2]);
    const cx = x + Math.round(dx);
    draw(box(cx - 5, y + 10, 11, 10, 3), lit(TAN, cx - 2, y + 13, 8, 9, .35), O, 1.3);
    draw(box(cx - 7, y + 19, 15, 5, 2), cyl(BRS, cx, 8), O, 1.3);
    draw(box(cx - 11, y + 24, 23, 30, 10), (i, j) => {
      const level = y + 34 + Math.round(Math.sin(i / 3 + t * Math.PI / 8) * 1.3);
      const u = (i - cx) / 11.5;
      if (j < level) return GLS[u < -.55 ? 5 : u > .7 ? 3 : 4];
      if (j <= level + 1) return GLS[5];
      return pick(GLS, .62 - u * .32 - (j - y - 40) / 40 - (Math.abs(u) > .75 ? .2 : 0), i, j);
    }, O, 1.5);
    line([cx - 7, y + 28, cx - 7, y + 45], 1.1, W);
    line([cx + 7, y + 40, cx + 6, y + 48], .4, GLS[4]);
    draw(ell(cx + 3, y + 49 - (t % 16) * .8, 1.6), GLS[5], GLS[2], 1);
  }
  function paint(t) {
    blit(belt);
    const s = k => wave(t, 16, k * 1.4) * 4;
    herb(44, 44, s(0), false);
    vial(72, 62, s(1), t);
    herb(98, 86, s(2), true);
    vial(125, 99, s(3) * .8, t + 8);
    if (t % 16 < 6) spark(88 + Math.round(s(1)), 88, t % 16 < 2 || t % 16 > 3 ? 5 : 8, W, GLS[3]);
    if (t % 16 >= 8 && t % 16 < 14) spark(141, 128, 6, W, GLS[3]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herbalist_bandolier_hi;
},
function(){
const floating_lotus_bud_hi = (() => {
  // 開く前の桃色蓮のつぼみ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 48;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function join(...list) {
    return [Math.min(...list.map(s => s[0])), Math.min(...list.map(s => s[1])),
      Math.max(...list.map(s => s[2])), Math.max(...list.map(s => s[3])),
      (x, y) => list.some(s => s[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function grab(fn) {
    const keep = buf.slice();
    buf.fill(0);
    fn();
    const out = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) out.push(i, buf[i]);
    buf.set(keep);
    return out;
  }
  function blit(layer, dx = 0, dy = 0) {
    for (let k = 0; k < layer.length; k += 2) px(layer[k] % S + dx, Math.floor(layer[k] / S) + dy, layer[k + 1]);
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  const ease = (u, a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const cyl = (r, cx, rx, tex = 0) => (x, y) => {
    const u = (x - cx) / rx;
    let v = u < -.8 ? .4 : u < -.2 ? .98 - Math.abs(u + .52) * .9 : .72 - (u + .2) * .6;
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [O, W] = pal("142c28 ffffff");
  const LEAF = pal("08382c 0e5438 187444 28944c 44b454 6cd060 a0e878 d0fa9c");
  const PINK = pal("8c1c54 b83470 e05490 fc7cae ffa4c8 ffc8de ffe6f0 fffafc");
  const STEM = pal("14502c 24743c 3c9848 64bc54");
  const RIP = pal("4c94d0 80c0ec b4e0fa e4f6ff");
  const SUN = pal("f0a010 ffd848 fff8b8");
  function pad(cx, cy, rx, ry, notch, dim) {
    const shape = cut(ell(cx, cy, rx, ry), poly(cx, cy, cx + Math.cos(notch - .24) * rx * 1.7, cy + Math.sin(notch - .24) * ry * 1.7, cx + Math.cos(notch + .24) * rx * 1.7, cy + Math.sin(notch + .24) * ry * 1.7));
    draw(ell(cx, cy + 3, rx - 1, ry), LEAF[0]);
    draw(shape, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.hypot(u, v);
      return pick(LEAF, .62 - u * .16 - v * .28 - dim + (d > .86 ? .14 : 0) + (hash(x, y) - .5) * .07, x, y);
    }, O, 1.5);
    for (let k = 0; k < 11; k++) {
      const a = notch + .5 + k * .53, ex = cx + Math.cos(a) * rx * .86, ey = cy + Math.sin(a) * ry * .86;
      line([cx, cy, (cx + ex) / 2 + 2, (cy + ey) / 2 - 1, ex, ey], .5, LEAF[dim > .1 ? 4 : 6]);
    }
  }
  function petal(bx, by, tx, ty, wd, warm) {
    const mx = (bx + tx) / 2, my = (by + ty) / 2, dx = tx - bx, dy = ty - by, n = Math.hypot(dx, dy);
    const nx = -dy / n * wd, ny = dx / n * wd;
    const shape = poly(bx - 4, by, mx + nx - dx * .14, my + ny - dy * .14, mx + nx * 1.02 + dx * .08, my + ny * 1.02 + dy * .08, mx + nx * .7 + dx * .28, my + ny * .7 + dy * .28, tx, ty,
      mx - nx * .7 + dx * .28, my - ny * .7 + dy * .28, mx - nx * 1.02 + dx * .08, my - ny * 1.02 + dy * .08, mx - nx - dx * .14, my - ny - dy * .14, bx + 4, by);
    draw(shape, (x, y) => {
      const q = ((x - bx) * dx + (y - by) * dy) / (n * n), side = ((x - bx) * nx + (y - by) * ny) / (wd * wd);
      const vein = Math.sin(side * 11 - q * 2) > .9 ? .1 : 0;
      return pick(PINK, .98 - q * .72 - side * .16 + warm - vein, x, y);
    }, PINK[0], 1.3);
    line([mx - nx * .55 - dx * .1, my - ny * .55 - dy * .1, bx + dx * .86, by + dy * .86], .4, PINK[6]);
  }
  const pond = grab(() => {
    draw(tube([86, 128, 78, 106, 83, 84], 3.8), cyl(STEM, 81, 7), O, 1.5);
    pad(105, 103, 38, 18, .6, .2);
    pad(57, 127, 42, 21, -.5, 0);
    pad(113, 132, 35, 17, 3.7, .06);
    draw(tube([83, 128, 77, 106, 82, 86], 3.4), (x, y) => (x * 3 + y * 7) % 23 === 0 ? STEM[0] : pick(STEM, .7 - (x - 80) / 6, x, y), O, 1.5);
    for (const [x, y, r] of [[43, 122, 4], [60, 134, 2.4], [125, 130, 3]]) {
      draw(ell(x, y, r, r * .8), lit(RIP, x - 1, y - 1, r + 1), LEAF[1], 1);
      px(x - 1, y - 1, W);
    }
  });
  function paint(t) {
    const o = ease(t, 8, 22) - ease(t, 32, 44);
    for (let k = 0; k < 2; k++) {
      const p = (t / 24 + k / 2) % 1;
      draw(ring(82, 128, 55 + p * 16, 16 + p * 7, 1.6), (x, y) => p < .5 || (x >> 1) & 1 ? RIP[p < .5 ? 0 : 1] : buf[y * S + x]);
    }
    blit(pond);
    petal(82, 87, 82 - o * 2, 20, 21, -.08);
    petal(79, 89, 51 - o * 7, 42 + o * 5, 16, -.2);
    petal(85, 89, 113 + o * 7, 42 + o * 5, 16, -.26);
    petal(78, 91, 68 - o * 4, 33 + o * 2, 16, .04);
    petal(86, 91, 98 + o * 4, 35 + o * 2, 16, -.08);
    petal(82, 93, 82, 42 + o * 4, 18, .12);
    if (o > .5) for (const [x, y] of [[74, 33], [89, 30], [82, 27]]) draw(ell(x, y, 2), lit(SUN, x - 1, y - 1, 3), SUN[0], 1);
    const g = .5 + .5 * wave(t, 24);
    for (const [x1, y1, x2, y2] of [[20, 24, 36, 40], [36, 16, 45, 32], [17, 48, 32, 54]]) {
      draw(cap(x1 + g * 3, y1 + g * 3, x2 + g * 3, y2 + g * 3, 1.4), (x, y) => (x + y) % 2 === 0 || g > .55 ? SUN[x < (x1 + x2) / 2 ? 0 : 1] : 0);
    }
    spark(132, 39, g > .7 ? 8 : 5, SUN[2], SUN[0]);
    spark(28, 84, g < .3 ? 8 : 3, SUN[2], SUN[0]);
    spark(136, 74, o > .7 ? 5 : 2, W, PINK[3]);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_lotus_bud_hi;
},
function(){
const weavers_wooden_shuttle_hi = (() => {
  // 機織りの舟形シャトル　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [O, W] = pal("2c1410 ffffff");
  const BOX = pal("5c2c10 844618 ac6424 d08838 ecac54 fccc7c ffe8ac");
  const CAV = pal("1c0c0c 34180f 4c2416");
  const THR = pal("580818 8c0c24 c41830 f03444 ff7068 ffb0a0");
  const STL = pal("343a54 5c6484 929cbc c8d2e8 ffffff");
  const A = -.42, CO = Math.cos(A), SI = Math.sin(A);
  function paint(t) {
    const off = 11 * wave(t), cx = 83 + off * CO, cy = 83 + off * SI;
    const rope = curve(24, q => [cx - 4 + (25 - cx + 4) * q, cy + 6 + (134 - cy - 6) * q + Math.sin(q * 9 - t * Math.PI / 8) * 9 * q + Math.sin(q * Math.PI) * 18]);
    line(rope, 2.2, THR[0]);
    line(rope, 1.2, THR[3]);
    draw(ell(25, 134, 9), (x, y) => {
      const k = Math.sin((x - y) * 1.1 + Math.sin((x + y) / 6));
      return pick(THR, .58 - ((x - 25) + (y - 134)) / 26 + k * .14, x, y);
    }, THR[0], 1.3);
    const at = (x, y) => [cx + x * CO - y * SI, cy + x * SI + y * CO];
    const path = list => poly(...list.flatMap(([x, y]) => at(x, y)));
    const uv = (x, y) => [(x - cx) * CO + (y - cy) * SI, -(x - cx) * SI + (y - cy) * CO];
    const hull = [[-62, 0], [-52, -10], [-36, -19], [-16, -23], [16, -23], [36, -19], [52, -10], [62, 0], [52, 10], [36, 19], [16, 23], [-16, 23], [-36, 19], [-52, 10]];
    draw(path(hull), (x, y) => {
      const [u, v] = uv(x, y);
      const g = Math.sin(v * .9 + Math.sin(u / 17) * 3) + Math.sin(u / 9 + v / 3) * .3;
      return pick(BOX, .62 - v / 52 + g * .09 + (v < -18 ? .14 : 0), x, y);
    }, O, 1.5);
    draw(path([[-33, -12], [31, -12], [38, 0], [31, 13], [-33, 13], [-39, 0]]), (x, y) => {
      const v = uv(x, y)[1];
      return v < -8 ? CAV[0] : v > 9 ? BOX[5] : CAV[1];
    }, O, 1.3);
    draw(path([[-24, -9], [22, -9], [25, 0], [22, 9], [-24, 9], [-27, 0]]), (x, y) => {
      const [u, v] = uv(x, y);
      const k = ((u + v * .45 + (t >> 1) * 2) % 5 + 5) % 5;
      return pick(THR, .72 - Math.abs(v + 3) / 17 - (k < 1.3 ? .3 : 0) + (k > 3.6 ? .2 : 0), x, y);
    }, THR[0], 1.3);
    for (const u of [-29, 27]) draw(path([[u - 3, -4], [u + 3, -4], [u + 3, 4], [u - 3, 4]]), grad(STL, cx, cy + 14, cx, cy - 14), O, 1.3);
    draw(path([[-63, 0], [-49, -10], [-44, -7], [-44, 7], [-49, 10]]), grad(STL, ...at(-48, 12), ...at(-56, -10)), O, 1.3);
    draw(path([[63, 0], [49, -10], [44, -7], [44, 7], [49, 10]]), grad(STL, ...at(56, 10), ...at(48, -10)), O, 1.3);
    line([...at(-38, -17), ...at(-4, -20), ...at(28, -18)], .5, BOX[6]);
    line([...at(-34, 17), ...at(30, 17)], .4, BOX[1]);
    for (const u of [-37, 41]) draw(ell(...at(u, -10), 1.8), BOX[1], BOX[5], 1);
    const dir = Math.cos(t / T * Math.PI * 2) > 0 ? -1 : 1;
    for (const v of [-14, 0, 14]) {
      const u = dir * (70 + (v ? 0 : 4));
      const p = at(u, v + 19 * dir * .4), q = at(u - dir * 12, v + 19 * dir * .4);
      if (p[0] > 15 && p[0] < 149) { line([...p, ...q], .8, STL[2]); px(p[0], p[1], STL[1]); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weavers_wooden_shuttle_hi;
},
function(){
const mushroom_lantern_imp_hi = (() => {
  // 光る傘の小鬼マッシュ　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 164, T = 32;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const pal = s => s.split(" ").map(h => col("#" + h));
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) buf[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry = rx) {
    return [cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / (rx + 0.25), b = (y - cy) / (ry + 0.25);
      return a * a + b * b <= 1;
    }];
  }
  function box(x0, y0, w, h, r = 0) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }];
  }
  function poly(...p) {
    const xs = p.filter((v, i) => !(i & 1)), ys = p.filter((v, i) => i & 1);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const yi = p[i + 1], yj = p[j + 1];
        if ((yi > y) !== (yj > y) && x < (p[j] - p[i]) * (y - yi) / (yj - yi) + p[i]) inside = !inside;
      }
      return inside;
    }];
  }
  function cap(x1, y1, x2, y2, r = 0.5) {
    const dx = x2 - x1, dy = y2 - y1, n = dx * dx + dy * dy || 1;
    return [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
      const q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / n));
      return Math.hypot(x - x1 - dx * q, y - y1 - dy * q) <= r;
    }];
  }
  function cut(a, ...others) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !others.some(b => b[4](x, y))];
  }
  function clip(a, b) {
    return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)];
  }
  function join(...list) {
    return [Math.min(...list.map(s => s[0])), Math.min(...list.map(s => s[1])),
      Math.max(...list.map(s => s[2])), Math.max(...list.map(s => s[3])),
      (x, y) => list.some(s => s[4](x, y))];
  }
  function draw(s, fill, line, lw = 1) {
    const x0 = Math.floor(s[0]), y0 = Math.floor(s[1]);
    const w = Math.ceil(s[2]) - x0 + 1, h = Math.ceil(s[3]) - y0 + 1;
    const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = s[4](x0 + i, y0 + j) ? 1 : 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === 1;
    if (line !== undefined) {
      const r = Math.ceil(lw), rr = lw * lw + lw * 0.5;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!m[j * w + i] || (has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1))) continue;
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
          if (a * a + b * b <= rr && !has(i + a, j + b)) px(x0 + i + a, y0 + j + b, line);
        }
      }
    }
    const dynamic = typeof fill === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (m[j * w + i]) px(x0 + i, y0 + j, dynamic ? fill(x0 + i, y0 + j) : fill);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge !== undefined) {
      for (let k = -r - 1; k <= r + 1; k++) {
        px(x + k, y, edge); px(x, y + k, edge);
        if (Math.abs(k) <= r) { px(x + k, y - 1, edge); px(x + k, y + 1, edge); px(x - 1, y + k, edge); px(x + 1, y + k, edge); }
      }
    }
    for (let k = -r; k <= r; k++) { px(x + k, y, c); px(x, y + k, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const wave = (u, p = T, ph = 0) => Math.sin(u / p * Math.PI * 2 + ph);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const n = r.length - 1, i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  const lit = (r, cx, cy, rx, ry = rx, tex = 0) => (x, y) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = .06 + .96 * Math.max(0, -.42 * a - .55 * b + .72 * z);
    if (tex) v += (hash(x, y) - .5) * tex;
    return pick(r, v, x, y);
  };
  const grad = (r, x0, y0, x1, y1, tex = 0) => {
    const dx = x1 - x0, dy = y1 - y0, n = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / n + (tex ? (hash(x, y) - .5) * tex : 0), x, y);
  };
  const ring = (cx, cy, rx, ry, th = 2) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function tube(p, r) {
    const list = [];
    for (let i = 0; i + 3 < p.length; i += 2) list.push(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r));
    return join(...list);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [O, W] = pal("142044 ffffff");
  const CAP = pal("0c2064 14389c 1c58d0 2884f4 44b4ff 80dcff c4f6ff ffffff");
  const SKIN = pal("2c5828 44782c 60983c 80b84c a4d864 ccf090");
  const LTH = pal("381c14 582c1c 7c4428 a46434 c88848");
  const EYE = pal("c87810 ffb820 ffe054 fff8a8");
  const GILL = pal("1c3c8c 3c74c8 78b4ec c0e8ff");
  function paint(t) {
    const q = (t % 16) / 16, dy = -Math.round(7 * Math.sin(q * Math.PI));
    const land = q < .1 || q > .9, s = land ? 1.05 : q > .3 && q < .7 ? .97 : 1;
    const y = v => v + dy + (land ? 2 : 0);
    const glow = wave(t, 16) > 0;
    draw(cut(ell(82, y(62), 70 * s, 52), ell(82, y(62), 55 * s, 38)), (i, j) => {
      const d = Math.hypot((i - 82) / (70 * s), (j - y(62)) / 52);
      return (glow ? 2.4 : 1.3) * (1 - d) > (BAYER[(j & 3) * 4 + (i & 3)] + .5) / 16 && j < y(72) ? CAP[5] : 0;
    });
    for (const x of [64, 100]) draw(ell(x, y(141), 12.5, 8.5), lit(LTH, x - 3, y(138), 15, 11), O, 1.5);
    draw(poly(63, y(105), 101, y(105), 110, y(135), 54, y(135)), (i, j) => {
      const fold = Math.sin((i - 82) / (2.6 + (j - y(105)) / 9));
      return pick(LTH, .66 - (i - 76) / 80 + fold * .12, i, j);
    }, O, 1.5);
    draw(box(59, y(120), 47, 7, 2), LTH[1], O, 1);
    draw(box(76, y(117), 13, 13, 3), grad(EYE, 90, y(130), 76, y(116)), O, 1.3);
    draw(box(80, y(121), 5, 5, 1), LTH[1]);
    for (let i = 60; i < 106; i += 6) px(i, y(132), LTH[4]);
    const wig = land ? 2 : -2;
    for (const [sx0, m, ex] of [[63, 49, 41], [101, 115, 123]]) {
      const hy = y(116) + (ex < 82 ? wig : -wig) * 2;
      draw(join(tube([sx0, y(111), m, y(120), ex, hy], 5), ell(ex, hy, 6.4)), lit(SKIN, ex < 82 ? m : m - 6, y(114), 18, 14), O, 1.5);
    }
    draw(poly(54, y(84), 23, y(77), 34, y(89), 52, y(103)), grad(SKIN, 50, y(105), 26, y(74)), O, 1.5);
    draw(poly(110, y(84), 141, y(77), 130, y(89), 112, y(103)), grad(SKIN, 140, y(100), 112, y(80)), O, 1.5);
    draw(poly(50, y(86), 32, y(82), 49, y(97)), SKIN[1]);
    draw(poly(114, y(86), 132, y(82), 115, y(97)), SKIN[0]);
    const face = lit(SKIN, 78, y(92), 37, 27);
    draw(ell(82, y(92), 33, 24), (i, j) => j < y(81) ? SKIN[j < y(77) ? 0 : 1] : face(i, j), O, 1.5);
    const blink = t % 32 === 21 || t % 32 === 22;
    for (const x of [66, 98]) {
      if (blink) line([x - 8, y(91), x, y(93), x + 8, y(91)], 1.2, O);
      else {
        draw(ell(x, y(91), 10, 11), lit(EYE, x, y(95), 13, 15), O, 1.5);
        draw(ell(x + 1, y(93), 4.8, 6.4), O);
        draw(ell(x - 2, y(89), 2.4, 2.8), W);
        px(x + 3, y(97), EYE[3]); px(x + 4, y(96), EYE[3]);
      }
      draw(ell(x + (x < 82 ? -7 : 7), y(103), 4.6, 2.6), (i, j) => (i + j) & 1 ? pal("e87080")[0] : buf[j * S + i]);
    }
    line([75, y(105), 79, y(108), 85, y(108), 90, y(105)], .8, O);
    draw(poly(77, y(108), 81, y(108), 79, y(112)), W, O, 1);
    draw(ell(82, y(72), 57 * s, 11), (i, j) => {
      const k = Math.floor(Math.atan2((j - y(66)) * 3.2, i - 82) * 24) & 1;
      return pick(GILL, (k ? .8 : .28) - (j - y(72)) / 40, i, j);
    }, O, 1.5);
    draw(clip(ell(82, y(72), 62 * s, 46), box(0, y(72) - 50, 164, 50)), (i, j) => {
      const a = (i - 82) / (62 * s), b = (j - y(72)) / 46, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(CAP, .08 + .66 * Math.max(0, -.4 * a - .6 * b + .66 * z) + (hash(i, j - dy) - .5) * .09 + (b > -.08 ? -.1 : 0), i, j);
    }, O, 1.5);
    for (const [x, v, r] of [[50, 48, 10], [89, 36, 8], [115, 55, 9], [73, 59, 5], [34, 65, 4.4], [106, 36, 3.2]]) {
      const cx = 82 + (x - 82) * s;
      if (glow) draw(ring(cx, y(v), r + 3, r * .8 + 3, 1.6), (i, j) => (i + j) & 1 ? CAP[6] : buf[j * S + i]);
      draw(ell(cx, y(v), r, r * .8), grad(CAP.slice(4), cx + r, y(v) + r, cx - r, y(v) - r), CAP[3], 1);
    }
    line(curve(8, v => [52 + v * 20, y(39) - Math.sin(v * 2) * 7 - v * 3]), 1.2, W);
    for (let k = 0; k < 6; k++) {
      const p = (t / 32 + k / 6) % 1;
      spark([19, 144, 30, 135, 16, 146][k], 132 - p * 66, p < .25 || p > .75 ? 3 : 5, CAP[6], CAP[3]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mushroom_lantern_imp_hi;
},
function(){
const tea_master_whisking_hi = (() => {
  // 抹茶を点てる茶人　12fps・48コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const skin = pal("9a5a48 c98266 e8a882 f8c9a0 ffe2c2"), hair = pal("17141e 2a2634 454054 6a6480 918ca6"),
      robe = pal("1d2f2b 2c473c 41634f 5a8264 7ba17c a3c194"), white = pal("b6ac9c dcd3c0 f4eddc fffcf2"),
      obi = pal("5c4320 8c6a2c c09a48 e8cc7a"), bowl = pal("0c0a10 1a1620 2c2634 473e52 6e647c 9c92aa"),
      tea = pal("2e5a12 4a8220 6fae2c 9ad23e c6ee62 e8ffa4"), wood = pal("6a4424 9c6c36 cc9c54 ecc878 fff0b4"),
      [K, KR, lip] = pal("1c1420 16241f c8606a");
    return function (t) {
      const s = Math.round(wav(t, 8) * 6);
      part(KR, () => poly([[58, 64], [98, 64], [118, 73], [132, 90], [141, 132], [15, 132], [24, 90], [38, 73]], lin(30, 60, 130, 130, [robe[4], robe[3], robe[2], robe[1]])));
      path([[40, 80], [30, 104], [24, 130]], robe[4], 2);
      path([[48, 88], [40, 110], [38, 130]], robe[1], 3);
      path([[112, 84], [120, 106], [124, 130]], robe[0], 4);
      path([[105, 92], [110, 112], [109, 130]], robe[3], 2);
      for (let i = 0; i < 130; i++) {
        const x = 22 + hash(i, 1) * 112, y = 80 + hash(i, 2) * 50;
        if (main[Math.round(y) * size + Math.round(x)] !== KR) { px(x, y, robe[3]); px(x + 1, y + 1, robe[1]); }
      }
      for (const x of [40, 116]) { oval(x, 90, 6, 6, white[2]); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; oval(x + Math.cos(a) * 3, 90 + Math.sin(a) * 3, 1.4, 1.4, robe[1]); } px(x, 90, obi[2]); }
      part(KR, () => poly([[63, 63], [78, 90], [93, 63], [86, 61], [78, 78], [70, 61]], lin(60, 60, 96, 90, [white[3], white[2], white[1]])));
      path([[67, 64], [78, 84], [89, 64]], white[0]);
      path([[62, 66], [78, 93], [70, 108]], robe[0], 3);
      path([[94, 66], [79, 92]], robe[4], 2);
      part(KR, () => rect(50, 99, 56, 11, tube(74, 34, obi)));
      for (let x = 52; x < 104; x += 6) { px(x, 103, obi[3]); px(x + 1, 104, obi[3]); px(x + 3, 106, obi[0]); }
      part(K, () => { oval(78, 34, 25, 26, ball(78, 34, 26, 27, hair)); oval(79, 9, 9, 7, ball(79, 9, 10, 8, hair)); });
      path([[72, 15], [86, 15]], obi[2], 2);
      part(skin[0], () => { rect(70, 56, 16, 9, skin[2]); });
      part(skin[0], () => oval(78, 41, 20, 21, ball(73, 37, 34, 36, [skin[1], skin[2], skin[3], skin[4]])));
      part(K, () => poly([[55, 40], [58, 23], [68, 15], [80, 13], [93, 18], [100, 28], [101, 41], [96, 31], [87, 27], [79, 26], [73, 31], [64, 32], [58, 36]], lin(62, 12, 96, 40, [hair[3], hair[2], hair[1], hair[1]])));
      path([[61, 27], [68, 20], [77, 17]], hair[4]); path([[80, 18], [90, 22], [96, 29]], hair[2]);
      path([[63, 39], [68, 37], [73, 38]], hair[1]); path([[84, 38], [89, 37], [94, 39]], hair[1]);
      path([[63, 44], [66, 46], [70, 46], [73, 44]], K); path([[84, 44], [87, 46], [91, 46], [94, 44]], K);
      px(62, 43, K); px(95, 43, K);
      path([[79, 45], [77, 51], [80, 52]], skin[1]); px(80, 47, skin[4]);
      oval(65, 50, 3.5, 2, (x, y) => (x + y) % 2 ? lip : skin[3]); oval(92, 50, 3.5, 2, (x, y) => (x + y) % 2 ? lip : skin[2]);
      path([[75, 56], [79, 57], [83, 56]], lip); px(79, 58, skin[1]);
      part(bowl[0], () => {
        poly([[41, 97], [119, 97], [116, 112], [108, 126], [97, 134], [63, 134], [52, 126], [44, 112]], ball(70, 104, 56, 42, bowl, 0.9));
        oval(80, 97, 39, 10, bowl[3]);
      });
      part(bowl[0], () => rect(66, 133, 28, 6, tube(78, 16, bowl)));
      path([[48, 108], [54, 120], [63, 127]], bowl[4], 2); path([[50, 105], [52, 110]], bowl[5], 2);
      for (let i = 0; i < 34; i++) { const x = 90 + hash(i, 7) * 24, y = 106 + hash(i, 8) * 22; px(x, y, i % 3 ? bowl[0] : bowl[4]); }
      path([[44, 102], [52, 105], [56, 111], [58, 105], [66, 107]], bowl[1], 2);
      arc(80, 97, 38, 9, 0.1, 3.0, bowl[5]);
      oval(80, 97, 35, 7.5, bowl[0]);
      oval(80, 98, 33, 6, lin(50, 90, 110, 104, [tea[2], tea[3], tea[1]]));
      oval(80 - s * 0.6, 98, 20, 3.5, tea[3]);
      arc(80, 98, 24 + wav(t, 16) * 3, 4, 2.2 + t / 48 * TAU, 4.6 + t / 48 * TAU, tea[4]);
      const n = 14 + Math.floor(t * 0.9);
      for (let i = 0; i < Math.min(n, 52); i++) {
        const a = i * 2.4, r = 3 + (i * 11) % 27;
        const bx = 80 + Math.cos(a) * r, by = 97.5 + Math.sin(a) * r * 0.17 - (i % 5 === 0 ? 2 : 0);
        const rr = i % 7 === 0 ? 2.5 : 1.3;
        oval(bx, by, rr, rr * 0.7, tea[i % 3 === 0 ? 5 : 4]);
        if (rr > 2) { px(bx - 1, by - 1, white[3]); px(bx + 1, by + 1, tea[2]); }
      }
      const hx0 = 83 + s;
      part(wood[0], () => {
        line(hx0 + 9, 65, hx0 + 3, 77, tube(hx0 + 6, 6, wood), 7);
        for (let i = -5; i <= 5; i++) path([[hx0 + 2 + i * 0.5, 81], [hx0 + i * 2.6 - s / 2, 89], [hx0 + i * 2.6 - s / 2 + (i > 0 ? -2 : 2), 97]], wood[i < -1 ? 4 : i < 3 ? 3 : 2]);
      });
      line(hx0 - 2, 80, hx0 + 7, 82, K, 2); line(hx0 - 1, 79, hx0 + 6, 81, obi[1]);
      oval(hx0 - s / 2, 98, 13, 2.5, (x, y) => (x + y) % 2 ? tea[5] : 0);
      part(KR, () => poly([[111, 76], [128, 86], [132, 100], [123, 106], [hx0 + 20, 75], [hx0 + 18, 68]], lin(100, 70, 130, 105, [robe[4], robe[3], robe[2], robe[1]])));
      path([[hx0 + 22, 76], [118, 92], [126, 100]], robe[1], 2);
      part(skin[0], () => { oval(hx0 + 14, 67, 9, 7.5, ball(hx0 + 11, 64, 14, 12, skin)); line(hx0 + 8, 69, hx0 + 4, 74, skin[3], 4); });
      for (let k = 0; k < 3; k++) path([[hx0 + 8 + k, 63 + k * 4], [hx0 + 15 + k, 62 + k * 4]], skin[1]);
      part(KR, () => poly([[18, 112], [32, 100], [46, 112], [40, 122], [22, 128]], lin(18, 100, 46, 128, [robe[4], robe[3], robe[1]])));
      part(skin[0], () => { oval(44, 110, 8, 10, ball(41, 106, 14, 16, skin)); });
      for (let k = 0; k < 3; k++) path([[45, 105 + k * 4], [52, 107 + k * 4]], skin[0]);
      path([[47, 103], [52, 105]], skin[4], 2);
      for (let j = 0; j < 3; j++) {
        const q = ((t + j * 16) % 48) / 48, y = 90 - q * 42, x = 22 + j * 9;
        if (q < 0.9) for (let k = 0; k < 16 - q * 10; k++) {
          const xx = x + wav(k * 2 + t, 24, j) * 4;
          px(xx, y - k, white[q < 0.45 ? 2 : 1]); if (k % 3 && q < 0.6) px(xx + 1, y - k, white[1]);
        }
      }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tea_master_whisking_hi;
},
function(){
const qr_scan_frame_hi = (() => {
  // 読み取り枠のスキャン線　12fps・36コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const blue = pal("0a1e52 123680 1c56b8 2a78e4 4ea2ff 90ccff d8f0ff"), navy = pal("14162e 222548 363a68 4e548c"),
      cyan = pal("0a6a86 0e98b4 18c8e0 40ecf8 98faff e6ffff ffffff");
    const fin = (i, j, ox, oy) => {
      const u = i - ox, v = j - oy;
      if (u < -1 || v < -1 || u > 7 || v > 7) return -1;
      const r = Math.max(Math.abs(u - 3), Math.abs(v - 3));
      return r === 2 || r === 4 ? 0 : 1;
    };
    return function (t) {
      const q = t < 18 ? ease(t / 18) : ease((36 - t) / 18);
      const y = Math.round(29 + q * 98), dir = t < 18 ? -1 : 1;
      for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) {
        let f = fin(i, j, 0, 0);
        const finder = f >= 0 || fin(i, j, 14, 0) >= 0 || fin(i, j, 0, 14) >= 0;
        if (f < 0) f = fin(i, j, 14, 0);
        if (f < 0) f = fin(i, j, 0, 14);
        if (f < 0) f = hash(i, j + 31) > 0.52 ? 1 : 0;
        if (!f) continue;
        const x = 36 + i * 4, yy = 36 + j * 4, d = Math.abs(yy + 2 - y);
        const c = d < 5 ? cyan[1] : d < 10 ? cyan[0] : finder ? navy[0] : navy[1 + ((i + j) % 5 === 0)];
        rect(x, yy, 4, 4, c);
        rect(x, yy, 3, 1, d < 5 ? cyan[2] : navy[3]);
      }
      for (let k = 4; k < 24; k++) {
        const d = (1 - k / 24);
        for (let x = 24; x <= 132; x++) {
          const v = d * (1 - Math.abs(x - 78) / 80);
          if (v > dith(x, y + dir * k)) px(x, y + dir * k, cyan[v > 0.6 ? 3 : 4]);
        }
      }
      part(cyan[0], () => {
        rect(22, y - 3, 113, 7, (x, yy) => [cyan[1], cyan[3], cyan[5], cyan[6], cyan[5], cyan[2], cyan[1]][yy - y + 3]);
        oval(21, y, 4.5, 4.5, ball(20, y - 1, 5, 5, cyan.slice(1)));
        oval(135, y, 4.5, 4.5, ball(134, y - 1, 5, 5, cyan.slice(1)));
      });
      const gx = 24 + (t * 12) % 108;
      rect(gx, y - 1, 8, 2, cyan[6]);
      for (const [cx, cy, sx, sy] of [[12, 12, 1, 1], [143, 12, -1, 1], [12, 143, 1, -1], [143, 143, -1, -1]]) {
        const P = (a, b) => [cx + a * sx, cy + b * sy];
        part(blue[0], () => poly([P(3, 0), P(39, 0), P(41, 2), P(41, 9), P(39, 11), P(13, 11), P(11, 13), P(11, 39), P(9, 41), P(2, 41), P(0, 39), P(0, 3)], lin(cx - 10 * sx, cy - 10 * sy, cx + 44 * sx, cy + 44 * sy, sy > 0 ? [blue[5], blue[4], blue[3], blue[3], blue[2]] : [blue[2], blue[3], blue[3], blue[4], blue[5]])));
        path([P(3, 2), P(38, 2)], sy > 0 ? blue[6] : blue[2]); path([P(2, 3), P(2, 38)], sx > 0 ? blue[6] : blue[2]);
        path([P(5, 8), P(37, 8)], sy > 0 ? blue[2] : blue[5]); path([P(8, 5), P(8, 37)], sx > 0 ? blue[2] : blue[5]);
        path([P(12, 9), P(36, 9)], blue[1]); path([P(9, 12), P(9, 36)], blue[1]);
        oval(cx + 5 * sx, cy + 5 * sy, 2, 2, blue[1]); px(cx + 5 * sx - 1, cy + 5 * sy - 1, blue[6]);
      }
      const g1 = pulse(t, -1, 1, 3, 8) + pulse(t, 35, 37, 39, 44), g2 = pulse(t, 16, 19, 21, 27);
      if (g1 > 0) { spark(16, 16, g1 * 10, cyan[6], blue[2]); spark(139, 16, g1 * 10, cyan[6], blue[2]); }
      if (g2 > 0) { spark(16, 139, g2 * 10, cyan[6], blue[2]); spark(139, 139, g2 * 10, cyan[6], blue[2]); }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return qr_scan_frame_hi;
},
function(){
const pangolin_curl_ball_hi = (() => {
  // 丸くなる鱗のセンザンコウ　12fps・60コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const sc = pal("2a1610 4a2a18 6e4224 965e30 bc8040 dea660 f4ca88"), face = pal("8a5444 b87c62 dca484 f0c6a4 fce2c8"),
      claw = pal("8a7660 c8b494 f0e2c4 fffaea"), [K, W, pink] = pal("1e100c ffffff d8707a");
    return function (t) {
      const q = ease(pulse(t, 14, 25, 40, 51));
      const bob = q > 0.95 ? Math.round(wav(t, 8) * 2) : 0;
      const cx = lerp(86, 80, q), cy = lerp(74, 77, q) - bob, rx = lerp(45, 52, q), ry = lerp(38, 50, q);
      const hxp = Math.round(lerp(34, 72, q)), hyp = Math.round(lerp(88, 98, q));
      const head = () => {
        part(K, () => {
          poly([[hxp + 16, hyp - 14], [hxp + 4, hyp - 16], [hxp - 10, hyp - 8], [hxp - 22, hyp + 4], [hxp - 30, hyp + 14], [hxp - 28, hyp + 19], [hxp - 16, hyp + 19], [hxp + 2, hyp + 20], [hxp + 20, hyp + 10]], ball(hxp - 6, hyp - 6, 36, 34, face));
          oval(hxp + 4, hyp + 3, 17, 16, ball(hxp - 4, hyp - 5, 28, 26, face));
        });
        part(K, () => { rov(hxp + 17, hyp - 13, 6, 10, 0.5, ball(hxp + 15, hyp - 16, 10, 12, sc)); });
        rov(hxp + 17, hyp - 12, 2.5, 5, 0.5, face[1]);
        part(K, () => poly([[hxp - 14, hyp - 6], [hxp - 4, hyp - 18], [hxp + 10, hyp - 20], [hxp + 22, hyp - 10], [hxp + 24, hyp + 2], [hxp + 12, hyp - 4], [hxp - 2, hyp - 8]], lin(hxp - 6, hyp - 20, hxp + 20, hyp + 4, [sc[5], sc[4], sc[3], sc[2]])));
        for (const [a, b] of [[-6, -12], [2, -15], [10, -14], [16, -8], [6, -9], [-2, -9]]) {
          path([[hxp + a - 4, hyp + b - 2], [hxp + a, hyp + b + 2], [hxp + a + 4, hyp + b - 2]], sc[1]);
          path([[hxp + a - 2, hyp + b - 3], [hxp + a + 2, hyp + b - 3]], sc[6]);
        }
        if (t > 55 && t < 58) path([[hxp - 11, hyp], [hxp - 7, hyp + 3], [hxp - 2, hyp]], K, 2);
        else {
          oval(hxp - 6, hyp + 1, 4.5, 5.5, K); oval(hxp - 6, hyp + 2, 3, 3.5, sc[1]); oval(hxp - 6, hyp + 1, 2, 2.5, K);
          rect(hxp - 9, hyp - 3, 3, 3, W); px(hxp - 4, hyp + 3, W);
        }
        path([[hxp - 13, hyp - 4], [hxp - 7, hyp - 7], [hxp - 1, hyp - 4]], face[1]);
        part(K, () => oval(hxp - 28, hyp + 15, 4, 3.5, ball(hxp - 29, hyp + 13, 6, 5, [K, sc[1], sc[2], face[1]])));
        px(hxp - 30, hyp + 13, face[4]);
        path([[hxp - 23, hyp + 19], [hxp - 16, hyp + 17], [hxp - 10, hyp + 15], [hxp - 8, hyp + 13]], face[0]);
        oval(hxp + 2, hyp + 10, 5, 3, (x, y) => (x + y) % 2 ? pink : face[2]);
      };
      const leg = (x, y, r, dx) => {
        part(K, () => rov(x, y, r, r + 3, 0.2, ball(x - 3, y - 4, r * 1.6, r * 1.8, sc)));
        for (let i = 0; i < 6; i++) { const a = x - r + 3 + (i % 3) * 6, b = y - 5 + Math.floor(i / 3) * 6; path([[a - 3, b], [a, b + 3], [a + 3, b]], sc[1]); }
        for (let i = 0; i < 3; i++) part(K, () => poly([[x + dx + i * 6 - 7, y + r], [x + dx + i * 6 - 2, y + r], [x + dx + i * 6 - 8, y + r + 9]], lin(x, y + r, x, y + r + 9, [claw[3], claw[2], claw[1]])));
      };
      if (q < 0.3) { leg(65, 116, 10, -1); leg(108, 116, 12, 2); }
      if (q >= 0.3) head();
      part(K, () => oval(cx, cy, rx, ry, ball(cx - 10, cy - 12, rx * 1.3, ry * 1.3, sc)));
      for (let r = 0; r < 12; r++) for (let c = -1; c < 11; c++) {
        const sx = cx - rx + c * 12 + (r % 2) * 6 + 3, sy = cy - ry + r * 8.5 + 3;
        const u = (sx - cx) / rx, v = (sy - cy) / ry;
        if (u * u + v * v > 0.9) continue;
        const l = Math.max(0, Math.min(1, 0.55 - 0.35 * u - 0.45 * v + (hash(r, c) - 0.5) * 0.18));
        const i = 1 + Math.round(l * 4);
        part(sc[0], () => poly([[sx - 6, sy - 3], [sx + 6, sy - 3], [sx + 5, sy + 2], [sx, sy + 8], [sx - 5, sy + 2]], lin(sx - 4, sy - 4, sx + 3, sy + 7, [sc[i + 1], sc[i], sc[i - 1]])));
        path([[sx - 4, sy - 2], [sx + 3, sy - 2]], sc[Math.min(6, i + 2)]);
        line(sx, sy, sx, sy + 5, sc[Math.max(0, i - 1)]);
        px(sx - 3, sy, sc[Math.max(0, i - 1)]); px(sx + 3, sy, sc[Math.max(0, i - 1)]);
      }
      if (q < 0.3) head();
      const a = [122, 86], b = [lerp(152, 122, q), lerp(136, 150, q)], c = [lerp(92, 52, q), lerp(132, 102, q)];
      part(K, () => {
        for (let i = 0; i <= 44; i++) {
          const p = bez(a, b, c, i / 44), r = 15 - i * 0.24;
          oval(p[0], p[1], r, r, ball(p[0] - 3, p[1] - 4, r * 1.5, r * 1.5, sc));
        }
      });
      for (let i = 0; i <= 11; i++) {
        const p = bez(a, b, c, i / 12), n = bez(a, b, c, i / 12 + 0.04), r = 15 - i * 0.85;
        const dx = n[0] - p[0], dy = n[1] - p[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
        const P = (u, v) => [p[0] + ux * u - uy * v, p[1] + uy * u + ux * v];
        for (const [u0, v0] of [[0, 0], [-4, r * 0.62], [-4, -r * 0.62]]) {
          const s = r * 0.42;
          const lit = (P(u0, v0)[1] < p[1]) ? 4 : 3;
          part(sc[0], () => poly([P(u0 - s, v0 - s), P(u0 + s * 0.6, v0 - s), P(u0 + s * 1.6, v0), P(u0 + s * 0.6, v0 + s), P(u0 - s, v0 + s)], sc[lit]));
          line(...P(u0 - s, v0), ...P(u0 + s, v0), sc[lit + 2]);
        }
      }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 60) + 60) % 60);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pangolin_curl_ball_hi;
},
function(){
const peach_tart_slice_hi = (() => {
  // 瑞々しい白桃タルト　12fps・40コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const crust = pal("5a2c0c 8a4a16 b86c22 da9238 f0b456 fcd484 ffeab0"), cream = pal("d8a84c eec86c fce494 fff4be"),
      peach = pal("b83e3c dc5e4c f4826a fca486 ffc2a2 ffdcc0 fff0e0"), skin = pal("a01c38 d03c4c ee6a60"),
      leaf = pal("1a4a22 2c6e2c 4a9a38 7cc44c b8e678"), [K, W, plate] = pal("3a1808 ffffff b2bcd8");
    return function (t) {
      const T = [13, 86], L = [86, 32], R = [143, 76];
      oval(80, 128, 58, 9, (x, y) => (x + y) % 2 ? plate : 0);
      part(K, () => poly([T, R, [143, 110], [87, 135], [13, 108]], lin(20, 80, 100, 140, [crust[4], crust[3], crust[2]])));
      poly([[87, 101], R, [143, 110], [87, 135]], lin(90, 100, 140, 122, [crust[3], crust[2], crust[1]]));
      poly([T, [87, 101], R, [143, 93], [87, 117], [13, 93]], lin(20, 90, 140, 110, [cream[3], cream[2], cream[1], cream[0]]));
      path([[14, 96], [87, 120], [142, 96]], crust[5], 2);
      path([[14, 98], [87, 122], [142, 98]], crust[1]);
      for (let i = 0; i < 260; i++) {
        const x = 15 + hash(i, 1) * 125, y0 = x < 87 ? 99 + (x - 13) / 74 * 24 : 123 - (x - 87) / 56 * 24;
        const y = y0 + hash(i, 2) * 10;
        px(x, y, i % 3 === 0 ? crust[5] : i % 3 === 1 ? crust[1] : crust[4]);
      }
      for (let i = 0; i < 13; i++) {
        const x = 19 + i * 10, y0 = x < 87 ? 100 + (x - 13) / 74 * 24 : 124 - (x - 87) / 56 * 24;
        line(x, y0, x, y0 + 10, crust[x < 87 ? 5 : 3], 2); line(x + 2, y0 + 1, x + 2, y0 + 10, crust[x < 87 ? 2 : 0]);
      }
      for (let i = 0; i < 50; i++) { const x = 17 + hash(i, 5) * 120, y = (x < 87 ? 89 + (x - 13) / 74 * 22 : 111 - (x - 87) / 56 * 22) + hash(i, 6) * 4; px(x, y, i % 2 ? cream[3] : cream[0]); }
      part(K, () => poly([T, L, R, [87, 101]], lin(30, 50, 120, 100, [cream[3], cream[2], cream[1]])));
      for (let i = 0; i < 12; i++) {
        const p = bez([86, 32], [130, 38], [143, 77], i / 11);
        part(crust[0], () => oval(p[0] - 1, p[1], 7.5, 7, ball(p[0] - 4, p[1] - 4, 11, 10, crust)));
        path([[p[0] - 4, p[1] + 2], [p[0], p[1] + 4]], crust[1]); px(p[0] - 3, p[1] - 3, crust[6]); px(p[0] - 2, p[1] - 3, crust[6]);
      }
      const slice = (x, y, a, len, tint) => {
        const co = Math.cos(a), si = Math.sin(a);
        const P = (u, v) => [x + u * co + v * si, y + u * si - v * co];
        const out = [], inn = [];
        for (let i = 0; i <= 16; i++) {
          const u = -len + i * len / 8, k = 1 - (u / len) * (u / len);
          out.push(P(u, 15 * Math.pow(k, 0.8))); inn.push(P(u, 1.5 * k));
        }
        oval(x, y + 2, len, 4, cream[0]);
        part(peach[0], () => poly(out.concat(inn.slice().reverse()), (px0, py0) => {
          const v = ((px0 - x) * si - (py0 - y) * co) / 15, u = ((px0 - x) * co + (py0 - y) * si) / len;
          return ramp([peach[1], peach[2], peach[3], peach[4], peach[5], peach[5]], 1.02 - v * 0.9 - u * 0.22 + tint, px0, py0);
        }));
        path(out.slice(2, -2), skin[1], 2);
        path(out.slice(3, 8), skin[2]);
        for (let u = -len + 5; u < len - 4; u += 4) { const k = 1 - (u / len) * (u / len); path([P(u, 2.5 * k), P(u * 1.08, 7 * k)], peach[6]); }
        path([P(-len * 0.5, 9), P(-len * 0.1, 10.5), P(len * 0.25, 10)], W, 2);
        path([P(len * 0.45, 8), P(len * 0.6, 6)], peach[6]);
      };
      slice(89, 58, -0.15, 20, 0);
      slice(112, 73, 0.75, 20, -0.08);
      slice(64, 70, -0.6, 20, 0.04);
      slice(93, 88, 0.15, 23, -0.02);
      slice(43, 87, -0.25, 20, 0);
      const leafAt = (x, y, a) => {
        const co = Math.cos(a), si = Math.sin(a), P = (u, v) => [x + co * u - si * v, y + si * u + co * v];
        part(leaf[0], () => poly([P(-13, 0), P(-6, -5), P(3, -6), P(13, 0), P(4, 6), P(-5, 5)], lin(x - 8, y - 8, x + 8, y + 8, [leaf[4], leaf[3], leaf[2], leaf[1]])));
        line(...P(-12, 0), ...P(10, 0), leaf[4]);
        for (const u of [-5, 0, 5]) { line(...P(u, 0), ...P(u + 4, -3), leaf[1]); line(...P(u, 0), ...P(u + 4, 3), leaf[1]); }
      };
      leafAt(104, 50, -0.65); leafAt(122, 58, 0.4);
      part(K, () => oval(109, 62, 6.5, 6.5, ball(107, 59, 9, 9, [skin[0], skin[0], skin[1], skin[2], peach[3]])));
      rect(106, 58, 2, 2, W); px(109, 57, peach[5]);
      path([[109, 56], [111, 50], [115, 48]], crust[0]);
      const g = ((t + 4) % 40) / 24;
      if (g < 1) spark(30 + g * 98, 86 - Math.sin(g * Math.PI) * 28, 2 + Math.sin(g * Math.PI) * 9, W, peach[3]);
      spark(75, 65, pulse(t, 26, 30, 32, 38) * 9, W, crust[4]);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 40) + 40) % 40);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peach_tart_slice_hi;
},
function(){
const spinal_disc_hi = (() => {
  // 背骨のクッション軟骨　12fps・36コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const bone = pal("5a4024 8a6c42 b89a68 dac08e eedab0 fbeece fffaea"), disc = pal("0c3a6a 145a98 1c80c4 3aaae4 72d0f6 b0ecff e8fcff"),
      nerve = pal("8a5208 c48414 f0b42c ffd85c fff0a4"), [mus, musD] = pal("c4505c 8e2c40");
    return function (t) {
      const s = 2 * [0, 1, 2, 4, 5, 6, 6, 5, 3, 0, -2, -3, -2, -1, 1, 1, 0, 0][Math.floor(t / 2)];
      const cord = [[112, 10], [117, 30], [116, 52], [109, 78], [118, 104], [116, 126], [111, 146]];
      part(nerve[0], () => path(cord, lin(106, 0, 122, 0, [nerve[4], nerve[3], nerve[2], nerve[1]]), 11));
      for (let i = 0; i + 1 < cord.length; i++) { path([[cord[i][0] - 2, cord[i][1]], [cord[i + 1][0] - 2, cord[i + 1][1]]], nerve[4]); path([[cord[i][0] + 2, cord[i][1]], [cord[i + 1][0] + 2, cord[i + 1][1]]], nerve[1]); }
      const vert = (y, seed) => {
        const tex = base => (x, yy) => {
          const n = noise(x * 0.28 + seed, yy * 0.28);
          return ramp(bone, base(x, yy) + (n - 0.5) * 0.22, x, yy, 0.8);
        };
        part(bone[0], () => poly([[90, y + 12], [110, y + 8], [128, y + 6], [142, y + 13], [144, y + 24], [134, y + 30], [122, y + 25], [104, y + 29], [90, y + 32]], tex((x, yy) => 0.92 - (yy - y) / 46 - (x - 90) / 260)));
        part(bone[0], () => poly([[28, y], [50, y + 2], [76, y + 2], [98, y], [106, y + 4], [104, y + 9], [95, y + 14], [93, y + 22], [96, y + 29], [106, y + 36], [102, y + 42], [76, y + 40], [50, y + 40], [24, y + 42], [20, y + 36], [30, y + 29], [33, y + 21], [30, y + 13], [21, y + 7], [22, y + 3]], tex((x, yy) => 0.98 - (x - 24) / 150 - (yy - y) / 100)));
        path([[25, y + 3], [50, y + 5], [76, y + 5], [101, y + 3]], bone[6], 2);
        path([[25, y + 7], [52, y + 9], [76, y + 9], [100, y + 7]], bone[3]);
        path([[24, y + 37], [50, y + 35], [76, y + 35], [101, y + 37]], bone[2], 2);
        path([[26, y + 40], [50, y + 39], [76, y + 39], [100, y + 40]], bone[5]);
        for (let i = 0; i < 46; i++) {
          const x = 40 + Math.floor(hash(i, seed) * 48), yy = y + 11 + Math.floor(hash(seed, i) * 22);
          const r = hash(i, seed + 2) > 0.7 ? 2 : 1;
          oval(x, yy, r, r * 0.8, bone[2]); px(x, yy - r + 1, bone[1]); px(x + 1, yy + r, bone[6]);
        }
        path([[90, y + 13], [87, y + 22], [90, y + 31]], bone[2], 2);
        path([[96, y + 27], [110, y + 23], [132, y + 17]], bone[2]);
        path([[108, y + 11], [128, y + 9], [138, y + 14]], bone[6], 2);
      };
      const top = 16 + s;
      vert(99, 3);
      const dh = 99 - (top + 41), mid = top + 41 + dh / 2 - 0.5, w = 42 + (30 - dh) * 0.7;
      part(disc[0], () => rov(63, mid, w, dh / 2, 0, (x, y) => {
        const u = (x - 63) / w, v = (y - mid) / (dh / 2 + 0.1);
        const ring = Math.sin(Math.hypot(u, v * 0.9) * 17);
        return ramp(disc, 0.62 - u * 0.28 - v * 0.24 + ring * 0.11, x, y, 0.7);
      }));
      part(disc[1], () => rov(63, mid + 1, 18, Math.max(2, dh / 4), 0, ball(57, mid - dh / 8, 26, Math.max(3, dh / 3), [disc[2], disc[3], disc[4], disc[5], disc[6]])));
      path([[63 - w + 7, mid - dh * 0.18], [63 - w * 0.55, mid - dh * 0.34], [50, mid - dh * 0.4]], disc[6], 2);
      path([[76, mid + dh * 0.36], [63 + w * 0.62, mid + dh * 0.26], [63 + w - 7, mid + dh * 0.1]], disc[5]);
      oval(55, mid - 2, 3, 1.5, disc[6]); px(70, mid + 2, disc[6]);
      for (const sx of [-1, 1]) if (sx < 0) for (let k = 0; k < 4; k++) line(31 + k * 3, top + 40, 29 + k * 3, 101, k % 2 ? mus : musD);
      vert(top, 9);
      const m = pulse(t, 6, 10, 13, 18);
      if (m > 0.3) {
        const o = Math.round(m * 6);
        for (const dy of [-10, 0, 10]) { line(15 - o, mid + dy * 1.4, 22 - o, mid + dy * 0.7, disc[3], 3); line(15 - o, mid + dy * 1.4 - 1, 21 - o, mid + dy * 0.7 - 1, disc[5]); }
      }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinal_disc_hi;
}
]);
