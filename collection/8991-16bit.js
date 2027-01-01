window.pixelBatch("8991-16bit",[
function(){
const daily_umbrella_red_16bit = (() => {
  const S = 68;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fill) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.25) * (w + 0.25)) {
          px(x, y, typeof fill === "function" ? fill(x, y, t) : fill);
        }
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const RED = ["#590e20", "#8e162a", "#c82230", "#ee4046", "#ff7468", "#ffbcb2"];
  const UNDER = ["#380a16", "#5e1222", "#841b2c"];
  const SHAFT = ["#3b384a", "#655e76", "#9a93ac"];
  const HANDLE = ["#66391e", "#9e5c30", "#d48d52", "#f5c486"];
  const DROP = ["#3880c8", "#80d2ff", "#d8f6ff", "#ffffff"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.065;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const pivX = 34, pivY = 36;
    const tx = (x, y) => pivX + (x - pivX) * cosT - (y - pivY) * sinT;
    const ty = (x, y) => pivY + (x - pivX) * sinT + (y - pivY) * cosT;

    part(() => {
      cap(tx(34, 24), ty(34, 24), tx(34, 52), ty(34, 52), 1.4, 1.4, (x, y) => pick(SHAFT, 0.55 - (x - 34) * 0.25, x, y, 0));
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * (i / 14);
        const hx = 39 + Math.cos(Math.PI - a) * 5;
        const hy = 52 + Math.sin(a) * 5.2;
        ell(tx(hx, hy), ty(hx, hy), 2.1, 2.1, (x, y, nx, ny) => pick(HANDLE, 0.62 - nx * 0.35 - ny * 0.3, x, y, 0));
      }
      ell(tx(44, 51), ty(44, 51), 2.1, 2.1, (x, y, nx, ny) => pick(HANDLE, 0.72 - nx * 0.3, x, y, 0));
      cap(tx(34, 14), ty(34, 14), tx(34, 8), ty(34, 8), 1.6, 1.0, (x, y) => pick(SHAFT, 0.7, x, y, 0));
    }, K);

    part(() => {
      for (let y = 13; y <= 38; y++) {
        for (let x = 9; x <= 59; x++) {
          const lx = x - 34, ly = y - 34;
          const distTop = (lx * lx) / 625 + (ly * ly) / 410;
          if (distTop > 1) continue;
          const panelCoord = Math.abs(lx) < 25 ? (lx + 25) / 50 * 4 : 0;
          const scallop = Math.abs(Math.sin(panelCoord * Math.PI)) * 3.0;
          const bottomCurve = 31 + scallop - (lx * lx) / 260;
          if (y > bottomCurve + 3.2) continue;
          const rx = tx(x, y), ry = ty(x, y);
          if (y > bottomCurve) {
            px(rx, ry, pick(UNDER, 0.55 - (lx / 25) * 0.3, x, y, 0.16));
          } else {
            const pIdx = Math.floor(panelCoord);
            const pFrac = panelCoord - pIdx;
            const rib = (pFrac < 0.08 || pFrac > 0.92) ? -0.26 : 0;
            const vinylShine = (lx > -19 && lx < -7 && ly < -3 && ly > -18 && pIdx <= 1) ? 0.28 : 0;
            const vinylGlint = (lx > -16 && lx < -12 && ly < -6 && ly > -16 && pFrac > 0.25 && pFrac < 0.72) ? 0.26 : 0;
            const l = 0.62 - (lx / 25) * 0.28 - (ly + 20) / 36 * 0.24 + rib + vinylShine + vinylGlint;
            px(rx, ry, pick(RED, l, x, y, 0.16));
          }
        }
      }
      for (const ribX of [-12.5, 0, 12.5]) {
        for (let t = 0; t <= 16; t++) {
          const frac = t / 16;
          const rx0 = 34 + ribX * Math.pow(frac, 0.85) * 2;
          const ry0 = 14 + frac * 17.5;
          if (Math.abs(rx0 - 34) < 25) px(tx(rx0, ry0), ty(rx0, ry0), col("#590e20"));
        }
      }
      px(tx(20, 18), ty(20, 18), col("#fff0ee"));
      px(tx(21, 18), ty(21, 18), col("#fff0ee"));
      px(tx(19, 19), ty(19, 19), col("#fff0ee"));
      px(tx(18, 20), ty(18, 20), col("#ffd2cb"));
      px(tx(17, 22), ty(17, 22), col("#ffd2cb"));
    }, K);

    const dropSpecs = [
      { bx: 20, by: 22, ex: 11, ey: 33, phase: 0.0 },
      { bx: 44, by: 20, ex: 55, ey: 32, phase: 0.35 },
      { bx: 28, by: 19, ex: 24, ey: 32, phase: 0.68 }
    ];
    part(() => {
      for (const d of dropSpecs) {
        const life = ((f / LOOP) + d.phase) % 1;
        if (life < 0.62) {
          const s = life / 0.62;
          const x = d.bx + (d.ex - d.bx) * s;
          const y = d.by + (d.ey - d.by) * s * s;
          ell(tx(x, y), ty(x, y), 1.9, 2.2, (px_, py_, nx, ny) => pick(DROP, 0.68 - nx * 0.3 - ny * 0.35, px_, py_, 0));
          px(tx(x - 1, y - 1), ty(x - 1, y - 1), col("#ffffff"));
        } else {
          const s = (life - 0.62) / 0.38;
          const x = d.ex;
          const y = d.ey + s * 22;
          if (y < 60) {
            ell(x, y, 1.4, 2.2, (px_, py_, nx, ny) => pick(DROP, 0.72 - ny * 0.3, px_, py_, 0));
            px(x, y - 1, col("#ffffff"));
          }
        }
      }
    }, "#2b5280");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_umbrella_red_16bit;
},
function(){
const daily_lint_roller_16bit = (() => {
  const S = 68;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fill) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.25) * (w + 0.25)) {
          const perp = (ex * (-dy) + ey * dx) / (Math.sqrt(L2) * (w || 1));
          px(x, y, typeof fill === "function" ? fill(x, y, t, perp) : fill);
        }
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, Math.abs(k) === r ? "#ffe466" : "#ffffff");
        px(cx, cy + k, Math.abs(k) === r ? "#ffe466" : "#ffffff");
      }
    }, "#966614");
  }

  const WHITE = ["#7a8ca6", "#aebfd6", "#d8e4f0", "#f4f8fc", "#ffffff"];
  const CHROME = ["#445064", "#70819d", "#a6b8ce", "#e0ecf8"];
  const BLUE = ["#163472", "#2454ae", "#3a7ce0", "#68b0ff", "#a4d8ff", "#dcf2ff"];
  const CORE = ["#8c623d", "#c89866", "#f0cc9a"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const rock = Math.round(Math.sin(ph) * 1.1);
    const ox = rock;
    const oy = Math.round(Math.cos(ph * 2) * 0.6);

    part(() => {
      cap(27 + ox, 39 + oy, 33 + ox, 32 + oy, 2.0, 2.0, (x, y, t, p) => pick(CHROME, 0.65 - p * 0.4, x, y, 0));
      cap(33 + ox, 32 + oy, 39 + ox, 30 + oy, 2.0, 2.0, (x, y, t, p) => pick(CHROME, 0.7 - p * 0.4, x, y, 0));
    }, K);

    part(() => {
      cap(14 + ox, 54 + oy, 28 + ox, 39 + oy, 4.4, 3.8, (x, y, t, p) => {
        const grip = (t > 0.18 && t < 0.72 && Math.sin(t * 28) > 0.65) ? -0.18 : 0;
        return pick(WHITE, 0.65 - p * 0.42 + grip, x, y, 0.15);
      });
      ell(13 + ox, 55 + oy, 1.5, 1.5, col("#251728"));
      ell(23 + ox, 44 + oy, 1.8, 1.4, col("#56a2ea"));
    }, K);

    part(() => {
      const x0 = 28 + ox, y0 = 15 + oy;
      const x1 = 48 + ox, y1 = 35 + oy;
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.sqrt(dx * dx + dy * dy);
      const ux = dx / len, uy = dy / len;
      const vx = -uy, vy = ux;
      const R = 10.6;
      const spin = (f / LOOP) * Math.PI * 4;

      for (let y = 4; y <= 48; y++) {
        for (let x = 16; x <= 60; x++) {
          const px_ = x - x0, py_ = y - y0;
          const s = px_ * ux + py_ * uy;
          const w = px_ * vx + py_ * vy;
          if (s >= 0 && s <= len + 0.5 && Math.abs(w) <= R) {
            const z = Math.sqrt(Math.max(0, 1 - (w / R) * (w / R)));
            const ang = Math.asin(w / R) + spin;
            const seam = Math.abs(Math.sin((ang + s * 0.12) * 1.0)) < 0.085;
            const stripe = Math.sin(ang * 2.0) * 0.06;
            const light = 0.56 + (w / R) * 0.34 + z * 0.18 + stripe;
            if (seam) {
              px(x, y, col("#1c4696"));
            } else {
              px(x, y, pick(BLUE, light, x, y, 0.14));
            }
          } else if (s < 0 && s >= -4.0) {
            const dCap = (s / 4.0) * (s / 4.0) + (w / R) * (w / R);
            if (dCap <= 1) {
              const z = Math.sqrt(Math.max(0, 1 - (w / R) * (w / R)));
              px(x, y, pick(BLUE, 0.58 + (w / R) * 0.32 + z * 0.16, x, y, 0.12));
            }
          }
        }
      }

      for (let y = Math.floor(y1 - 12); y <= Math.ceil(y1 + 12); y++) {
        for (let x = Math.floor(x1 - 12); x <= Math.ceil(x1 + 12); x++) {
          const px_ = x - x1, py_ = y - y1;
          const s = px_ * ux + py_ * uy;
          const w = px_ * vx + py_ * vy;
          const d = (s / 4.8) * (s / 4.8) + (w / R) * (w / R);
          if (d <= 1) {
            if (d < 0.25) px(x, y, col("#251728"));
            else if (d < 0.52) px(x, y, pick(CORE, 0.65 - w / 20, x, y, 0));
            else px(x, y, pick(BLUE, 0.45 - s / 16 - w / 24, x, y, 0.1));
          }
        }
      }

      px(45 + ox, 32 + oy, col("#d8e6f5"));
      ell(48 + ox, 35 + oy, 2.2, 2.2, (x, y, nx, ny) => pick(CHROME, 0.72 - nx * 0.4 - ny * 0.3, x, y, 0));
    }, K);

    const t1 = (f + 3) % 36;
    const t2 = (f + 20) % 36;
    const t3 = (f + 11) % 36;
    if (t1 < 10) sparkle(55, 13, [0, 1, 2, 3, 3, 2, 2, 1, 0, 0][t1]);
    if (t2 < 10) sparkle(19, 18, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][t2]);
    if (t3 < 8) sparkle(56, 31, [0, 1, 2, 2, 2, 1, 0, 0][t3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_lint_roller_16bit;
},
function(){
const daily_dish_soap_16bit = (() => {
  const S = 72;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fill) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.25) * (w + 0.25)) {
          px(x, y, typeof fill === "function" ? fill(x, y, t) : fill);
        }
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const SOAP = ["#125230", "#1f8244", "#36b856", "#66dc6c", "#a8f48c", "#e2ffc2"];
  const GLASS = ["#7cd8a0", "#c2f4d0", "#edfff2"];
  const WHITE = ["#7a8ba4", "#b2c2d6", "#dce6f2", "#f6f9fd", "#ffffff"];

  function drawBubble(bx, by, r, phase) {
    if (r < 1.2) return;
    part(() => {
      ell(bx, by, r, r, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d < 0.72) return col(phase > 0.5 ? "#eafaff" : "#f8f0ff");
        if (nx > 0.1 && ny > 0.1) return col("#ffafe0");
        if (nx < -0.2 && ny > 0) return col("#82ecff");
        return col("#fff29e");
      });
      px(bx - r * 0.4, by - r * 0.4, col("#ffffff"));
    }, "#4e8ca8");
  }

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 34;
    const bob = (f === 22 || f === 23) ? 1 : 0;

    part(() => {
      for (let y = 26; y <= 63; y++) {
        const t = (y - 26) / 37;
        let hw;
        if (t < 0.24) hw = 7.2 + Math.sin(t / 0.24 * Math.PI * 0.5) * 9.0;
        else if (t < 0.55) hw = 16.2 - Math.sin(((t - 0.24) / 0.31) * Math.PI) * 1.4;
        else if (t < 0.9) hw = 16.2 + ((t - 0.55) / 0.35) * 0.8;
        else hw = 17.0 - ((t - 0.9) / 0.1) * 2.5;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.4);
          if (y > 61 && y > 61 + bOff) continue;
          const meniscus = 33 + Math.sin(nx * 3.0 + ph * 2) * 1.0;
          if (y < meniscus) {
            px(x, y, pick(GLASS, 0.68 - nx * 0.34, x, y, 0.16));
          } else {
            const core = (1 - Math.abs(nx) * 0.9) * (0.35 + (y - 33) / 30 * 0.22);
            const rimDark = Math.abs(nx) > 0.82 ? -0.22 : 0;
            px(x, y, pick(SOAP, 0.36 + core + rimDark - nx * 0.16, x, y, 0.18));
          }
        }
      }

      for (let y = 30; y <= 59; y++) {
        px(cx - 12, y, col("#e6ffea"));
        if (y > 33 && y < 56) px(cx - 11, y, col("#ffffff"));
      }
      for (let y = 42; y <= 54; y++) {
        const dy = y - 48;
        const hw = dy < 0 ? Math.max(0.6, 4.4 * (1 + dy / 6.5)) : 4.4 * Math.sqrt(Math.max(0, 1 - (dy / 6.0) * (dy / 6.0)));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / (hw || 1);
          px(x, y, pick(["#c9f7dc", "#e6ffef", "#ffffff"], 0.72 - nx * 0.25 - dy * 0.04, x, y, 0));
        }
      }
      px(cx - 2, 49, col("#ffffff"));
      px(cx - 1, 50, col("#ffffff"));
      for (let i = 0; i < 4; i++) {
        const by = 58 - ((f * 0.65 + i * 7) % 23);
        const bx = cx + Math.sin(ph + i * 1.8) * 8;
        if (by > 35 && by < 60) px(bx, by, col("#d2ffbe"));
      }
      for (let x = cx - 14; x <= cx + 14; x++) {
        const nx = (x - cx) / 14;
        const mY = Math.round(33 + Math.sin(nx * 3.0 + ph * 2) * 1.0);
        px(x, mY, col("#d8ffbd"));
      }
    }, K);

    part(() => {
      for (let y = 20; y <= 27; y++) {
        for (let x = cx - 7; x <= cx + 7; x++) {
          const nx = (x - cx) / 7;
          const rib = x % 2 === 0 ? -0.1 : 0.08;
          px(x, y, pick(WHITE, 0.72 - nx * 0.34 + rib, x, y, 0));
        }
      }
      for (let y = 14 + bob; y <= 20; y++) {
        for (let x = cx - 3; x <= cx + 3; x++) {
          px(x, y, pick(WHITE, 0.72 - (x - cx) * 0.1, x, y, 0));
        }
      }
      cap(cx - 4, 11 + bob, cx + 12, 13 + bob, 3.2, 2.0, (x, y, t) => pick(WHITE, 0.85 - t * 0.2 - (y - 9) * 0.05, x, y, 0));
      cap(cx + 12, 13 + bob, cx + 15, 16 + bob, 1.8, 1.3, (x, y) => pick(WHITE, 0.65, x, y, 0));
    }, K);

    const bubs = [
      { bx: 14, by0: 44, phase: 0.0, rMax: 4.5 },
      { bx: 55, by0: 36, phase: 0.25, rMax: 5.0 },
      { bx: 17, by0: 25, phase: 0.52, rMax: 3.6 },
      { bx: 54, by0: 54, phase: 0.72, rMax: 3.8 }
    ];
    for (const b of bubs) {
      const life = ((f / LOOP) + b.phase) % 1;
      const y = b.by0 - life * 16;
      const x = b.bx + Math.sin(life * Math.PI * 2 + b.phase * 6) * 2.2;
      if (life < 0.82) {
        const r = b.rMax * (0.55 + Math.sin(life / 0.82 * Math.PI) * 0.45);
        drawBubble(x, y, r, b.phase);
      } else {
        part(() => {
          const d = Math.round(b.rMax * 0.8 + (life - 0.82) * 10);
          px(x - d, y, "#80ecff");
          px(x + d, y, "#ffa8e0");
          px(x, y - d, "#ffffff");
          px(x, y + d, "#fff088");
        }, "#5c8cb0");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_dish_soap_16bit;
},
function(){
const daily_trash_can_16bit = (() => {
  const S = 72;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const STEEL = ["#3d4758", "#5e6c82", "#8697b0", "#b6c6d9", "#dee8f3", "#ffffff"];
  const DARK = ["#242736", "#3d4456", "#5e687e"];
  const BAG = ["#7ba6c8", "#b2d4ec", "#e2f2fc"];

  function drawScene(f) {
    let open;
    if (f < 8) open = 0;
    else if (f < 14) open = Math.sin(((f - 8) / 6) * Math.PI * 0.5);
    else if (f < 20) open = 1 + Math.sin(((f - 14) / 6) * Math.PI) * 0.06;
    else if (f < 30) open = 1;
    else if (f < 37) open = 1 - Math.pow((f - 30) / 7, 2);
    else open = 0;

    const cx = 36;
    const rx = 16.0;
    const bodyTop = 34;
    const bodyBot = 58;

    part(() => {
      if (open > 0.14) {
        const lidCY = bodyTop - 7 - Math.round(open * 10.5);
        const lidRY = 4.6 + open * 3.8;
        ell(cx, lidCY, rx + 0.5, lidRY, (x, y, nx, ny) => {
          const d = Math.sqrt(nx * nx + ny * ny);
          if (d > 0.84) return pick(STEEL, 0.78 - nx * 0.3, x, y, 0.1);
          const sheen = (nx > -0.58 && nx < -0.22) ? 0.28 : 0;
          return pick(STEEL, 0.28 - ny * 0.18 - nx * 0.14 + sheen, x, y, 0.14);
        });
        px(cx - 7, lidCY - 2, col("#e2ecf6"));
      }
    }, K);

    part(() => {
      for (let y = bodyTop; y <= bodyBot; y++) {
        const t = (y - bodyTop) / (bodyBot - bodyTop);
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const nx = (x - cx) / rx;
          if (Math.abs(nx) > 1) continue;
          const bOff = Math.round(Math.sqrt(1 - nx * nx) * 4.5);
          if (y > bodyBot - 4 && y > bodyBot - 4 + bOff) continue;
          const spec = (nx > -0.62 && nx < -0.28) ? 0.34 : (nx > 0.32 && nx < 0.48 ? 0.14 : 0);
          const brush = ((y % 4 === 0) ? -0.04 : 0);
          if (y >= bodyBot - 5 + Math.round(bOff * 0.7)) {
            px(x, y, pick(DARK, 0.45 - nx * 0.25, x, y, 0.12));
          } else {
            px(x, y, pick(STEEL, 0.48 - nx * 0.28 - t * 0.08 + spec + brush, x, y, 0.14));
          }
        }
      }
      for (let x = cx - 15; x <= cx + 15; x++) {
        const nx = (x - cx) / rx;
        const off = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 4.2);
        px(x, bodyTop + 1 + off, pick(STEEL, 0.74 - nx * 0.25, x, bodyTop + off, 0));
      }
    }, K);

    part(() => {
      const pDrop = Math.round(open * 2.0);
      for (let y = 57 + pDrop; y <= 60 + pDrop; y++) {
        for (let x = cx - 7; x <= cx + 7; x++) {
          px(x, y, pick(DARK, y === 57 + pDrop ? 0.85 : 0.42, x, y, 0));
        }
      }
      px(cx - 5, 57 + pDrop, col("#b4c4d8"));
      px(cx - 4, 57 + pDrop, col("#d8e4f0"));
      px(cx - 3, 57 + pDrop, col("#ffffff"));
    }, K);

    part(() => {
      ell(cx, bodyTop, rx, 4.8, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        if (d < 0.7) return col("#191b2b");
        return pick(STEEL, 0.65 - nx * 0.25 - ny * 0.2, x, y, 0.1);
      });
      for (let x = cx - 14; x <= cx + 14; x++) {
        const nx = (x - cx) / 14;
        const lipY = bodyTop + 1 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 4.2);
        px(x, lipY, pick(BAG, 0.68 - nx * 0.22, x, lipY, 0));
        px(x, lipY + 1, col("#7aa2c2"));
      }
    }, K);

    if (open <= 0.14) {
      part(() => {
        for (let y = 24; y <= bodyTop; y++) {
          const dy = bodyTop - y;
          const hw = (rx + 0.5) * Math.sqrt(Math.max(0, 1 - (dy / 9.5) * (dy / 9.5)));
          for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
            const nx = (x - cx) / (hw || 1);
            const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 4.2);
            if (y > bodyTop - 4 && y > bodyTop - 4 + bOff) continue;
            const spec = (nx > -0.55 && nx < -0.22) ? 0.32 : 0;
            px(x, y, pick(STEEL, 0.58 - nx * 0.28 + (9 - dy) * 0.015 + spec, x, y, 0.14));
          }
        }
        ell(cx - 6, 27, 3.0, 1.4, col("#ffffff"));
      }, K);
    }

    if (f >= 13 && f <= 16) {
      part(() => {
        px(cx + 17, 13, "#ffffff");
        px(cx + 19, 11, "#ffe896");
        px(cx + 15, 10, "#ffe896");
      }, "#738299");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_trash_can_16bit;
},
function(){
const daily_tissue_pack_16bit = (() => {
  const S = 68;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function poly(pts, fill) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fill === "function" ? fill(x, y) : fill);
        }
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const VINYL = ["#2b659c", "#4892cc", "#76beea", "#a8dcf8", "#dcf5ff"];
  const PAPER = ["#b2c2db", "#d5e0f0", "#eef4fc", "#ffffff"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 34;

    part(() => {
      for (let y = 34; y <= 58; y++) {
        const t = (y - 34) / 24;
        const bulge = Math.sin(t * Math.PI) * 2.5;
        const hw = 22.0 + bulge * 0.4;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / hw;
          if ((Math.abs(nx) > 0.94) && (y < 37 || y > 55)) continue;
          const isCrimp = Math.abs(nx) > 0.87;
          if (isCrimp) {
            px(x, y, pick(VINYL, (y % 2 === 0 ? 0.54 : 0.34) - (nx > 0 ? 0.1 : 0), x, y, 0));
            continue;
          }
          const puff = Math.cos(nx * Math.PI * 0.48) * 0.22;
          let c = pick(VINYL, 0.58 - nx * 0.22 - t * 0.2 + puff, x, y, 0.16);
          const diagSheen = ((x + y * 1.1) - (58 + Math.sin(ph) * 3));
          if (diagSheen > 0 && diagSheen < 3.0 && t > 0.12 && t < 0.86) c = col("#edfaff");
          px(x, y, c);
        }
      }
      ell(cx - 10, 44, 2.2, 2.2, col("#ffffff"));
      ell(cx + 12, 48, 2.0, 2.0, col("#ffe688"));
      ell(cx - 5, 52, 1.8, 1.8, col("#c8f8eb"));
      ell(cx + 6, 42, 1.6, 1.6, col("#ffffff"));
      for (let x = cx - 18; x <= cx + 18; x++) {
        px(x, 34, col("#dcf5ff"));
        if (Math.abs(x - cx) < 11) px(x, 35, col("#1c446e"));
      }
      ell(cx - 10, 40, 3.8, 1.5, col("#f4fbff"));
    }, K);

    part(() => {
      const sway = Math.sin(ph) * 4.5;
      const sway2 = Math.sin(ph - 0.8) * 2.5;
      const backWing = [
        [cx - 8, 36],
        [cx - 13 + sway2 * 0.7, 22],
        [cx - 5 + sway, 10],
        [cx + 6 + sway, 18],
        [cx + 5, 36]
      ];
      poly(backWing, (x, y) => {
        const fold = (x - (cx - 1 + sway * 0.35)) / 12;
        return pick(PAPER, 0.56 - fold * 0.25 + (36 - y) * 0.01, x, y, 0.12);
      });
    }, K);

    part(() => {
      const sway = Math.sin(ph + 0.3) * 5.2;
      const swayMid = Math.sin(ph - 0.4) * 2.2;
      const frontWing = [
        [cx - 6, 36],
        [cx - 7 + swayMid, 24],
        [cx + 2 + sway, 12],
        [cx + 15 + sway, 19],
        [cx + 9 + swayMid, 29],
        [cx + 7, 36]
      ];
      poly(frontWing, (x, y) => {
        const dist = (y - 12) / 24;
        const crease = Math.abs((x - cx - swayMid * 0.7) + (y - 24) * 0.32) < 1.2 ? -0.26 : 0;
        return pick(PAPER, 0.86 - dist * 0.22 - (x - cx) * 0.014 + crease, x, y, 0.1);
      });
    }, K);

    part(() => {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const nx = (x - cx) / 13;
        const yEdge = 37 + Math.round(Math.cos(nx * Math.PI * 0.5) * 1.4);
        if (Math.abs(nx) < 0.82) {
          px(x, yEdge, col("#dcf5ff"));
          px(x, yEdge + 1, pick(VINYL, 0.72 - nx * 0.22, x, yEdge + 1, 0));
        }
      }
    }, "#2b659c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_tissue_pack_16bit;
},
function(){
const daily_keychain_house_16bit = (() => {
  const S = 72;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const SILVER = ["#455064", "#72829c", "#a8bad0", "#dde8f4", "#ffffff"];
  const BRASS = ["#683e10", "#a4661a", "#d99628", "#f7c850", "#ffea98"];
  const ROOF = ["#5c1422", "#961e2c", "#d6383e", "#ff6e62", "#ffb4a8"];
  const WALL = ["#a38c72", "#d2bea0", "#f2e4cb", "#fffbf0"];
  const DOOR = ["#4e2618", "#7d4422", "#b06a38"];

  function drawKey(pivX, pivY, ang, ramp, bladeLen, teeth, toothDir) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    part(() => {
      for (let ly = 8; ly <= bladeLen; ly++) {
        for (let lx = -2; lx <= 2; lx++) {
          const [wx, wy] = rot(lx, ly);
          const groove = lx === 0 ? -0.26 : 0;
          px(wx, wy, pick(ramp, 0.62 - lx * 0.14 + groove, Math.round(wx), Math.round(wy), 0));
        }
      }
      for (const t of teeth) {
        for (let off = 2; off <= 2 + t.w; off++) {
          const lx = off * toothDir;
          for (let ly = t.y; ly <= t.y + t.h; ly++) {
            const [wx, wy] = rot(lx, ly);
            px(wx, wy, pick(ramp, 0.54 - (off - 2) * 0.08, Math.round(wx), Math.round(wy), 0));
          }
        }
      }
      for (let ly = -1; ly <= 10; ly++) {
        for (let lx = -6; lx <= 6; lx++) {
          const d = (lx * lx) / 34 + ((ly - 4.5) * (ly - 4.5)) / 30;
          if (d <= 1 && (lx * lx + (ly - 4.0) * (ly - 4.0)) > 4.6) {
            const [wx, wy] = rot(lx, ly);
            px(wx, wy, pick(ramp, 0.68 - lx * 0.05 - (ly - 4) * 0.04, Math.round(wx), Math.round(wy), 0.12));
          }
        }
      }
    }, K);
  }

  function drawHouse(pivX, pivY, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];
    part(() => {
      for (let ly = -2; ly <= 2; ly++) {
        for (let lx = -2; lx <= 2; lx++) {
          if (lx * lx + ly * ly <= 4) {
            const [wx, wy] = rot(lx, ly);
            px(wx, wy, col("#f7c850"));
          }
        }
      }
      for (let ly = 13; ly <= 29; ly++) {
        for (let lx = -9; lx <= 9; lx++) {
          const [wx, wy] = rot(lx, ly);
          if (ly >= 20 && lx >= -3 && lx <= 2) {
            px(wx, wy, pick(DOOR, 0.6 - lx * 0.1, Math.round(wx), Math.round(wy), 0));
            if (lx === 1 && ly === 25) px(wx, wy, col("#ffe27a"));
          } else if (ly >= 18 && ly <= 23 && lx >= 4 && lx <= 7) {
            if (lx === 5 || ly === 20) px(wx, wy, col("#8f552e"));
            else px(wx, wy, col(ly === 19 && lx === 4 ? "#fff9c8" : "#ffd654"));
          } else {
            px(wx, wy, pick(WALL, 0.72 - lx * 0.03 - (ly - 13) * 0.015, Math.round(wx), Math.round(wy), 0.12));
          }
        }
      }
      for (let ly = 3; ly <= 15; ly++) {
        const hw = Math.round(2 + (ly - 3) * 1.12);
        for (let lx = -hw; lx <= hw; lx++) {
          const [wx, wy] = rot(lx, ly);
          const shingle = (ly % 3 === 0) ? -0.14 : 0;
          px(wx, wy, pick(ROOF, 0.68 - lx * 0.025 - (ly - 3) * 0.02 + shingle, Math.round(wx), Math.round(wy), 0.14));
        }
      }
      for (let ly = 4; ly <= 10; ly++) {
        for (let lx = 4; lx <= 7; lx++) {
          const [wx, wy] = rot(lx, ly);
          px(wx, wy, pick(["#732c24", "#aa4c3c", "#d8745c"], 0.65 - (lx - 4) * 0.12, Math.round(wx), Math.round(wy), 0));
        }
      }
    }, K);
  }

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 36;
    const ringY = 18;

    part(() => {
      for (let y = ringY - 8; y <= ringY + 8; y++) {
        for (let x = cx - 8; x <= cx + 8; x++) {
          const dx = x - cx, dy = y - ringY;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r >= 5.0 && r <= 8.2) {
            const band = Math.abs(r - 6.6) < 0.45 ? -0.22 : 0;
            px(x, y, pick(SILVER, 0.68 - dx * 0.03 - dy * 0.03 + band, x, y, 0.12));
          }
        }
      }
      px(cx - 4, ringY - 5, col("#ffffff"));
      px(cx - 3, ringY - 6, col("#ffffff"));
    }, K);

    const aSilver = 0.56 + Math.sin(ph - 0.5) * 0.065;
    const aBrass = -0.50 + Math.sin(ph + 1.0) * 0.075;
    const aHouse = 0.04 + Math.sin(ph + 0.1) * 0.055;

    drawKey(cx - 5, ringY + 7, aSilver, SILVER, 29, [
      { y: 17, w: 3, h: 2 },
      { y: 21, w: 4, h: 2 },
      { y: 25, w: 2, h: 2 }
    ], -1);

    drawKey(cx + 6, ringY + 7, aBrass, BRASS, 31, [
      { y: 18, w: 3, h: 2 },
      { y: 22, w: 3, h: 2 },
      { y: 26, w: 4, h: 2 }
    ], 1);

    drawHouse(cx, ringY + 8, aHouse);

    const t1 = (f + 4) % 48;
    if (t1 < 9) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][t1];
      if (r >= 1) {
        part(() => {
          for (let k = -r; k <= r; k++) {
            px(55 + k, 46, Math.abs(k) === r ? "#ffe466" : "#ffffff");
            px(55, 46 + k, Math.abs(k) === r ? "#ffe466" : "#ffffff");
          }
        }, "#8c6218");
      }
    }
    const t2 = (f + 27) % 48;
    if (t2 < 8) {
      const r = [0, 1, 2, 2, 2, 1, 0, 0][t2];
      if (r >= 1) {
        part(() => {
          for (let k = -r; k <= r; k++) {
            px(16 + k, 44, Math.abs(k) === r ? "#a4d8ff" : "#ffffff");
            px(16, 44 + k, Math.abs(k) === r ? "#a4d8ff" : "#ffffff");
          }
        }, "#4d6b8e");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_keychain_house_16bit;
},
function(){
const daily_slippers_pair_16bit = (() => {
  const S = 68;
  const LOOP = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const SOLE = ["#3a221a", "#5c3627", "#84503a"];
  const INSOLE = ["#a88564", "#cca884", "#ebd0ae", "#f9e8cb"];
  const PLAID = ["#80593c", "#aa805c", "#cfa680", "#ead0aa", "#faecd2"];
  const CHECK_DARK = ["#603d29", "#805338"];
  const CHECK_RED = ["#a44638", "#cf5d4a"];
  const CREAM = ["#b5a490", "#ded0bc", "#f6ede0", "#fffdf7"];

  function drawSlipper(hx, hy, tx, ty, toeLift, tint) {
    const dx = tx - hx, dy = ty - hy;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const cx = (hx + tx) * 0.5, cy = (hy + ty) * 0.5;
    const liftOff = Math.round(toeLift);

    part(() => {
      for (let y = Math.floor(cy - 18); y <= Math.ceil(cy + 18); y++) {
        for (let x = Math.floor(cx - 24); x <= Math.ceil(cx + 24); x++) {
          const px_ = x - cx, py_ = y - cy;
          const u = px_ * ux + py_ * uy;
          const v = px_ * vx + py_ * vy;
          const hw = len * 0.52;
          const hh = 7.4 + (u / hw) * 1.1;
          if ((u / hw) * (u / hw) + (v / hh) * (v / hh) <= 1) {
            px(x, y + 3, pick(SOLE, 0.45 - (u / hw) * 0.16 - (v / hh) * 0.2 + tint, x, y, 0.12));
          }
        }
      }
      for (let y = Math.floor(cy - 18); y <= Math.ceil(cy + 18); y++) {
        for (let x = Math.floor(cx - 24); x <= Math.ceil(cx + 24); x++) {
          const px_ = x - cx, py_ = y - cy;
          const u = px_ * ux + py_ * uy;
          const v = px_ * vx + py_ * vy;
          const hw = len * 0.5;
          const hh = 7.0 + (u / hw) * 1.0;
          if ((u / hw) * (u / hw) + (v / hh) * (v / hh) <= 1) {
            const toeB = u > 0 ? Math.round((u / hw) * liftOff) : 0;
            const recess = (u < 2 && u > -11 && Math.abs(v) < 5.0) ? -0.14 : 0;
            const q = (Math.floor((x + y) / 4) % 2 === 0) ? 0.06 : -0.05;
            px(x, y - toeB, pick(INSOLE, 0.65 - (v / hh) * 0.2 + recess + q + tint, x, y, 0.14));
          }
        }
      }
      for (let y = Math.floor(cy - 20); y <= Math.ceil(cy + 14); y++) {
        for (let x = Math.floor(cx - 24); x <= Math.ceil(cx + 24); x++) {
          const px_ = x - cx, py_ = y - cy;
          const u = px_ * ux + py_ * uy;
          const v = px_ * vx + py_ * vy;
          const hw = len * 0.5;
          const hh = 7.4 + (u / hw) * 1.0;
          if (u < -1.5) continue;
          if ((u / hw) * (u / hw) + (v / hh) * (v / hh) <= 1) {
            const dome = Math.sqrt(Math.max(0, 1 - (v / hh) * (v / hh))) * 4.2;
            const archY = y - Math.round(dome * 0.55) - liftOff;
            const isCuff = u < 1.2;
            if (isCuff) {
              ell(x, archY, 1.3, 1.3, (px2, py2, ex, ey) => pick(CREAM, 0.72 - ey * 0.22, px2, py2, 0));
            } else {
              const gu = ((Math.round(u) % 5) + 5) % 5;
              const gv = ((Math.round(v) % 5) + 5) % 5;
              const light = 0.68 - (v / hh) * 0.25 - (u / hw) * 0.14 + tint;
              if (gu === 2 || gv === 2) px(x, archY, pick(CHECK_RED, light, x, archY, 0.1));
              else if (gu === 0 || gv === 0) px(x, archY, pick(CHECK_DARK, light, x, archY, 0.1));
              else px(x, archY, pick(PLAID, light, x, archY, 0.14));
            }
          }
        }
      }
      const gx = tx - ux * 6, gy = ty - uy * 6 - 3 - liftOff;
      ell(gx, gy, 2.2, 1.1, col("#fff5e2"));
    }, K);
  }

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const lLift = Math.max(0, Math.sin(ph)) * 1.8;
    const rLift = Math.max(0, Math.sin(ph + Math.PI)) * 1.8;

    drawSlipper(20, 21, 56, 29, rLift, -0.05);
    drawSlipper(12, 39, 48, 47, lLift, 0.05);

    if (lLift > 1.3) {
      part(() => {
        px(54, 38, "#fff2a8");
        px(56, 36, "#ffe084");
      }, "#8c6222");
    } else if (rLift > 1.3) {
      part(() => {
        px(60, 20, "#fff2a8");
        px(62, 18, "#ffe084");
      }, "#8c6222");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_slippers_pair_16bit;
},
function(){
const daily_water_bottle_16bit = (() => {
  const S = 72;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  function glint(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, Math.abs(k) === r ? "#9be4ff" : "#ffffff");
        px(cx, cy + k, Math.abs(k) === r ? "#9be4ff" : "#ffffff");
      }
    }, "#3b7aa6");
  }

  const SKY = ["#2c5e80", "#498ab2", "#72b6d8", "#9fd6ee", "#d4effb"];
  const SILVER = ["#4b586c", "#7a8aa4", "#aec0d5", "#e0ebf6", "#ffffff"];
  const DROP = ["#1c6ea4", "#4ebcf0", "#b8f2ff", "#ffffff"];
  const BASE = ["#2b3546", "#48566c"];

  function drawScene(f) {
    const cx = 35;
    const sweep = ((f / LOOP) * 104) - 24;

    part(() => {
      for (let a = -Math.PI * 0.45; a <= Math.PI * 0.52; a += 0.14) {
        const lx = cx + 9 + Math.cos(a) * 6.5;
        const ly = 13 + Math.sin(a) * 5.0;
        ell(lx, ly, 1.8, 1.8, (x, y, nx, ny) => pick(SILVER, 0.72 - nx * 0.3 - ny * 0.3, x, y, 0));
      }
    }, K);

    part(() => {
      for (let y = 21; y <= 63; y++) {
        const t = (y - 21) / 42;
        let hw = 12.2;
        if (t < 0.16) hw = 8.4 + Math.sin(t / 0.16 * Math.PI * 0.5) * 3.8;
        else if (t > 0.92) hw = 12.2 - ((t - 0.92) / 0.08) * 1.4;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.5);
          if (y > 60 && y > 60 + bOff) continue;
          if (y >= 59 + Math.round(bOff * 0.4)) {
            px(x, y, pick(BASE, 0.58 - nx * 0.32, x, y, 0.12));
          } else {
            const matteBand = (nx > -0.6 && nx < -0.18) ? 0.16 : 0;
            const diag = (x + y * 0.6) - (35 + sweep);
            if (diag > 0 && diag < 5.0 && y > 23 && y < 59) {
              px(x, y, col(diag > 1.3 && diag < 3.2 ? "#f2fbff" : "#b8e6fa"));
            } else {
              px(x, y, pick(SKY, 0.56 - nx * 0.34 - t * 0.14 + matteBand, x, y, 0.2));
            }
          }
        }
      }

      const dropY = 43;
      for (let y = dropY - 6; y <= dropY + 6; y++) {
        const dy = y - dropY;
        const hw = dy < 0 ? Math.max(0.5, 4.4 * (1 + dy / 6.5)) : 4.4 * Math.sqrt(Math.max(0, 1 - (dy / 6.2) * (dy / 6.2)));
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / (hw || 1);
          px(x, y, pick(DROP, 0.68 - nx * 0.32 - dy * 0.04, x, y, 0));
        }
      }
      px(cx - 2, dropY + 1, col("#ffffff"));
      px(cx - 1, dropY + 2, col("#ffffff"));

      for (let x = cx - 9; x <= cx + 9; x++) {
        const nx = (x - cx) / 9;
        const ly = 21 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 1.8);
        px(x, ly, pick(SILVER, 0.72 - nx * 0.3, x, ly, 0));
      }
    }, K);

    part(() => {
      for (let y = 8; y <= 21; y++) {
        const t = (y - 8) / 13;
        const hw = y === 8 ? 6.5 : 8.5;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const knurl = (y >= 11 && y <= 18 && x % 2 === 0) ? -0.1 : 0;
          const diag = (x + y * 0.6) - (35 + sweep);
          if (diag > 0 && diag < 4.0) {
            px(x, y, col("#ffffff"));
          } else {
            px(x, y, pick(SILVER, 0.65 - nx * 0.34 - t * 0.1 + knurl, x, y, 0.12));
          }
        }
      }
      ell(cx - 3, 10, 2.2, 0.9, col("#ffffff"));
    }, K);

    const t1 = (f + 6) % 48;
    const t2 = (f + 28) % 48;
    if (t1 < 10) glint(21, 28, [0, 1, 2, 3, 3, 2, 2, 1, 0, 0][t1]);
    if (t2 < 10) glint(48, 39, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][t2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_water_bottle_16bit;
},
function(){
const daily_alarm_clock_blue_16bit = (() => {
  const S = 68;
  const LOOP = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fill) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= (w + 0.25) * (w + 0.25)) {
          px(x, y, typeof fill === "function" ? fill(x, y, t) : fill);
        }
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const BLUE = ["#193264", "#27539c", "#3e78cc", "#6da9ee", "#b8dcff"];
  const SILVER = ["#485266", "#74849e", "#aabbd4", "#e0ebf6", "#ffffff"];
  const FACE = ["#b4bace", "#dce2ef", "#f4f7fc", "#ffffff"];
  const BRASS = ["#8f5e16", "#d89c2a", "#ffe680"];

  function drawBell(bx, by, tiltSide) {
    part(() => {
      for (let dy = -6; dy <= 4; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const rx = dx * Math.cos(tiltSide * 0.42) - dy * Math.sin(tiltSide * 0.42);
          const ry = dx * Math.sin(tiltSide * 0.42) + dy * Math.cos(tiltSide * 0.42);
          if (ry <= 2.4 && (rx * rx) / 68 + (ry * ry) / 48 <= 1) {
            const l = 0.68 - rx * 0.045 - ry * 0.06;
            px(bx + dx, by + dy, pick(SILVER, l, bx + dx, by + dy, 0.14));
          }
        }
      }
      px(bx + tiltSide * -2, by - 3, col("#ffffff"));
      px(bx + tiltSide * -3, by - 2, col("#ffffff"));
    }, K);
  }

  function drawScene(f) {
    const ring = f < 16;
    const jitterX = ring ? (f % 2 === 0 ? -1 : 1) : 0;
    const hopY = ring ? (f % 4 === 0 ? -1 : 0) : 0;
    const hammerX = ring ? (f % 2 === 0 ? -3 : 3) : 0;
    const cx = 34;
    const cy = 37 + hopY;

    part(() => {
      cap(cx - 10, 52, cx - 15, 58, 2.3, 2.7, (x, y) => pick(SILVER, 0.68 - (x - cx + 12) * 0.08, x, y, 0));
      cap(cx + 10, 52, cx + 15, 58, 2.3, 2.7, (x, y) => pick(SILVER, 0.56 - (x - cx - 12) * 0.08, x, y, 0));
    }, K);

    part(() => {
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.12) {
        const hx = cx + Math.cos(a) * 14;
        const hy = 20 + hopY + Math.sin(a) * 9.5;
        ell(hx, hy, 1.5, 1.5, (x, y, nx, ny) => pick(SILVER, 0.72 - ny * 0.3, x, y, 0));
      }
      cap(cx - 9, 25 + hopY, cx - 15, 18 + hopY, 1.6, 1.6, col("#9eb0c9"));
      cap(cx + 9, 25 + hopY, cx + 15, 18 + hopY, 1.6, 1.6, col("#9eb0c9"));
    }, K);

    drawBell(cx - 14 + jitterX, 17 + hopY, -1);
    drawBell(cx + 14 - jitterX, 17 + hopY, 1);

    part(() => {
      cap(cx, 22 + hopY, cx + hammerX, 15 + hopY, 1.2, 1.2, col("#c4d4e8"));
      ell(cx + hammerX, 14 + hopY, 2.4, 2.2, (x, y, nx, ny) => pick(SILVER, 0.78 - nx * 0.3 - ny * 0.3, x, y, 0));
    }, K);

    if (ring && (f % 4 < 2)) {
      part(() => {
        for (const side of [-1, 1]) {
          const sx = cx + side * 25;
          px(sx, 11, "#ffe868");
          px(sx + side, 14, "#ffffff");
          px(sx, 17, "#ffe868");
        }
      }, "#946414");
    }

    part(() => {
      ell(cx, cy, 19.2, 19.0, (x, y, nx, ny) => {
        const spec = (nx > -0.68 && nx < -0.25 && ny < -0.25 && ny > -0.78) ? 0.18 : 0;
        return pick(BLUE, 0.62 - nx * 0.36 - ny * 0.36 + spec, x, y, 0.16);
      });
      ell(cx, cy, 15.6, 15.4, (x, y, nx, ny) => {
        return pick(SILVER, 0.66 - nx * 0.34 - ny * 0.34, x, y, 0.12);
      });
      ell(cx, cy, 13.0, 12.8, (x, y, nx, ny) => {
        return pick(FACE, 0.76 - nx * 0.22 - ny * 0.22, x, y, 0.1);
      });

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
        const major = i % 3 === 0;
        const tx = cx + Math.cos(a) * (major ? 10.0 : 10.8);
        const ty = cy + Math.sin(a) * (major ? 10.0 : 10.8);
        if (major) {
          ell(tx, ty, 0.9, 0.9, col("#251728"));
        } else {
          px(tx, ty, col("#5c6882"));
        }
      }

      const hAng = -Math.PI * 0.5 - Math.PI / 6;
      const mAng = -Math.PI * 0.5 + (f / LOOP) * Math.PI * 2 * 0.08 + 0.35;
      cap(cx, cy, cx + Math.cos(hAng) * 6.5, cy + Math.sin(hAng) * 6.5, 1.1, 0.9, col("#251728"));
      cap(cx, cy, cx + Math.cos(mAng) * 9.5, cy + Math.sin(mAng) * 9.5, 0.9, 0.7, col("#251728"));
      cap(cx, cy, cx + Math.cos(2.35) * 8.2, cy + Math.sin(2.35) * 8.2, 0.6, 0.5, col("#e03e44"));
      ell(cx, cy, 1.8, 1.8, (x, y, nx, ny) => pick(BRASS, 0.72 - nx * 0.3 - ny * 0.3, x, y, 0));
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_alarm_clock_blue_16bit;
},
function(){
const daily_bath_duck_16bit = (() => {
  const S = 68;
  const LOOP = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    let v = rgbCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    rgbCache[hex] = v;
    return v;
  }

  let cur = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function pick(ramp, t, x, y, dith) {
    const b = dith ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith : 0;
    const idx = Math.floor(t * ramp.length + b);
    return col(ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx]);
  }

  function ell(cx, cy, rx, ry, fill) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const hw = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        px(x, y, typeof fill === "function" ? fill(x, y, (x - cx) / rx, (y - cy) / ry) : fill);
      }
    }
  }

  function part(fn, edge = K) {
    const ec = edge ? col(edge) : 0;
    cur = temp; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const DUCK = ["#a45c10", "#d98916", "#f5b822", "#ffe042", "#fff27a", "#ffffba"];
  const WING = ["#94520e", "#c97a12", "#ebaa1c", "#ffd646", "#fff08c"];
  const BILL = ["#8c2c0e", "#c84e12", "#f27e1c", "#ffad48"];
  const WATER = ["#236e9e", "#46a6d8", "#86d8f4", "#ccf4ff"];
  const FOAM = ["#b8d8ee", "#e2f2fc", "#ffffff"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.1;
    const rock = Math.sin(ph - 0.5) * 0.085;
    const cosR = Math.cos(rock), sinR = Math.sin(rock);
    const pivX = 34, pivY = 38 + bob;
    const rx = (lx, ly) => pivX + lx * cosR - ly * sinR;
    const ry = (lx, ly) => pivY + lx * sinR + ly * cosR;

    part(() => {
      for (let i = 0; i < 6; i++) {
        const px_ = 16 + i * 7.2;
        const py_ = 46 + Math.sin(ph * 1.0 + i * 1.2) * 1.3;
        ell(px_, py_, 5.2, 3.6, (x, y, nx, ny) => pick(FOAM, 0.72 - ny * 0.3, x, y, 0));
      }
    }, "#7392b4");

    part(() => {
      for (let y = -16; y <= 14; y++) {
        for (let x = -22; x <= 20; x++) {
          const bodyDist = ((x + 2) * (x + 2)) / 320 + ((y - 2) * (y - 2)) / 138;
          const tailDist = x < -8 && y < 4 ? (((x + 16) * (x + 16)) / 42 + ((y + 2 + (x + 16) * 0.45) * (y + 2 + (x + 16) * 0.45)) / 36) : 9;
          if (bodyDist <= 1 || tailDist <= 1) {
            const l = 0.65 - (x / 22) * 0.25 - (y / 14) * 0.32;
            const glint = (x < -8 && y > -8 && y < -2) ? 0.16 : 0;
            px(rx(x, y), ry(x, y), pick(DUCK, l + glint, Math.round(rx(x, y)), Math.round(ry(x, y)), 0.16));
          }
        }
      }

      for (let y = -12; y <= 4; y++) {
        for (let x = -11; x <= 9; x++) {
          const wx = x + 1, wy = y - 3;
          const d = (wx * wx) / 96 + (wy * wy) / 42;
          if (d <= 1 && (wx < 0 || Math.abs(wy) < 5.5 - wx * 0.35)) {
            const edge = d > 0.78 ? -0.18 : 0;
            px(rx(wx - 2, wy + 5), ry(wx - 2, wy + 5), pick(WING, 0.68 - wx * 0.025 - wy * 0.05 + edge, Math.round(rx(wx - 2, wy + 5)), Math.round(ry(wx - 2, wy + 5)), 0.12));
          }
        }
      }

      for (let y = -28; y <= -7; y++) {
        for (let x = -1; x <= 21; x++) {
          const hx = x - 10, hy = y + 17;
          const headD = (hx * hx) / 118 + (hy * hy) / 108;
          const tuftD = ((hx + 2) * (hx + 2)) / 14 + ((hy + 10) * (hy + 10)) / 10;
          if (headD <= 1 || tuftD <= 1) {
            const l = 0.68 - (hx / 12) * 0.28 - (hy / 11) * 0.32;
            px(rx(x, y), ry(x, y), pick(DUCK, l, Math.round(rx(x, y)), Math.round(ry(x, y)), 0.16));
          }
        }
      }
      ell(rx(6, -23), ry(6, -23), 3.4, 1.8, col("#ffffba"));
      ell(rx(11, -13), ry(11, -13), 2.1, 1.3, col("#ff9a7e"));

      const blink = f >= 28 && f <= 30;
      if (blink) {
        px(rx(11, -18), ry(11, -18), col(K));
        px(rx(12, -18), ry(12, -18), col(K));
        px(rx(13, -18), ry(13, -18), col(K));
      } else {
        ell(rx(13, -18), ry(13, -18), 2.1, 2.2, col(K));
        px(rx(12, -19), ry(12, -19), col("#ffffff"));
      }
    }, K);

    part(() => {
      for (let y = -16; y <= -9; y++) {
        for (let x = 18; x <= 27; x++) {
          const bx = x - 21, by = y + 13;
          if ((bx * bx) / 36 + (by * by) / 12 <= 1) {
            const smile = (Math.abs(by - 0.8) < 0.5 && bx > -1 && bx < 4) ? -0.35 : 0;
            px(rx(x, y), ry(x, y), pick(BILL, 0.72 - bx * 0.05 - by * 0.09 + smile, Math.round(rx(x, y)), Math.round(ry(x, y)), 0.12));
          }
        }
      }
      px(rx(20, -14), ry(20, -14), col("#ffd280"));
    }, K);

    part(() => {
      for (let y = 46; y <= 58; y++) {
        const t = (y - 46) / 12;
        const hw = 25.5 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.15) * 0.9, 2)));
        for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
          const nx = (x - 34) / (hw || 1);
          const wave = Math.sin(nx * 5.0 - ph * 2) * 0.8;
          if (y < 47.4 + wave) continue;
          const sheen = Math.sin(nx * 4 + ph) * 0.08;
          px(x, y, pick(WATER, 0.65 - t * 0.42 - Math.abs(nx) * 0.16 + sheen, x, y, 0.16));
        }
      }
      const foamFront = [
        { x: 13, y: 49, r: 4.0 },
        { x: 24, y: 50, r: 4.6 },
        { x: 37, y: 50, r: 4.2 },
        { x: 50, y: 49, r: 4.4 }
      ];
      for (let i = 0; i < foamFront.length; i++) {
        const fp = foamFront[i];
        const fy = fp.y + Math.sin(ph + i * 1.6) * 0.9;
        ell(fp.x, fy, fp.r, fp.r * 0.68, (x, y, nx, ny) => pick(FOAM, 0.72 - ny * 0.35, x, y, 0));
      }
    }, K);

    const bubs = [
      { bx: 11, by0: 41, phase: 0.0, rMax: 3.4 },
      { bx: 59, by0: 32, phase: 0.12, rMax: 3.0 }
    ];
    for (const b of bubs) {
      const life = ((f / LOOP) + b.phase) % 1;
      const by = b.by0 - life * 22;
      const bx = b.bx + Math.sin(life * Math.PI * 2 + b.phase * 5) * 2.0;
      if (life < 0.82 && by >= 8) {
        const r = b.rMax * (0.6 + Math.sin(life / 0.82 * Math.PI) * 0.4);
        part(() => {
          ell(bx, by, r, r, (x, y, nx, ny) => {
            if (Math.sqrt(nx * nx + ny * ny) < 0.68) return col("#edfaff");
            return col(nx > 0 ? "#ffc0e8" : "#8cecff");
          });
          px(bx - 1, by - 1, col("#ffffff"));
        }, "#4d82a8");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    main.fill(0);
    temp.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_bath_duck_16bit;
}
]);
