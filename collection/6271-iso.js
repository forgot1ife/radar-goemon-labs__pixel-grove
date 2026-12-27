window.pixelBatch("6271-iso",[
function(){
const lantern_paper_workshop_iso = (() => {
  // 提灯職人の古い町家　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [RF1, RF2, RF3, WD1, WD2, WD3, PL, PL2, G1, G2, G3, R1, R2, R3, ST1, ST2] = pal("7d88ac 565576 39385a c49570 8d5a3a 5a3430 f4e6c8 d8c49c fff2a0 ffcf6a ff9c32 ff8980 e83a40 a01c30 a9a4b8 7d7a94");
  OX = 41; OY = 42;
  const quad = (a, b, c, d) => poly(...at(...a), ...at(...b), ...at(...c), ...at(...d));
  const house = grab(() => {
    prism(-2, -2, -4, 32, 34, 4, ST1, ST2, RF2);
    prism(0, 0, 0, 28, 30, 26, PL, PL, PL2);
    for (const [u, v] of [[0, 30], [28, 30], [28, 0]]) line([...at(u, v, 0), ...at(u, v, 25)], 1.3, WD2);
    face([[28, 0, 26], [28, 30, 26], [28, 15.5, 39]], PL2);
    line([...at(28, 2, 26), ...at(28, 28, 26)], .8, WD2);
    face([[28, 9, 7], [28, 22, 7], [28, 22, 18], [28, 9, 18]], G3);
    for (const v of [13, 18]) line([...at(28, v, 8), ...at(28, v, 17)], .5, WD3);
    line([...at(28, 10, 12.5), ...at(28, 21, 12.5)], .5, WD3);
    face([[-2, 15.5, 40], [30, 15.5, 40], [30, -2, 25], [-2, -2, 25]], RF3);
    draw(quad([-2, 15.5, 40], [30, 15.5, 40], [30, 33, 24], [-2, 33, 24]), (x, y) => {
      const v = (y - OY - (x - OX) / 2 + 54.2) / 1.91, u = x - OX + v;
      return ((Math.floor(u) % 6) + 6) % 6 < 1 ? RF3 : ((Math.floor(v) % 5) + 5) % 5 === 0 ? RF2 : RF1;
    }, K);
    face([[-2, 33, 24], [30, 33, 24], [30, 33, 21], [-2, 33, 21]], WD1);
    draw(cap(...at(-2, 15.5, 40), ...at(30, 15.5, 40), 1.7), RF2, K);
  });
  function lantern(x0, y0, red, k, t) {
    const dx = Math.round(wave(t, 24, k * .9) * 2), x = x0 + dx, y = y0 + 9;
    line([x0, y0, x, y - 5], .5, K);
    draw(ell(x, y, 4.4, 6), (i, j) => {
      const d = i - x;
      if ((j - y + 9) % 3 === 0) return red ? R3 : PL2;
      return d < -2 ? (red ? R1 : W) : d > 2 ? (red ? R3 : G2) : red ? (Math.abs(j - y) < 3 ? G3 : R2) : (Math.abs(j - y) < 3 ? G1 : W);
    }, K);
    draw(box(x - 3, y - 7, 7, 3), WD3, K);
    draw(box(x - 3, y + 5, 7, 3), WD3, K);
    line([x, y + 8, x + Math.round(dx * .5), y + 11], .6, red ? R2 : G3);
  }
  function paint(t) {
    blit(house);
    const flick = t % 12 < 3 ? G2 : G1;
    draw(quad([6, 30, 0], [22, 30, 0], [22, 30, 19], [6, 30, 19]), (x, y) => (x - 25) ** 2 + (y - 60) ** 2 < 40 ? flick : G2, K);
    for (const u of [10, 14, 18]) line([...at(u, 30, 1), ...at(u, 30, 18)], .5, WD2);
    for (const z of [6, 12]) line([...at(7, 30, z), ...at(21, 30, z)], .5, WD2);
    [[2, 33], [14, 33], [26, 33], [30, 22], [30, 5]].forEach(([u, v], k) => {
      const [x, y] = at(u, v, 21);
      lantern(x, y, k % 2 === 0, k, t);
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
return lantern_paper_workshop_iso;
},
function(){
const herbalist_bandolier_iso = (() => {
  // 薬草師の斜め掛け革帯　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 32;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [L1, L2, L3, B1, B2, H1, H2, H3, H4, G1, G2, G3, G4, C1] = pal("c88a54 9a5a34 643420 ffd86a c8902a b8c070 8a9448 5a6434 b88a4a d8ffe8 74e0a0 2faa6a 176a50 e8b878");
  OX = 40; OY = 50;
  const zt = u => 30 - (u + 24) * 20 / 48;
  const strap = grab(() => {
    face([[-24, -4, zt(-24)], [24, -4, zt(24)], [24, 4, zt(24)], [-24, 4, zt(-24)]], L1);
    face([[-24, 4, zt(-24)], [24, 4, zt(24)], [24, 4, zt(24) - 8], [-24, 4, zt(-24) - 8]], L2);
    face([[24, -4, zt(24)], [24, 4, zt(24)], [24, 4, zt(24) - 8], [24, -4, zt(24) - 8]], L3);
    for (let u = -21; u < 22; u += 5) {
      line([...at(u, 4, zt(u) - 2), ...at(u + 2, 4, zt(u + 2) - 2)], .5, C1);
      line([...at(u, 4, zt(u) - 6), ...at(u + 2, 4, zt(u + 2) - 6)], .5, L3);
    }
    const [bx, by] = at(-20, 4, zt(-20) - 4);
    draw(box(bx - 5, by - 5, 11, 11, 2), B2, K);
    draw(box(bx - 2, by - 2, 5, 5), L3, K);
    line([bx - 2, by, bx + 4, by], .5, B1);
  });
  function herb(x, y, dx, alt) {
    const c = alt ? [H4, C1, H3] : [H1, G2, H3];
    line([x, y, x + dx * .4, y + 4], .9, L3);
    [[-5, 13, 0], [5, 13, 2], [-3, 16, 1], [3, 16, 0], [0, 17, 1]].forEach(([ox, oy, i]) => {
      draw(cap(x + dx * .4, y + 5, x + dx + ox, y + oy, 2.6), c[i], K);
      line([x + dx * .4, y + 6, x + dx + ox, y + oy], .5, c[2]);
    });
    draw(box(x + Math.round(dx * .4) - 3, y + 4, 7, 3), B2, K);
  }
  function vial(x, y, dx, t) {
    line([x, y, x + dx * .4, y + 3], 1.2, L3);
    const cx = Math.round(x + dx);
    drum(cx, y + 6, 3, 3, C1, C1);
    drum(cx, y + 15, 6, 9, G1, bands(cx, 6, G2, G3, G4));
    drum(cx, y + 6, 3, 2, C1, C1);
    line([cx - 4, y + 10, cx - 4, y + 15], .5, W);
    px(cx + ((t >> 2) % 3), y + 15 - (t % 16) / 3, G1);
  }
  function paint(t) {
    blit(strap);
    const s = k => wave(t, 16, k * 1.4) * 2;
    [-13, -3, 8, 18].forEach((u, k) => {
      const [x, y] = at(u, 4, zt(u) - 6);
      if (k % 2) vial(x, y, s(k), t + k * 4); else herb(x, y, s(k), k === 2);
    });
    if (t % 16 < 6) spark(30 + Math.round(s(1)), 40, t % 16 < 2 || t % 16 > 3 ? 2 : 3, W, G3);
    if (t % 16 >= 8 && t % 16 < 14) spark(62 + Math.round(s(3)), 56, 2, W, G3);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herbalist_bandolier_iso;
},
function(){
const floating_lotus_bud_iso = (() => {
  // 開く前の桃色蓮のつぼみ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 48;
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
  const K = col("#251728");
  const W = col("#fffefd");
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  const ring = (cx, cy, rx, ry, th = 1) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [L1, L2, L3, L4, P1, P2, P3, P4, Y1, Y2, WA1, WA2, WA3, ST1, ST2, ST3] = pal("8ae07a 45b866 24884e 135a40 fff0f6 ffc4da ff86b4 d94a86 fff6a8 ffd23a bfe8ff 6fbcec 3a7cc0 a9b4d4 7d88ac 565576");
  const CX = 40, CY = 51;
  const basin = grab(() => {
    drum(CX, CY + 8, 34, 8, ST1, bands(CX, 34, ST2, ST2, ST3));
    draw(ell(CX, CY, 31, 15), WA2, WA3);
    draw(clip(ring(CX, CY + 1, 30, 14.5, 2), box(0, 0, 80, CY - 4)), WA3);
  });
  function pad(x, y, rx, notch) {
    const ry = rx / 2;
    const shape = cut(ell(x, y, rx, ry), poly(x, y, x + Math.cos(notch - .3) * rx * 1.6, y + Math.sin(notch - .3) * ry * 1.6, x + Math.cos(notch + .3) * rx * 1.6, y + Math.sin(notch + .3) * ry * 1.6));
    blit(grab(() => draw(shape, L4)), 0, 2);
    draw(shape, (i, j) => (i - x) / rx + (j - y) / ry < -.55 ? L1 : (j - y) / ry > .4 ? L3 : L2, K);
    for (let k = 0; k < 5; k++) {
      const a = notch + .9 + k * 1.1;
      line([x, y, x + Math.cos(a) * rx * .7, y + Math.sin(a) * ry * .7], .5, L1);
    }
  }
  function petal(bx, by, tx, ty, wd, fill, hi) {
    const mx = (bx + tx) / 2, my = (by + ty) / 2, dx = tx - bx, dy = ty - by, n = Math.hypot(dx, dy);
    const nx = -dy / n * wd, ny = dx / n * wd;
    draw(poly(bx - 2, by, mx + nx - dx * .08, my + ny - dy * .08, mx + nx * .7 + dx * .25, my + ny * .7 + dy * .25, tx, ty,
      mx - nx * .7 + dx * .25, my - ny * .7 + dy * .25, mx - nx - dx * .08, my - ny - dy * .08, bx + 2, by), fill, K);
    line([mx - nx * .35, my - ny * .35, bx + dx * .82, by + dy * .82], .6, hi);
  }
  function paint(t) {
    const o = ease(t, 8, 22) - ease(t, 32, 44);
    blit(basin);
    for (let k = 0; k < 2; k++) {
      const p = (t / 24 + k / 2) % 1;
      draw(clip(ring(CX, CY + 4, 14 + p * 16, 6 + p * 7, 1.5), ell(CX, CY, 30, 14)), p < .5 ? WA1 : WA3);
    }
    pad(54, 47, 13, .7);
    pad(24, 55, 14, -.4);
    pad(52, 59, 11, 3.6);
    line([40, 56, 37, 46, 40, 36], 1.8, K);
    line([40, 56, 37, 46, 40, 36], .9, L2);
    petal(40, 37, 40 - o, 9, 9, P3, P2);
    petal(39, 38, 27 - o * 3, 17 + o * 2, 7, P3, P2);
    petal(41, 38, 53 + o * 3, 17 + o * 2, 7, P4, P3);
    petal(38, 39, 34 - o * 2, 13 + o, 7, P2, P1);
    petal(42, 39, 47 + o * 2, 14 + o, 7, P3, P2);
    petal(40, 40, 40, 18 + o * 2, 7.5, (x, y) => y < 24 ? P3 : y > 33 ? P1 : P2, W);
    if (o > .5) { draw(ell(37, 13, 1), Y2); draw(ell(43, 12, 1), Y1); }
    const g = wave(t, 24);
    spark(62, 18, g > .4 ? 3 : 2, W, Y2);
    spark(16, 30, g < -.4 ? 3 : 1, W, Y2);
    spark(64, 33, o > .7 ? 2 : 1, W, P3);
    spark(18, 14, g > 0 ? 2 : 1, Y1, Y2);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_lotus_bud_iso;
},
function(){
const weavers_wooden_shuttle_iso = (() => {
  // 機織りの舟形シャトル　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 32;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }
  function curve(n, fn) {
    const p = [];
    for (let i = 0; i <= n; i++) p.push(...fn(i / n));
    return p;
  }

  const [W1, W2, W3, W4, R1, R2, R3, M1, M2, TH, TH2] = pal("f7d595 e0a056 a8682e 6a3a20 ff8980 e83248 98183a dfe8f8 8893b6 d8c49c b39a74");
  OX = 40; OY = 41;
  function paint(t) {
    const o = 3 * wave(t), dir = Math.cos(t / T * Math.PI * 2) > 0 ? -1 : 1;
    const slab = (list, z, c) => face(list.map(([u, v]) => [u + o, v, z]), c);
    for (let u = -20; u <= 20; u += 8) line([...at(u, -14, -7), ...at(u, 14, -7)], .6, (u + 20) % 16 ? TH : TH2);
    const wall = (a, b, c) => face([[a[0] + o, a[1], 0], [b[0] + o, b[1], 0], [b[0] + o, b[1], 8], [a[0] + o, a[1], 8]], c);
    const hull = [[-32, 0], [-20, -10], [20, -10], [32, 0], [20, 10], [-20, 10]];
    wall(hull[3], hull[2], W4);
    wall(hull[0], hull[5], W3);
    wall(hull[5], hull[4], W3);
    wall(hull[4], hull[3], W4);
    slab(hull, 8, (x, y) => y - (x - OX) / 2 < OY - 14 ? W1 : W2);
    slab([[-18, 0], [-13, -6], [13, -6], [18, 0], [13, 6], [-13, 6]], 8, W4);
    const [ax, ay] = at(-10 + o, 0, 10), [bx, by] = at(10 + o, 0, 10);
    draw(cap(ax, ay, bx, by, 4.5), (x, y) => {
      const along = (x - ax) * 2 + (y - ay), across = (y - ay) - (x - ax) / 2;
      return ((Math.floor(along / 2 + (t >> 1)) % 4) + 4) % 4 === 0 ? R3 : across < -1.5 ? R1 : R2;
    }, K);
    draw(ell(ax - 1, ay, 2, 3), M1, K);
    draw(ell(bx + 1, by + 1, 2, 3), M1, K);
    slab([[-32, 0], [-25, -6], [-25, 6]], 8.5, M2);
    slab([[32, 0], [25, -6], [25, 6]], 8.5, M1);
    line([...at(-18 + o, -8.5, 8), ...at(12 + o, -8.5, 8)], .5, W);
    line([...at(-19 + o, 10, 4), ...at(18 + o, 10, 4)], .5, W2);
    const [sx, sy] = at(-13 + o, 10, 4);
    const thread = curve(20, q => [sx + (15 - sx) * q, sy + (62 - sy) * q + Math.sin(q * 9 - t * Math.PI / 8) * 2.5 * q]);
    line(thread, 1.3, R3);
    line(thread, .5, R2);
    drum(15, 68, 6, 8, W1, bands(15, 6, R1, R2, R3));
    drum(15, 61, 3, 2, W2, W3);
    for (const k of [0, 1, 2]) {
      const u = o - dir * (26 + (k === 1 ? 3 : 0)), v = 14 + k * 3;
      const [x, y] = at(u, v - 2, 12 - k * 4);
      if (x > 8 && x < 72) line([x, y, x - dir * 7, y - dir * 3.5], .6, M2);
    }
    if (t % 16 < 6) spark(...at(26 + o, -2, 13), t % 16 < 2 ? 1 : 2, W, W2);
  }

  return function(frame = 0) {
    const t = ((frame % T) + T) % T;
    buf.fill(0);
    paint(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weavers_wooden_shuttle_iso;
},
function(){
const mushroom_lantern_imp_iso = (() => {
  // 光る傘の小鬼マッシュ　12fps・32コマ
  const canvas = document.createElement("canvas");
  const S = 80, T = 32;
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
  const K = col("#251728");
  const W = col("#fffefd");
  let OX = S / 2, OY = S / 2;
  const at = (u, v, z = 0) => [OX + u - v, OY + (u + v) / 2 - z];
  function face(list, c, edge = K) { draw(poly(...list.flatMap(p => at(p[0], p[1], p[2]))), c, edge); }
  function prism(u, v, z, du, dv, dz, top, left, right, edge) {
    const a = u + du, b = v + dv, h = z + dz;
    face([[u, b, z], [a, b, z], [a, b, h], [u, b, h]], left, edge);
    face([[a, v, z], [a, b, z], [a, b, h], [a, v, h]], right, edge);
    face([[u, v, h], [a, v, h], [a, b, h], [u, b, h]], top, edge);
  }
  function drum(cx, cy, r, h, top, side, edge = K) {
    draw(join(ell(cx, cy, r, r / 2), box(cx - r, cy - h, r * 2 + 1, h + 1), ell(cx, cy - h, r, r / 2)), side, edge);
    draw(ell(cx, cy - h, r, r / 2), top, edge);
  }
  const bands = (cx, r, a, b, c) => x => x < cx - r * .38 ? a : x < cx + r * .34 ? b : c;
  const ring = (cx, cy, rx, ry, th = 1) => cut(ell(cx, cy, rx, ry), ell(cx, cy, rx - th, ry - th));
  function line(p, r, c) {
    for (let i = 0; i + 3 < p.length; i += 2) draw(cap(p[i], p[i + 1], p[i + 2], p[i + 3], r), c);
  }

  const [B1, B2, B3, B4, B5, G1, G2, G3, T1, T2, T3, Y, P] = pal("d8ffff 7ad8ff 3098f0 1c60c0 163c80 c4ee8a 8ccc58 588c40 b87c4a 8d5a3a 5a3430 ffe05a ff8aa0");
  OX = 40; OY = 54;
  const tile = grab(() => {
    prism(-15, -15, -6, 30, 30, 6, G2, T2, T3);
    for (let k = 1; k < 30; k += 5) {
      const [x, y] = at(-15 + k, 15, 0); draw(cap(x, y, x, y + 1 + hash(k, 2) * 2, 1), G2);
      const [x2, y2] = at(15, -15 + k, 0); draw(cap(x2, y2, x2, y2 + 1 + hash(k, 5) * 2, 1), G3);
    }
    for (const [u, v] of [[-9, 9], [10, -8], [11, 9]]) { const [x, y] = at(u, v, 0); line([x - 2, y - 2, x, y, x + 2, y - 3], .5, G1); }
  });
  function paint(t) {
    blit(tile);
    const q = (t % 16) / 16, dy = -Math.round(4 * Math.sin(q * Math.PI));
    const land = q < .1 || q > .9, s = land ? 1.04 : q > .3 && q < .7 ? .97 : 1;
    const y = v => v + dy + (land ? 1 : 0);
    draw(ell(40, 60, 14 + dy, 6 + dy * .4), G3);
    draw(ell(34, y(61), 5, 3), T2, K);
    draw(ell(47, y(61), 5, 3), T2, K);
    draw(poly(65, y(36), 52, y(40), 51, y(49)), G3, K);
    draw(poly(15, y(36), 28, y(40), 29, y(49)), G2, K);
    drum(40, y(56), 13, 20, G2, bands(40, 13, G1, G2, G3));
    const wig = land ? 1 : -1;
    draw(cap(29, y(52), 20, y(53) + wig * 2, 2.6), G2, K);
    draw(cap(51, y(52), 60, y(53) - wig * 2, 2.6), G3, K);
    const blink = t % 32 === 21 || t % 32 === 22;
    for (const x of [34, 47]) {
      if (blink) line([x - 3, y(48), x + 3, y(48)], .8, K);
      else {
        draw(ell(x, y(48), 4.2, 4.4), Y, K);
        draw(ell(x + 1, y(49), 2.1, 2.6), K);
        px(x, y(47), W); px(x + 1, y(47), W);
      }
    }
    line([38, y(55), 41, y(56), 44, y(55)], .7, K);
    px(39, y(56), W);
    draw(ell(29, y(53), 2, 1.2), P);
    draw(ell(52, y(53), 2, 1.2), P);
    const cy = y(31), rx = 26 * s;
    if (wave(t, 16) > 0) draw(cut(ell(40, y(27), rx + 3, 19), ell(40, y(27), rx + 1, 17)), (i, j) => (i + j) & 1 && j < cy - 6 ? B2 : buf[j * S + i]);
    draw(ell(40, cy + 1, rx - 2, 8), (i, j) => i % 4 === 0 ? B5 : B4, K);
    draw(join(clip(ell(40, cy, rx, 20), box(0, cy - 22, 80, 22)), ell(40, cy, rx, 7)), (i, j) => {
      const a = (i - 40) / rx, b = (j - cy) / 21;
      return a * .7 + b > -.05 ? B4 : a * .8 + b < -.95 ? B2 : B3;
    }, K);
    draw(clip(ring(40, cy, rx, 7, 1.6), box(0, cy + 1, 80, 12)), B5);
    for (const [x, v, r] of [[24, 21, 4], [43, 16, 3.6], [55, 24, 3.8], [36, 30, 2.4], [18, 30, 1.8]]) {
      draw(ell(40 + (x - 40) * s, y(v), r, r * .7), wave(t, 16) > 0 ? B1 : B2);
    }
    line([27, y(17), 34, y(13)], .9, W);
    for (let k = 0; k < 4; k++) {
      const p = (t / 32 + k / 4) % 1;
      spark([10, 69, 15, 64][k], 52 - p * 30, p < .25 || p > .75 ? 1 : 2, B1, B3);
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
return mushroom_lantern_imp_iso;
},
function(){
const tea_master_whisking_iso = (() => {
  // 抹茶を点てる茶人　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, skin, skinD, hair, hairL, robe, robeD, robeL, white, obi, bowl, bowlL, tea, teaL, foam, wood, woodD, pink, mat, matD, matL, heri, heriD] =
      pal("251728 ffd3ad dd9a78 45404f 736d80 5c7a5e 3c5446 82a27c fff8e8 b9903f 2b2531 5e5566 5fae2e 93d442 d6f57a e6bd72 a8763a f08a80 d8cc86 a89a58 ece4a8 3c6a58 254438");
    return function (t) {
      const s = Math.round(wav(t, 8) * 2);
      part(K, () => slab(40, 38, 0, 0, 0, 32, 32, 4,
        (a, b) => (a < 4 || a > 28) ? ((a + b) % 4 ? heri : robeL) : (b % 3 === 0 ? matD : (a * 7 + b * 3) % 11 < 2 ? matL : mat),
        (u) => (u < 4 || u > 28) ? heriD : matD, heriD));
      part(K, () => poly([[30, 29], [47, 28], [55, 35], [61, 50], [42, 58], [19, 49], [24, 36]], robe));
      poly([[30, 29], [34, 29], [28, 53], [19, 49], [24, 36]], robeL);
      poly([[47, 28], [55, 35], [61, 50], [45, 57], [49, 42]], robeD);
      poly([[31, 29], [38, 39], [46, 28], [43, 28], [38, 34], [34, 29]], white);
      line(38, 39, 33, 48, robeD);
      line(27, 43, 40, 46, obi, 2); line(40, 46, 54, 40, obi, 2);
      part(K, () => { oval(41, 18, 12, 11, hair); oval(44, 7, 4, 3, hair); });
      part(K, () => {
        oval(38, 21, 10, 8, skin);
        poly([[28, 20], [30, 13], [39, 10], [47, 14], [49, 24], [45, 19], [40, 16], [34, 17]], hair);
      });
      line(34, 10, 39, 9, hairL, 2); line(47, 12, 50, 18, hairL);
      path([[31, 21], [33, 22], [35, 21]], K);
      path([[40, 22], [42, 23], [44, 22]], K);
      rect(29, 24, 3, 2, pink); rect(44, 25, 3, 2, pink);
      path([[35, 26], [37, 27], [39, 26]], skinD);
      // 茶碗
      part(K, () => {
        drum(38, 47, 13, 6, null, tube(38, 13, [bowl, bowl, bowlL]));
        oval(38, 47, 13, 6, bowlL);
      });
      oval(38, 47, 11, 5, bowl);
      oval(38, 48, 10, 4, tea);
      oval(38 - s, 49, 5, 1.5, teaL);
      const n = 4 + Math.floor(t / 4);
      for (let i = 0; i < Math.min(n, 13); i++) {
        const a = i * 2.4, r = 2 + (i * 5) % 7;
        const bx = 38 + Math.cos(a) * r, by = 48 + Math.sin(a) * r * 0.4;
        oval(bx, by, 1.3, 1, foam);
        px(bx - 1, by - 1, white);
      }
      // 茶せんと右手
      const x = 39 + s;
      part(K, () => {
        line(x + 5, 35, x + 1, 40, wood, 3);
        for (let i = -2; i <= 2; i++) line(x, 41, x + i * 2 - s / 2, 47 + (i % 2 ? 1 : 0), i % 2 ? woodD : wood);
      });
      line(x - 2, 41, x + 2, 42, K);
      part(K, () => {
        poly([[52, 33], [59, 40], [56, 46], [x + 9, 38]], robe);
        oval(x + 7, 35, 4, 3.5, skin);
      });
      px(x + 5, 36, skinD); px(x + 7, 37, skinD);
      part(K, () => { oval(25, 52, 4, 3.5, skin); poly([[21, 42], [27, 48], [24, 55], [18, 49]], robeL); });
      px(26, 51, skinD); px(27, 53, skinD);
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24) % 48) / 48, y = 42 - q * 20;
        if (q < 0.8) for (let k = 0; k < 4; k++) px(17 + j * 5 + Math.round(wav(k + t / 3, 8) * 2), y - k, white);
      }
      rim(K);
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
return tea_master_whisking_iso;
},
function(){
const qr_scan_frame_iso = (() => {
  // 読み取り枠のスキャン線　12fps・36コマ // w3-s4
  const size = 80, pad = 0;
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, blue, blueL, blueD, cyan, cyanL, white, navy, navyL, lit, card, cardD] =
      pal("251728 1f6fe0 6fbcff 14469a 27e6f5 b8fbff ffffff 2f3566 59609c 1796b8 f4f6fc b9c2dc");
    const cells = ["#######.#.###", "#.....#..##..", "#.###.#.#.#.#", "#.###.#...##.", "#.....#.##..#", "#######.#.#.#",
      "........##...", "#.##.##..#.##", ".#..#...##.#.", "#######..#..#", "#.....#.##.#.", "#.###.#..#.##", "#######.##..#"];
    return function (t) {
      const q = t < 18 ? ease(t / 18) : ease((36 - t) / 18);
      const zb = Math.round(37 - q * 32), dir = t < 18 ? 1 : -1;
      const ox = 24, oy = 47;
      part(K, () => slab(ox, oy, 0, 0, 0, 42, 4, 42, card, (u, z) => {
        const i = Math.floor((u - 2) / 3), j = 12 - Math.floor((z - 2) / 3);
        if (i >= 0 && i < 13 && j >= 0 && j < 13 && cells[j][i] === "#") return Math.abs(z - zb) < 5 ? lit : (i + j) % 5 === 0 ? navyL : navy;
        const k = (z - zb) * dir;
        if (k > 2 && k < 10 && u > 0 && (u + z) % (k < 6 ? 2 : 4) === 0) return k < 6 ? cyan : cyanL;
        return card;
      }, cardD));
      for (const [u, z, su, sz] of [[-1, 0, 1, 1], [42, 0, -1, 1], [-1, 42, 1, -1], [42, 42, -1, -1]]) {
        part(K, () => {
          slab(ox, oy, su > 0 ? u : u - 3, 4, sz > 0 ? z : z - 12, 4, 3, 13, blueL, blue, blueD);
          slab(ox, oy, su > 0 ? u : u - 11, 4, sz > 0 ? z : z - 3, 12, 3, 4, blueL, blue, blueD);
        });
      }
      part(K, () => slab(ox, oy, -4, 4, zb - 1, 48, 3, 3, white, (u, k) => k === 1 ? white : cyan, cyanL));
      const g1 = pulse(t, -1, 1, 3, 8) + pulse(t, 35, 37, 39, 44);
      const g2 = pulse(t, 16, 19, 21, 27);
      for (const [u, z, g] of [[2, 40, g1], [40, 40, g1], [2, 3, g2], [40, 3, g2]]) {
        if (g <= 0) continue;
        const p = ip(ox, oy, u, 7, z);
        spark(p[0], p[1], g * 4, white, blueD);
      }
      rim(K);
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
return qr_scan_frame_iso;
},
function(){
const pangolin_curl_ball_iso = (() => {
  // 丸くなる鱗のセンザンコウ　12fps・60コマ // w3-s4
  const size = 80, pad = 0;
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, br, brL, brD, brH, face, faceD, white, pink, claw, soil, soilD, soilDD, grass] =
      pal("251728 a5693a c9904f 74452b e8bd74 f0c9a0 cf9a78 ffffff e88888 fff0cc d9c084 a8884c 745c32 7cb84c");
    return function (t) {
      const q = ease(pulse(t, 14, 25, 40, 51));
      const bob = q > 0.95 ? Math.round(wav(t, 8)) : 0;
      const cx = lerp(43, 40, q), cy = lerp(36, 37, q) - bob, rx = lerp(19, 22, q), ry = lerp(17, 21, q);
      const hxp = lerp(22, 33, q), hyp = lerp(45, 45, q);
      part(K, () => slab(40, 40, 0, 0, 0, 30, 30, 4,
        (a, b) => (a * 7 + b * 13) % 37 === 0 ? grass : (a * 3 + b * 5) % 17 === 0 ? soilD : soil,
        (u, k) => k === 3 ? grass : soilD, (v, k) => k === 3 ? grass : soilDD));
      const head = () => {
        part(K, () => {
          rov(hxp + 1, hyp, 10, 8, -0.45, face);
          poly([[hxp - 6, hyp - 2], [hxp - 13, hyp + 8], [hxp - 10, hyp + 11], [hxp + 2, hyp + 7]], face);
          rov(hxp + 8, hyp - 7, 3, 4, 0.5, brL);
        });
        part(K, () => rov(hxp + 3, hyp - 5, 8, 4.5, -0.45, br));
        line(hxp - 1, hyp - 6, hxp + 6, hyp - 9, brL);
        px(hxp + 8, hyp - 7, pink);
        const blink = t > 55 && t < 58;
        if (blink) line(hxp - 4, hyp + 2, hxp - 1, hyp + 1, K);
        else { rect(hxp - 4, hyp, 3, 4, K); px(hxp - 4, hyp, white); }
        rect(hxp - 13, hyp + 8, 3, 3, K);
        rect(hxp + 2, hyp + 3, 3, 2, pink);
        line(hxp - 8, hyp + 9, hxp - 3, hyp + 7, faceD);
      };
      if (q < 0.3) {
        part(K, () => { rov(33, 55, 5, 6, 0.3, brD); rov(52, 56, 5, 7, -0.2, brD); });
        for (let i = 0; i < 3; i++) { line(29 + i * 3, 60, 28 + i * 3, 62, claw); line(49 + i * 3, 62, 48 + i * 3, 64, claw); }
      }
      if (q >= 0.3) head();
      part(K, () => oval(cx, cy, rx, ry, ball(cx, cy, rx + 2, ry + 2, [brD, br, br, brL], 0.5)));
      for (let r = -1; r < 10; r++) for (let c = -1; c < 8; c++) {
        const sx = cx - rx + c * 7 + (r & 1) * 3.5 + 2;
        const sy = cy - ry + r * 5 + 3 + (sx - cx) * 0.3;
        const u = (sx - cx) / rx, v = (sy - cy) / ry;
        if (u * u + v * v > 0.8) continue;
        const light = -u - v > 0.3, dark = u + v > 0.45;
        poly([[sx - 3, sy - 3], [sx + 3, sy - 1], [sx + 2, sy + 2], [sx - 1, sy + 3], [sx - 3, sy + 1]], light ? brL : dark ? brD : br);
        path([[sx - 4, sy - 1], [sx - 3, sy + 2], [sx - 1, sy + 4], [sx + 2, sy + 3], [sx + 4, sy]], K);
        line(sx - 2, sy - 3, sx + 1, sy - 2, light ? brH : dark ? br : brL);
      }
      if (q < 0.3) head();
      const a = [57, 40], bb = [lerp(70, 56, q), lerp(60, 70, q)], c = [lerp(45, 25, q), lerp(62, 49, q)];
      part(K, () => {
        for (let i = 0; i <= 20; i++) {
          const p = bez(a, bb, c, i / 20), r = 6.5 - i * 0.21;
          oval(p[0], p[1], r, r * 0.9, br);
        }
      });
      for (let i = 1; i <= 8; i++) {
        const p = bez(a, bb, c, i / 9), r = 6 - i * 0.45;
        path([[p[0] - r + 1, p[1] - 2], [p[0], p[1] + r - 2], [p[0] + r - 1, p[1] - 2]], brD);
        line(p[0] - 1, p[1] - r + 1, p[0] + 1, p[1] - r + 1, brH);
      }
      rim(K);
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
return pangolin_curl_ball_iso;
},
function(){
const peach_tart_slice_iso = (() => {
  // 瑞々しい白桃タルト　12fps・40コマ // w3-s4
  const size = 80, pad = 0;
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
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
  const TAU = Math.PI * 2;
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function prism(ox, oy, base, z0, h, ct, cl, cr) {
    let area = 0;
    for (let i = 0; i < base.length; i++) { const p = base[i], q = base[(i + 1) % base.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const faces = [];
    for (let i = 0; i < base.length; i++) {
      const p = base[i], q = base[(i + 1) % base.length];
      const s = area < 0 ? -1 : 1, nx = (q[1] - p[1]) * s, ny = (p[0] - q[0]) * s;
      if (nx + ny > 0.001) faces.push([p, q, ny >= nx ? cl : cr, p[0] + p[1] + q[0] + q[1]]);
    }
    faces.sort((a, b) => a[3] - b[3]);
    for (const [p, q, c] of faces) ipoly(ox, oy, [[p[0], p[1], z0 + h], [q[0], q[1], z0 + h], [q[0], q[1], z0], [p[0], p[1], z0]], c);
    if (ct) ipoly(ox, oy, base.map(p => [p[0], p[1], z0 + h]), ct);
  }
  const scene = (function () {
    const [K, crust, crustL, crustD, cream, creamD, glaze, peach, peachL, peachD, rose, white, leaf, leafD, plate, plateD] =
      pal("251728 d6913c f4bd62 9d5a24 ffe9a8 edc468 ffcf6e ffb08c ffd9bd f77a68 e85a62 ffffff 6cc04a 33803a eef2fc b4bede");
    const ox = 46, oy = 26;
    const arcPt = (i, n, R) => { const th = (-75 + i / n * 60) * Math.PI / 180; return [Math.cos(th) * R, 38 + Math.sin(th) * R]; };
    const fp = [[0, 38]];
    for (let i = 0; i <= 8; i++) fp.push(arcPt(i, 8, 39));
    return function (t) {
      part(K, () => drum(40, 46, 33, 3, plate, tube(40, 33, [plateD, plateD, white])));
      arc(40, 46, 28, 14, 0, TAU, plateD);
      arc(40, 46, 30, 15, 2.6, 4.4, white);
      part(K, () => {
        prism(ox, oy, fp, 0, 8, null, crust, crustD);
        prism(ox, oy, fp, 8, 4, glaze, cream, creamD);
      });
      const end = fp[fp.length - 1];
      for (let i = 1; i < 10; i++) {
        const a = lerp(0, end[0], i / 10), b = lerp(38, end[1], i / 10);
        iline(ox, oy, [a, b, 1], [a, b, 7], crustL);
        iline(ox, oy, [a + 1, b, 1], [a + 1, b, 6], crustD);
      }
      iline(ox, oy, [0, 38, 8], [end[0], end[1], 8], creamD);
      part(K, () => {
        for (let i = 0; i <= 8; i++) {
          const p = arcPt(i, 8, 38), s = ip(ox, oy, p[0], p[1], 14);
          oval(s[0], s[1], 3.5, 3.5, ball(s[0], s[1], 4.5, 4.5, [crustD, crust, crustL, cream], 0.4));
        }
      });
      const slice = (ca, cb, ang, len) => {
        const co = Math.cos(ang), si = Math.sin(ang), out = [], inn = [];
        for (let i = 0; i <= 10; i++) {
          const u = -len + i * len / 5, k = 1 - (u / len) * (u / len);
          out.push([ca + u * co + 7 * k * si, cb + u * si - 7 * k * co]);
          inn.push([ca + u * co + 1 * k * si, cb + u * si - 1 * k * co]);
        }
        const at = (list, z) => list.map(p => ip(ox, oy, p[0], p[1], z));
        part(K, () => { poly(at(out, 13).concat(at(inn, 13).reverse()), peachD); poly(at(out, 15).concat(at(inn, 15).reverse()), peach); });
        path(at(out, 15), peachD);
        path(at(inn, 15), peachL, 2);
        const h = at([out[3], out[5]], 15);
        line(h[0][0] + 1, h[0][1] + 1, h[1][0], h[1][1] + 1, white);
      };
      slice(18, 12, 0.25, 9);
      slice(10, 21, -1.3, 8);
      slice(28, 20, 1.7, 9);
      slice(14, 27, -2.5, 8);
      slice(24, 29, 3.0, 9);
      const b = ip(ox, oy, 19, 19, 16);
      part(K, () => { rov(b[0] - 4, b[1] - 3, 5.5, 2.5, 0.45, leaf); rov(b[0] + 5, b[1] - 2, 5.5, 2.5, -0.45, leaf); });
      line(b[0] - 7, b[1] - 4, b[0] - 2, b[1] - 2, leafD); line(b[0] + 3, b[1], b[0] + 8, b[1] - 3, leafD);
      part(K, () => oval(b[0], b[1], 3.5, 3.5, ball(b[0], b[1], 4, 4, [peachD, rose, rose, peachL], 0.3)));
      px(b[0] - 1, b[1] - 2, white);
      const g = ((t + 4) % 40) / 24;
      if (g < 1) {
        const gx = 16 + g * 44, gy = 40 - Math.sin(g * Math.PI) * 14;
        spark(gx, gy, 1 + Math.sin(g * Math.PI) * 4, white, peachD);
      }
      spark(35, 30, pulse(t, 26, 30, 32, 38) * 4, white, crust);
      rim(K);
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
return peach_tart_slice_iso;
},
function(){
const spinal_disc_iso = (() => {
  // 背骨のクッション軟骨　12fps・36コマ // w3-s4
  const size = 80, pad = 0;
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function prism(ox, oy, base, z0, h, ct, cl, cr) {
    let area = 0;
    for (let i = 0; i < base.length; i++) { const p = base[i], q = base[(i + 1) % base.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const faces = [];
    for (let i = 0; i < base.length; i++) {
      const p = base[i], q = base[(i + 1) % base.length];
      const s = area < 0 ? -1 : 1, nx = (q[1] - p[1]) * s, ny = (p[0] - q[0]) * s;
      if (nx + ny > 0.001) faces.push([p, q, ny >= nx ? cl : cr, p[0] + p[1] + q[0] + q[1]]);
    }
    faces.sort((a, b) => a[3] - b[3]);
    for (const [p, q, c] of faces) ipoly(ox, oy, [[p[0], p[1], z0 + h], [q[0], q[1], z0 + h], [q[0], q[1], z0], [p[0], p[1], z0]], c);
    if (ct) ipoly(ox, oy, base.map(p => [p[0], p[1], z0 + h]), ct);
  }
  const scene = (function () {
    const [K, bone, boneL, boneD, pore, disc, discL, discD, core, white, nerve, nerveD] =
      pal("251728 efe2c4 fffaea c7ab82 b3906a 5cc8f0 b4ecff 2487c4 d9f7ff ffffff ffd45c d8982c");
    return function (t) {
      const s = [0, 1, 2, 4, 5, 6, 6, 5, 3, 0, -2, -3, -2, -1, 1, 1, 0, 0][Math.floor(t / 2)];
      const dh = 10 - Math.round(s * 0.9);
      const cord = [[57, 9], [61, 26], [55, 40], [62, 54], [57, 73]];
      path(cord, nerveD, 4); path(cord, nerve, 2);
      const vert = (y, seed) => {
        part(K, () => prism(34, y, [[5, -11], [13, -21], [18, -18], [12, -7]], -8, 6, boneL, bone, boneD));
        part(K, () => drum(34, y, 19, 9, boneL, tube(34, 19, [boneD, bone, bone, boneL])));
        oval(34, y, 14, 7, bone);
        arc(34, y, 14, 7, 3.4, 5.6, boneD);
        for (let i = 0; i < 14; i++) {
          const a = hash(i, seed) * TAU, r = Math.sqrt(hash(seed, i)) * 0.85;
          const x = 34 + Math.cos(a) * 14 * r, yy = y + Math.sin(a) * 7 * r;
          px(x, yy, pore); px(x, yy + 1, boneL);
          if (i % 2) px(17 + hash(i, seed + 5) * 34, y + 7 + hash(seed + 3, i) * 7 + 3, pore);
        }
        arc(34, y + 7, 19, 9.5, 0.15, Math.PI - 0.15, boneD);
      };
      vert(52, 3);
      const r = 19 + (10 - dh) * 0.6, top = 52 - dh;
      part(K, () => drum(34, top, r, dh, disc, tube(34, r, [discD, discD, disc, discL])));
      const fy = top + r / 2 + dh / 2;
      oval(34, fy, 9, Math.max(1, dh / 3), discL);
      oval(34, fy, 6, Math.max(0.5, dh / 4.5), core);
      arc(34, top + dh * 0.2, r - 3, r / 2 - 1, 1.8, 2.8, discL, 2);
      px(21, fy, white); px(38, fy - 1, white);
      vert(top - 9, 9);
      const m = pulse(t, 6, 10, 13, 18);
      if (m > 0.3) {
        const o = Math.round(m * 2);
        line(11 - o, fy - 3, 8 - o, fy - 6, discD, 2); line(11 - o, fy, 7 - o, fy, discD, 2); line(11 - o, fy + 3, 8 - o, fy + 6, discD, 2);
      }
      rim(K);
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
return spinal_disc_iso;
}
]);
