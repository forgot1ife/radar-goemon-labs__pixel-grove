window.pixelBatch("8981-16bit",[
function(){
const furn_round_stool_16bit = (() => {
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
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) {
          main[i] = ec;
        }
      }
    }
    for (let y = bx0 >= 0 ? Math.max(0, by0) : 0; y <= Math.min(S - 1, by1); y++) {
      temp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
  }

  const LEG_DARK = ["#3d1e14", "#5c2f1d", "#7f4627", "#a66335"];
  const LEG_LIGHT = ["#532818", "#7d4426", "#aa6736", "#d4904d", "#f0ba72"];
  const RIM_WOOD = ["#4a2316", "#6e3820", "#9c562c", "#c87d40", "#e6a75f", "#fbd088"];
  const TOP_WOOD = ["#8f5129", "#b36f38", "#d4944e", "#ebb86c", "#f9d68f", "#ffebb5"];
  const BRASS = ["#6f4618", "#b37b25", "#ebc24d", "#fff09c"];

  function drawLeg(x0, y0, x1, y1, r0, r1, ramp) {
    part(() => {
      cap(x0, y0, x1, y1, r0, r1, (x, y, t, perp) => {
        const shade = 0.56 - perp * 0.44 - t * 0.14;
        const grain = ((Math.round(x * 0.8 + y * 0.35) % 4) === 0 && t > 0.15 && t < 0.85) ? -0.14 : 0;
        return pick(ramp, shade + grain, x, y, 0.25);
      });
      px(x1 - 1, y1, col("#341812"));
      px(x1, y1, col("#341812"));
      px(x1 + 1, y1, col("#4d2518"));
      if (r1 >= 2.2) {
        px(x0 - 1, y0 + 2, col(ramp[ramp.length - 1]));
      }
    }, K);
  }

  function drawRung(x0, y0, x1, y1, r, ramp) {
    part(() => {
      cap(x0, y0, x1, y1, r, r, (x, y, t, perp) => {
        const endAO = Math.min(t, 1 - t) < 0.18 ? -0.22 : 0;
        const l = 0.54 - perp * 0.48 + endAO;
        return pick(ramp, l, x, y, 0.2);
      });
    }, K);
  }

  function drawScene(f) {
    const u = f / LOOP;
    const tap1 = Math.sin(u * Math.PI * 2);
    const bounceWave = Math.abs(Math.sin(u * Math.PI * 2));
    const bob = Math.round(bounceWave * bounceWave * 2.2);
    const tilt = Math.sin(u * Math.PI * 2) * 0.9;
    const seatY = 17 + bob;
    const seatCX = 34 + Math.round(tilt * 0.6);
    const apronY = seatY + 12;

    const footSpread = bob * 0.7;

    drawLeg(26, apronY - 1, 21 - footSpread * 0.6, 54, 2.7, 2.1, LEG_DARK);
    drawLeg(42, apronY - 1, 47 + footSpread * 0.6, 54, 2.7, 2.1, LEG_DARK);

    drawRung(22 - footSpread * 0.3, 41 + Math.round(bob * 0.4), 46 + footSpread * 0.3, 41 + Math.round(bob * 0.4), 1.9, LEG_DARK);

    part(() => {
      ell(seatCX, apronY + 1, 16.5, 5.2, (x, y, nx, ny) => {
        return pick(["#2b1410", "#422018", "#5f3120"], 0.45 - nx * 0.35 - ny * 0.3, x, y, 0.2);
      });
    }, K);

    drawRung(18 - footSpread * 0.4, 46 + Math.round(bob * 0.3), 34, 49 + Math.round(bob * 0.3), 2.1, LEG_LIGHT);
    drawRung(34, 49 + Math.round(bob * 0.3), 50 + footSpread * 0.4, 46 + Math.round(bob * 0.3), 2.1, LEG_LIGHT);

    drawLeg(22 + Math.round(tilt * 0.3), apronY + 1, 14 - footSpread, 59, 3.3, 2.5, LEG_LIGHT);
    drawLeg(46 + Math.round(tilt * 0.3), apronY + 1, 54 + footSpread, 59, 3.3, 2.5, LEG_LIGHT);

    drawRung(17 - footSpread * 0.5, 48 + Math.round(bob * 0.3), 51 + footSpread * 0.5, 48 + Math.round(bob * 0.3), 2.2, LEG_LIGHT);

    part(() => {
      const yTop = seatY;
      const yBot = seatY + 10;
      const rx = 24.5;
      const ry = 9.2;
      for (let y = yTop; y <= yBot + Math.ceil(ry); y++) {
        for (let x = Math.floor(seatCX - rx - 1); x <= Math.ceil(seatCX + rx + 1); x++) {
          const nx = (x - seatCX) / rx;
          const dy = y - yBot;
          if (Math.abs(nx) <= 1 && y >= yTop && dy <= ry * Math.sqrt(Math.max(0, 1 - nx * nx))) {
            const topNy = (y - yTop) / ry;
            if (y < yBot && topNy * topNy + nx * nx > 1 && y < yTop + 1) continue;
            const ring = Math.sin(nx * 5.2 + y * 0.15) * 0.08;
            const light = 0.58 - nx * 0.42 - (y - yTop) / 14 * 0.25 + ring;
            px(x, y, pick(RIM_WOOD, light, x, y, 0.25));
          }
        }
      }
      ell(seatCX, yTop + 1, rx - 0.8, ry - 0.6, (x, y, nx, ny) => {
        const dx = nx * 1.15 - 0.08;
        const dy = ny * 1.05 + 0.04;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const knot = Math.sqrt((nx + 0.36) * (nx + 0.36) * 2.2 + (ny - 0.12) * (ny - 0.12) * 3.5);
        const grain = Math.sin(dist * 14.5 + Math.sin(nx * 3.5) * 0.9) * 0.09;
        const knotDip = knot < 0.3 ? -0.22 * (1 - knot / 0.3) : 0;
        const l = 0.72 - nx * 0.28 - ny * 0.32 + grain + knotDip;
        return pick(TOP_WOOD, l, x, y, 0.2);
      });
      ell(seatCX - 9, yTop - 3, 6.5, 2.2, col("#fff0c4"));
      ell(seatCX - 6, yTop - 4, 3.5, 1.1, col("#fff8dc"));
      for (let i = -3; i <= 3; i++) {
        const gx = seatCX + Math.round(i * 6.2);
        const gy = yBot + Math.round(Math.sqrt(Math.max(0, 1 - (i * 0.25) * (i * 0.25))) * (ry - 0.4));
        if (i !== 0 && Math.abs(i) < 3) px(gx, gy - 2, col("#442016"));
      }
      for (const side of [-1, 1]) {
        const bx = seatCX + side * 13;
        const by = yBot + 4;
        ell(bx, by, 1.7, 1.7, (x, y, nx, ny) => pick(BRASS, 0.65 - nx * 0.4 - ny * 0.4, x, y, 0));
        px(bx - 1, by - 1, col("#fff5b8"));
      }
      for (let x = seatCX - 22; x <= seatCX + 22; x++) {
        const nx = (x - seatCX) / rx;
        if (Math.abs(nx) < 0.98) {
          const yRim = Math.round(yTop + ry * Math.sqrt(1 - nx * nx));
          px(x, yRim, col(nx < 0.2 ? "#ffdf99" : "#b86d35"));
        }
      }
    }, K);

    if (bob >= 2) {
      const sparkSide = tap1 >= 0 ? -1 : 1;
      const sx = sparkSide < 0 ? 9 : 58;
      const sy = 56;
      part(() => {
        px(sx, sy, "#fff4b8");
        px(sx - sparkSide, sy - 2, "#ffe084");
        px(sx + sparkSide, sy + 1, "#ffe084");
      }, K);
    }
    if (f === 0 || f === 12) {
      const dx = f === 0 ? 55 : 12;
      part(() => {
        px(dx, 12, "#fff8d6");
        px(dx - 1, 12, "#ffe488");
        px(dx + 1, 12, "#ffe488");
        px(dx, 11, "#ffe488");
        px(dx, 13, "#ffe488");
      }, K);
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
return furn_round_stool_16bit;
},
function(){
const furn_coat_rack_16bit = (() => {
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

  const WOOD = ["#3d1b14", "#632e1c", "#8f4929", "#ba6c3a", "#de9959", "#f4c887"];
  const WOOD_DARK = ["#2f1410", "#4f2317", "#733720", "#99502c"];
  const BRASS = ["#6f4618", "#b37b25", "#e8be4a", "#fff09c"];
  const HAT_RED = ["#541120", "#87192b", "#ba2633", "#e64843", "#ff7d66", "#ffbaa4"];
  const SCARF_BLUE = ["#182b57", "#264785", "#396ebe", "#5c9ce6", "#96cbff", "#d4edff"];
  const STRIPE_CREAM = ["#9aa8c4", "#ced9eb", "#edf2fa", "#ffffff"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const poleX = 35;

    part(() => {
      cap(poleX, 53, 21, 61, 3.0, 2.3, (x, y, t, p) => pick(WOOD_DARK, 0.52 - p * 0.35 - t * 0.12, x, y, 0.2));
      cap(poleX, 53, 49, 61, 3.0, 2.3, (x, y, t, p) => pick(WOOD_DARK, 0.45 + p * 0.3 - t * 0.12, x, y, 0.2));
    }, K);

    part(() => {
      cap(poleX + 2, 23, poleX + 12, 16, 2.1, 1.5, (x, y, t, p) => pick(WOOD, 0.6 - p * 0.35, x, y, 0.15));
      ell(poleX + 13, 15, 2.3, 2.3, (x, y, nx, ny) => pick(BRASS, 0.65 - nx * 0.4 - ny * 0.4, x, y, 0));
      cap(poleX - 2, 25, poleX - 14, 18, 2.1, 1.5, (x, y, t, p) => pick(WOOD_DARK, 0.58 - p * 0.35, x, y, 0.15));
      ell(poleX - 15, 17, 2.2, 2.2, (x, y, nx, ny) => pick(BRASS, 0.62 - nx * 0.4 - ny * 0.4, x, y, 0));
    }, K);

    part(() => {
      for (let y = 13; y <= 58; y++) {
        let w = 2.6;
        if (y >= 17 && y <= 20) w = 3.5;
        else if (y >= 33 && y <= 37) w = 3.6 + (y === 35 ? 0.5 : 0);
        else if (y >= 48 && y <= 53) w = 4.2 + (y - 48) * 0.4;
        else if (y >= 54) w = 5.4;
        const hw = Math.round(w);
        for (let x = poleX - hw; x <= poleX + hw; x++) {
          const nx = (x - poleX) / w;
          const sheen = nx < -0.35 ? 0.15 : 0;
          const l = 0.54 - nx * 0.46 + sheen + (y % 7 === 0 ? -0.05 : 0);
          px(x, y, pick(WOOD, l, x, y, 0.2));
        }
      }
      ell(poleX, 11, 3.0, 2.6, (x, y, nx, ny) => pick(BRASS, 0.65 - nx * 0.4 - ny * 0.4, x, y, 0));
    }, K);

    part(() => {
      cap(poleX - 2, 53, 18, 63, 3.4, 2.6, (x, y, t, p) => pick(WOOD, 0.6 - p * 0.42 - t * 0.08, x, y, 0.2));
      ell(17, 64, 3.0, 2.0, (x, y, nx, ny) => pick(WOOD, 0.5 - ny * 0.4, x, y, 0));
      cap(poleX + 2, 53, 52, 63, 3.4, 2.6, (x, y, t, p) => pick(WOOD, 0.52 - p * 0.35 - t * 0.1, x, y, 0.2));
      ell(53, 64, 3.0, 2.0, (x, y, nx, ny) => pick(WOOD, 0.46 - ny * 0.4, x, y, 0));
      cap(poleX, 55, poleX, 65, 3.2, 2.6, (x, y, t, p) => pick(WOOD, 0.56 - p * 0.4, x, y, 0.2));
      ell(poleX, 65, 3.2, 1.9, (x, y, nx, ny) => pick(WOOD_DARK, 0.48 - ny * 0.3, x, y, 0));
    }, K);

    part(() => {
      cap(poleX - 2, 26, poleX - 11, 21, 2.1, 1.6, (x, y, t, p) => pick(WOOD, 0.62 - p * 0.38, x, y, 0.15));
      cap(poleX + 2, 26, poleX + 12, 21, 2.2, 1.6, (x, y, t, p) => pick(WOOD, 0.58 - p * 0.38, x, y, 0.15));
    }, K);

    part(() => {
      const collarCX = poleX + 1, collarCY = 25;
      ell(collarCX, collarCY, 6.0, 3.3, (x, y, nx, ny) => {
        const rib = (Math.floor((x + y) / 2) % 2 === 0) ? 0.08 : -0.06;
        return pick(SCARF_BLUE, 0.56 - nx * 0.3 - ny * 0.32 + rib, x, y, 0.16);
      });
      const tail1Pts = [];
      for (let s = 0; s <= 22; s++) {
        const t = s / 22;
        const sway = Math.sin(ph - t * 2.2) * (1.2 + t * 5.0) + t * 6.5;
        tail1Pts.push([poleX + 6 + t * 7.5 + sway, 25 + s * 1.1]);
      }
      for (let s = 0; s < tail1Pts.length; s++) {
        const t = s / 22;
        const [tx, ty] = tail1Pts[s];
        const hw = 2.6 + t * 0.9;
        const isStripe = (s >= 6 && s <= 7) || (s >= 14 && s <= 15) || (s >= 19 && s <= 20);
        for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
          const nx = ox / hw;
          const ramp = isStripe ? STRIPE_CREAM : SCARF_BLUE;
          const fold = Math.sin(nx * 2.8 + t * 2.2) * 0.12;
          px(tx + ox, ty, pick(ramp, 0.56 - nx * 0.38 + fold, Math.round(tx + ox), Math.round(ty), 0.14));
        }
      }
      const end1 = tail1Pts[tail1Pts.length - 1];
      for (let k = -2; k <= 2; k += 2) {
        const fs = Math.sin(ph - 2.7 + k * 0.35) * 1.1;
        cap(end1[0] + k, end1[1], end1[0] + k + 0.9 + fs, end1[1] + 4.0, 0.65, 0.55, col(k === 0 ? "#e8f2ff" : "#5c9ce6"));
      }
    }, K);

    part(() => {
      const tail2Pts = [];
      for (let s = 0; s <= 17; s++) {
        const t = s / 17;
        const sway = Math.sin(ph - t * 2.4 + 0.8) * (0.9 + t * 4.0) + t * 3.8;
        tail2Pts.push([poleX + 3 + t * 3.2 + sway, 26 + s * 1.1]);
      }
      for (let s = 0; s < tail2Pts.length; s++) {
        const t = s / 17;
        const [tx, ty] = tail2Pts[s];
        const hw = 2.4 + t * 0.7;
        const isStripe = (s >= 5 && s <= 6) || (s >= 12 && s <= 13);
        for (let ox = -Math.ceil(hw); ox <= Math.ceil(hw); ox++) {
          const nx = ox / hw;
          const ramp = isStripe ? STRIPE_CREAM : SCARF_BLUE;
          px(tx + ox, ty, pick(ramp, 0.64 - nx * 0.36, Math.round(tx + ox), Math.round(ty), 0.12));
        }
      }
      const end2 = tail2Pts[tail2Pts.length - 1];
      for (let k = -2; k <= 2; k += 2) {
        const fs = Math.sin(ph - 3.0 + k * 0.3) * 0.9;
        cap(end2[0] + k, end2[1], end2[0] + k + 0.7 + fs, end2[1] + 3.4, 0.65, 0.55, col("#edf5ff"));
      }
      ell(poleX + 4, 25, 3.4, 2.8, (x, y, nx, ny) => pick(SCARF_BLUE, 0.66 - nx * 0.34 - ny * 0.3, x, y, 0.14));
      px(poleX + 3, 24, col("#d4edff"));
    }, K);

    part(() => {
      const hx = 24 + Math.round(Math.sin(ph) * 0.6);
      const hy = 15;
      for (let y = hy - 9; y <= hy + 5; y++) {
        for (let x = hx - 14; x <= hx + 14; x++) {
          const rx = (x - hx) + (y - hy) * 0.34;
          const ry = (y - hy) - (x - hx) * 0.34;
          if (ry >= -0.6 && ry <= 4.2 && (rx * rx) / 145 + ((ry - 1.5) * (ry - 1.5)) / 10 <= 1) {
            const nx = rx / 12, ny = (ry - 1.5) / 3.2;
            const under = ry > 2.4 ? -0.25 : 0;
            px(x, y, pick(HAT_RED, 0.56 - nx * 0.25 - ny * 0.3 + under, x, y, 0.18));
          }
          const crownY = ry + 3.8;
          if (crownY >= -6.5 && crownY <= 2.2 && (rx * rx) / 72 + (crownY * crownY) / 38 <= 1) {
            const nx = rx / 8.5, ny = crownY / 6.2;
            if (crownY >= -0.2 && crownY <= 1.8) {
              px(x, y, pick(["#3a1019", "#691624", "#9e2432"], 0.6 - nx * 0.35, x, y, 0));
              if (Math.abs(rx + 2) <= 1.4 && Math.abs(crownY - 0.8) <= 0.8) px(x, y, col("#ffdf7a"));
            } else {
              const dent = crownY < -4.2 && Math.abs(rx) < 3.0 ? -0.18 : 0;
              px(x, y, pick(HAT_RED, 0.66 - nx * 0.32 - ny * 0.3 + dent, x, y, 0.18));
            }
          }
        }
      }
      px(hx - 4, hy - 6, col("#ffbaa4"));
      px(hx - 3, hy - 7, col("#ffe0d6"));
      px(hx - 5, hy - 5, col("#ff8d75"));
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
return furn_coat_rack_16bit;
},
function(){
const app_electric_steamer_16bit = (() => {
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

  const WHITE = ["#7a879e", "#a9b6cb", "#d4dfed", "#edf3fa", "#ffffff"];
  const GLASS = ["#5e8fae", "#84b9d6", "#b2dcf0", "#d9f2fc", "#f2fbff"];
  const TEAL = ["#1c6666", "#2c9991", "#57ccc0", "#a6f4e6"];
  const FOOT = ["#2c3140", "#495368"];

  function drawTier(cx, yTop, h, rx, ry, tierIndex, f) {
    const ph = (f / LOOP) * Math.PI * 2;
    part(() => {
      ell(cx - rx - 2, yTop + 4, 3.2, 2.2, (x, y, nx, ny) => pick(WHITE, 0.7 - nx * 0.25 - ny * 0.3, x, y, 0));
      ell(cx + rx + 2, yTop + 4, 3.2, 2.2, (x, y, nx, ny) => pick(WHITE, 0.5 - nx * 0.25 - ny * 0.3, x, y, 0));
    }, K);

    part(() => {
      for (let y = yTop; y <= yTop + h; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const nx = (x - cx) / rx;
          if (Math.abs(nx) > 1) continue;
          const arcOff = Math.round(Math.sqrt(1 - nx * nx) * ry);
          if (y < yTop + 2 && (y - yTop) < 2 - arcOff) continue;
          if (y > yTop + h - 4 && y > yTop + h - 4 + arcOff * 0.65) continue;
          let c = pick(GLASS, 0.55 - nx * 0.32 - (y - yTop) / h * 0.14, x, y, 0.18);
          if (nx < -0.58 && nx > -0.82 && (y - yTop) > 2 && (y - yTop) < h - 3) c = col("#ffffff");
          if (nx > 0.66 && nx < 0.78 && (y - yTop) > 3 && (y - yTop) < h - 4) c = col("#e8f8ff");
          px(x, y, c);
        }
      }

      if (tierIndex === 0) {
        ell(cx - 7, yTop + h - 5, 5.2, 3.4, (x, y, nx, ny) => pick(["#4f9454", "#6ec264", "#9be382"], 0.65 - ny * 0.4 - nx * 0.2, x, y, 0.2));
        ell(cx + 5, yTop + h - 5, 6.2, 3.8, (x, y, nx, ny) => pick(["#ccb38d", "#ebd9b7", "#fff5de"], 0.7 - ny * 0.35 - nx * 0.2, x, y, 0.15));
      } else {
        ell(cx - 6, yTop + h - 5, 5.6, 3.6, (x, y, nx, ny) => pick(["#d4a672", "#eed0a0", "#fff4d6"], 0.72 - ny * 0.35, x, y, 0.15));
        ell(cx + 7, yTop + h - 5, 4.8, 3.0, (x, y, nx, ny) => pick(["#c85f24", "#ee8b38", "#ffc268"], 0.68 - ny * 0.4, x, y, 0.15));
      }

      for (let i = 0; i < 4; i++) {
        const sShift = (f * 0.45 + i * 6 + tierIndex * 3) % (h + 2);
        const sy = yTop + h - 2 - sShift;
        if (sy > yTop + 1 && sy < yTop + h - 1) {
          const sx = cx + Math.sin(ph + i * 1.9 + tierIndex) * 9;
          const r = 3.2 - (sShift / h) * 1.4;
          ell(sx, sy, r + 1.0, r * 0.7, col("#f0faff"));
          ell(sx - 1, sy, r * 0.7, r * 0.45, col("#ffffff"));
        }
      }

      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1) continue;
        const arcOff = Math.round(Math.sqrt(1 - nx * nx) * (ry * 0.65));
        px(x, yTop + arcOff - 2, col("#ffffff"));
        px(x, yTop + arcOff - 1, pick(WHITE, 0.6 - nx * 0.32, x, yTop, 0));
        px(x, yTop + arcOff, pick(WHITE, 0.45 - nx * 0.32, x, yTop, 0));
      }
      for (let x = cx - rx + 1; x <= cx + rx - 1; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1) continue;
        const arcOff = Math.round(Math.sqrt(1 - nx * nx) * (ry * 0.65));
        if (nx > -0.78 && nx < -0.58) {
          for (let yy = yTop + arcOff + 2; yy < yTop + h - 4; yy++) px(x, yy, col("#ffffff"));
        }
      }
    }, K);
  }

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 36;

    part(() => {
      ell(cx - 14, 63, 4.2, 2.2, (x, y, nx, ny) => pick(FOOT, 0.5 - ny * 0.4, x, y, 0));
      ell(cx + 14, 63, 4.2, 2.2, (x, y, nx, ny) => pick(FOOT, 0.4 - ny * 0.4, x, y, 0));
    }, K);

    part(() => {
      for (let y = 47; y <= 62; y++) {
        const t = (y - 47) / 15;
        const rx = 20.5 + t * 2.5;
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const nx = (x - cx) / rx;
          if (Math.abs(nx) > 1) continue;
          const bOff = Math.round(Math.sqrt(1 - nx * nx) * 4.2);
          if (y > 58 && y > 58 + bOff) continue;
          const sheen = nx < -0.35 && nx > -0.62 ? 0.14 : 0;
          px(x, y, pick(WHITE, 0.62 - nx * 0.34 - t * 0.16 + sheen, x, y, 0.2));
        }
      }
      for (let x = cx - 21; x <= cx + 21; x++) {
        const nx = (x - cx) / 21;
        const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.8);
        px(x, 47 + bOff, pick(TEAL, 0.58 - nx * 0.3, x, 47, 0));
        px(x, 48 + bOff, pick(TEAL, 0.42 - nx * 0.3, x, 48, 0));
      }
      ell(cx - 8, 56, 4.0, 3.6, (x, y, nx, ny) => pick(WHITE, 0.55 - nx * 0.4 - ny * 0.3, x, y, 0));
      ell(cx - 8, 56, 2.3, 2.1, (x, y, nx, ny) => pick(["#606c82", "#8e9cb4", "#c8d6e8"], 0.6 - nx * 0.4 - ny * 0.4, x, y, 0));
      px(cx - 8, 54, col("#251728"));
      const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
      ell(cx + 8, 56, 2.0, 1.8, col(pulse > 0.5 ? "#ff9248" : "#e85c2a"));
      px(cx + 7, 55, col("#fff0a8"));
      for (let k = -2; k <= 2; k += 2) px(cx + 1 + k, 56, col("#6f7e98"));
    }, K);

    drawTier(cx, 35, 13, 19.5, 4.2, 0, f);
    drawTier(cx, 23, 13, 19.5, 4.2, 1, f);

    const lidRattle = (f % 12 === 0 || f % 12 === 6) ? -1 : 0;
    part(() => {
      const ly = 23 + lidRattle;
      for (let y = ly - 7; y <= ly + 2; y++) {
        const v = Math.max(0, Math.min(1, (ly + 1 - y) / 8));
        const rx = 19.5 * Math.sqrt(1 - v * v * 0.55);
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const nx = (x - cx) / (rx || 1);
          const arcOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.5);
          if (y > ly - 1 && y > ly - 1 + arcOff) continue;
          let c = pick(GLASS, 0.72 - nx * 0.28 - (ly - y) * 0.02, x, y, 0.15);
          if (nx < -0.25 && nx > -0.62 && y < ly) c = col("#ffffff");
          px(x, y, c);
        }
      }
      ell(cx, ly - 7, 5.2, 2.6, (x, y, nx, ny) => pick(WHITE, 0.78 - nx * 0.3 - ny * 0.3, x, y, 0));
      px(cx - 2, ly - 8, col("#ffffff"));
      px(cx - 10, ly - 4, col("#251728"));
      px(cx - 9, ly - 4, col("#49637a"));
      px(cx + 9, ly - 4, col("#251728"));
      px(cx + 10, ly - 4, col("#49637a"));
    }, K);

    part(() => {
      for (let i = 0; i < 3; i++) {
        const baseX = cx - 9 + i * 9;
        for (let k = 0; k < 12; k++) {
          const t = k / 11;
          const y = 17.5 - t * 11.5;
          const wave = Math.sin(t * 4.2 - ph * 2 + i * 2.1) * (1.2 + t * 1.9);
          const x = baseX + wave;
          const w = t < 0.7 ? 1.5 - t * 0.5 : Math.max(0.6, 1.15 - (t - 0.7) * 1.8);
          ell(x, y, w, w * 0.8, (px_, py_, nx, ny) => col(ny > 0.2 ? "#e2eefb" : "#ffffff"));
        }
      }
    }, "#96acc9");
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
return app_electric_steamer_16bit;
},
function(){
const app_panel_heater_16bit = (() => {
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

  const WHITE = ["#7f8da6", "#aebcd2", "#d8e2ef", "#f0f5fb", "#ffffff"];
  const SIDE = ["#5d6b82", "#7a89a2", "#9ba9c0"];
  const HEAT = ["#cc4414", "#f0721c", "#ffaa38", "#ffdf78", "#fff3bd"];
  const DARK = ["#2f3646", "#4f5970"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    part(() => {
      for (let i = 0; i < 4; i++) {
        const baseX = 18 + i * 9;
        for (let k = 0; k < 14; k++) {
          const t = k / 13;
          const y = 23 - t * 14.5;
          if (y < 7) continue;
          const wave = Math.sin(t * 3.6 - ph * 2 + i * 1.55) * (0.9 + t * 1.4);
          const x = baseX + wave;
          const r = 1.35 - t * 0.55;
          const rampIdx = Math.max(1, Math.min(HEAT.length - 1, Math.floor((0.92 - t * 0.52) * HEAT.length + (glow - 0.5) * 0.5)));
          const color = col(HEAT[rampIdx]);
          for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
            for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
              if (ox * ox + oy * oy <= r * r + 0.2) px(x + ox, y + oy, color);
            }
          }
        }
      }
    }, "#d97a38");

    part(() => {
      for (const fx of [18, 45]) {
        cap(fx, 56, fx - 5, 60, 2.0, 1.8, (x, y) => pick(WHITE, 0.55 - (y - 56) * 0.1, x, y, 0));
        cap(fx, 56, fx + 5, 60, 2.0, 1.8, (x, y) => pick(WHITE, 0.42 - (y - 56) * 0.1, x, y, 0));
        ell(fx - 5, 61, 2.1, 1.6, (x, y, nx, ny) => pick(DARK, 0.5 - ny * 0.4, x, y, 0));
        ell(fx + 5, 61, 2.1, 1.6, (x, y, nx, ny) => pick(DARK, 0.4 - ny * 0.4, x, y, 0));
      }
    }, K);

    part(() => {
      for (let y = 24; y <= 55; y++) {
        const t = (y - 24) / 31;
        for (let x = 51; x <= 57; x++) {
          const sx = (x - 51) / 6;
          if (y === 24 && sx > 0.65) continue;
          if (y === 55 && sx > 0.65) continue;
          px(x, y, pick(SIDE, 0.68 - sx * 0.45 - t * 0.18, x, y, 0.18));
        }
      }
      ell(54, 34, 1.7, 2.0, (x, y, nx, ny) => pick(DARK, 0.6 - nx * 0.4 - ny * 0.4, x, y, 0));
      px(54, 33, col("#8896ae"));
      const ledColor = glow > 0.5 ? "#ffaa38" : "#e85c24";
      px(54, 42, col(ledColor));
      px(54, 43, col("#fff0a8"));
    }, K);

    part(() => {
      for (let y = 24; y <= 55; y++) {
        const t = (y - 24) / 31;
        for (let x = 11; x <= 50; x++) {
          const nx = (x - 11) / 39;
          const corner = ((x === 11 || x === 50) && (y === 24 || y === 55));
          if (corner) continue;
          const warmth = y < 34 ? (1 - (y - 24) / 10) * (0.28 + glow * 0.16) : 0;
          if (warmth > 0.12 && nx > 0.08 && nx < 0.92 && y % 2 === 0 && (x % 3 !== 0)) {
            px(x, y, pick(["#f4d0b0", "#ffe4c0", "#fff5dc"], 0.6 + warmth, x, y, 0.1));
          } else {
            const band = nx < 0.14 ? 0.12 : 0;
            px(x, y, pick(WHITE, 0.72 - nx * 0.34 - t * 0.22 + band, x, y, 0.18));
          }
        }
      }
      for (let x = 12; x <= 49; x++) px(x, 24, col("#ffffff"));
      for (let row = 0; row < 4; row++) {
        const sy = 27 + row * 3;
        for (let x = 15; x <= 46; x++) {
          if (x === 25 || x === 36) continue;
          const g = glow * 0.24 + (1 - row / 4) * 0.48;
          px(x, sy, pick(["#992e12", "#e05a1c", "#ff9632", "#ffcf60", "#fff0a8"], g, x, sy, 0.12));
          px(x, sy + 1, col(row === 0 ? "#8a2912" : "#5e2c26"));
        }
      }
      for (let x = 15; x <= 46; x++) {
        px(x, 51, col("#9baac2"));
      }
      px(14, 48, col("#ff8b38"));
      px(15, 48, col("#ffda78"));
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
return app_panel_heater_16bit;
},
function(){
const app_fridge_two_door_16bit = (() => {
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

  function frostStar(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, Math.abs(k) === r ? "#9be0ff" : "#ffffff");
        px(cx, cy + k, Math.abs(k) === r ? "#9be0ff" : "#ffffff");
      }
      if (r >= 3) {
        const d = Math.floor(r * 0.6);
        px(cx - d, cy - d, "#d8f5ff");
        px(cx + d, cy - d, "#d8f5ff");
        px(cx - d, cy + d, "#d8f5ff");
        px(cx + d, cy + d, "#d8f5ff");
      }
    }, "#4e92bf");
  }

  const BODY = ["#687d96", "#8ea4bd", "#b7cbde", "#d9e7f3", "#eef6fc", "#ffffff"];
  const SIDE = ["#475a72", "#627792", "#7e95b0"];
  const TRIM = ["#2e394a", "#4e5f76", "#8ea4bd", "#d6e4f2"];
  const HEART = ["#73182a", "#b82438", "#ee4854", "#ff8e8e", "#ffd4d4"];
  const STAR = ["#9e6012", "#e09a1e", "#ffd84c", "#fff6a8"];

  function drawScene(f) {
    const sheenPos = ((f / LOOP) * 100) - 24;

    part(() => {
      for (const fx of [20, 42, 51]) {
        ell(fx, 63, 2.8, 2.0, (x, y, nx, ny) => pick(["#282e3d", "#454f66"], 0.5 - ny * 0.4, x, y, 0));
      }
    }, K);

    part(() => {
      for (let y = 10; y <= 61; y++) {
        for (let x = 44; x <= 53; x++) {
          const sx = (x - 44) / 9;
          const topOff = Math.round(sx * 3);
          if (y < 10 + topOff || y > 58 + topOff) continue;
          px(x, y, pick(SIDE, 0.72 - sx * 0.48 - (y - 10) / 56 * 0.2, x, y, 0.18));
        }
      }
    }, K);

    part(() => {
      for (let y = 9; y <= 62; y++) {
        const isGap = (y === 38 || y === 39);
        for (let x = 18; x <= 44; x++) {
          const nx = (x - 18) / 26;
          if ((x === 18 || x === 44) && (y === 9 || y === 62)) continue;
          if (isGap) {
            px(x, y, col(y === 38 ? "#3a495e" : "#566a84"));
            continue;
          }
          const ny = (y - 9) / 53;
          let l = 0.78 - nx * 0.36 - ny * 0.18;
          if (y === 9) l += 0.22;
          if (x === 19 || x === 20) l += 0.16;
          if (y === 40) l += 0.16;
          const diag = (x + y * 0.55) - (18 + sheenPos);
          if (diag > 0 && diag < 5.5 && y > 10 && y < 61) {
            px(x, y, col(diag > 1.2 && diag < 3.4 ? "#ffffff" : "#e2f2ff"));
          } else {
            px(x, y, pick(BODY, l, x, y, 0.18));
          }
        }
      }
      for (let y = 11; y <= 36; y++) {
        px(43, y, col("#5c708a"));
      }
      for (let y = 41; y <= 60; y++) {
        px(43, y, col("#5c708a"));
      }
      for (let y = 20; y <= 32; y++) {
        px(39, y, pick(TRIM, y === 20 || y === 32 ? 0.2 : 0.72, 39, y, 0));
        px(40, y, pick(TRIM, y === 20 || y === 32 ? 0.1 : 0.92, 40, y, 0));
        px(41, y, col("#39465a"));
      }
      for (let y = 45; y <= 55; y++) {
        px(39, y, pick(TRIM, y === 45 || y === 55 ? 0.2 : 0.72, 39, y, 0));
        px(40, y, pick(TRIM, y === 45 || y === 55 ? 0.1 : 0.92, 40, y, 0));
        px(41, y, col("#39465a"));
      }
    }, K);

    part(() => {
      const hx = 25, hy = 21;
      const heartRows = [
        ".RR.RR.",
        "RWhRRrR",
        "RRRRRRR",
        ".RRRRR.",
        "..RRR..",
        "...R..."
      ];
      heartRows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          if (ch === ".") continue;
          if (ch === "W") px(hx + i, hy + j, col("#ffd4d4"));
          else if (ch === "h") px(hx + i, hy + j, col("#ff8e8e"));
          else px(hx + i, hy + j, pick(HEART, 0.72 - j * 0.1 - i * 0.04, hx + i, hy + j, 0));
        }
      });
    }, "#5e1222");

    part(() => {
      const sx = 31, sy = 28;
      const starRows = [
        "...Y...",
        "..YYY..",
        "YYYwYYY",
        ".YYYYY.",
        "..YYY..",
        ".YY.YY."
      ];
      starRows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          if (ch === ".") continue;
          px(sx + i, sy + j, ch === "w" ? col("#fff8c0") : pick(STAR, 0.76 - j * 0.09, sx + i, sy + j, 0));
        }
      });
    }, "#73420a");

    const t1 = (f + 4) % 48;
    const t2 = (f + 26) % 48;
    const r1 = t1 < 12 ? [0, 1, 2, 3, 4, 4, 3, 3, 2, 1, 1, 0][t1] : 0;
    const r2 = t2 < 10 ? [0, 1, 2, 3, 3, 2, 2, 1, 0, 0][t2] : 0;
    frostStar(13, 20, r1);
    frostStar(57, 41, r2);

    const t3 = (f + 16) % 48;
    if (t3 < 8) {
      frostStar(23, 48, [0, 1, 2, 2, 2, 1, 1, 0][t3]);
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
return app_fridge_two_door_16bit;
},
function(){
const app_washing_machine_16bit = (() => {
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

  const WHITE = ["#7d8ca4", "#aebcd2", "#d8e3f0", "#f2f6fb", "#ffffff"];
  const SIDE = ["#5d6c86", "#7a8aa4", "#98a9c0"];
  const BEZEL = ["#374154", "#5c6c84", "#8ea0b8", "#c8d6e6", "#f0f6fc"];
  const WATER = ["#1b456e", "#26689e", "#4698cc", "#86cef0", "#c8eeff"];
  const CORAL = ["#962632", "#dc4848", "#ff8470"];
  const YELLOW = ["#a66f14", "#ebb028", "#ffdf66"];
  const MINT = ["#1e7464", "#3cb892", "#86ecc8"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const jiggleY = (f % 6 === 0 || f % 6 === 3) ? 1 : 0;
    const jiggleX = (f % 12 === 2) ? 1 : (f % 12 === 8 ? -1 : 0);
    const ox = jiggleX;
    const oy = jiggleY;

    part(() => {
      for (const fx of [17, 45, 53]) {
        ell(fx + ox, 59, 3.0, 2.0, (x, y, nx, ny) => pick(["#282e3d", "#454f66"], 0.5 - ny * 0.4, x, y, 0));
      }
    }, K);

    part(() => {
      for (let y = 9 + oy; y <= 57 + oy; y++) {
        for (let x = 49 + ox; x <= 57 + ox; x++) {
          const sx = (x - (49 + ox)) / 8;
          const topOff = Math.round(sx * 3);
          if (y < 9 + oy + topOff || y > 54 + oy + topOff) continue;
          px(x, y, pick(SIDE, 0.7 - sx * 0.45 - (y - 9) / 50 * 0.2, x, y, 0.16));
        }
      }
    }, K);

    part(() => {
      for (let y = 8 + oy; y <= 58 + oy; y++) {
        for (let x = 11 + ox; x <= 49 + ox; x++) {
          if ((x === 11 + ox || x === 49 + ox) && (y === 8 + oy || y === 58 + oy)) continue;
          const nx = (x - (11 + ox)) / 38;
          const ny = (y - (8 + oy)) / 50;
          let l = 0.78 - nx * 0.32 - ny * 0.2;
          if (y === 8 + oy) l += 0.2;
          if (y === 19 + oy) l = 0.16;
          if (y === 20 + oy) l += 0.24;
          px(x, y, pick(WHITE, l, x, y, 0.16));
        }
      }
      for (let y = 11 + oy; y <= 17 + oy; y++) {
        for (let x = 14 + ox; x <= 23 + ox; x++) {
          px(x, y, pick(WHITE, y === 14 + oy ? 0.22 : (y < 14 + oy ? 0.85 : 0.62), x, y, 0));
        }
      }
      ell(30 + ox, 14 + oy, 3.6, 3.4, (x, y, nx, ny) => pick(BEZEL, 0.65 - nx * 0.35 - ny * 0.35, x, y, 0));
      px(30 + ox, 12 + oy, col("#251728"));
      ell(39 + ox, 14 + oy, 1.5, 1.5, col((f % 18) < 9 ? "#56e4be" : "#2e9c84"));
      px(39 + ox, 13 + oy, col("#d2fff2"));
      ell(44 + ox, 14 + oy, 1.5, 1.5, col("#6db8ff"));
      px(44 + ox, 13 + oy, col("#e4f4ff"));
      for (let x = 15 + ox; x <= 45 + ox; x++) px(x, 54 + oy, col("#99a8c0"));
    }, K);

    const cx = 30 + ox;
    const cy = 37 + oy;
    part(() => {
      ell(cx, cy, 14.5, 14.2, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        const rim = d > 0.82 ? -0.15 : 0.08;
        return pick(BEZEL, 0.62 - nx * 0.38 - ny * 0.4 + rim, x, y, 0.16);
      });
      ell(cx - 12, cy, 2.5, 4.0, (x, y, nx, ny) => pick(["#283040", "#4f5c74"], 0.55 - ny * 0.3, x, y, 0));
      ell(cx + 12, cy, 2.6, 4.5, (x, y, nx, ny) => pick(BEZEL, 0.72 - nx * 0.4, x, y, 0));

      ell(cx, cy, 10.6, 10.4, (x, y, nx, ny) => {
        const angle = Math.atan2(ny, nx);
        const swirl = Math.sin(angle * 3 - ph * 2 + Math.sqrt(nx * nx + ny * ny) * 3.5) * 0.16;
        const level = ny + Math.sin(nx * 2.5 + ph * 2) * 0.12;
        if (level < -0.25) return pick(["#162c4a", "#1f3e66", "#2a5282"], 0.5 - ny * 0.3 + swirl * 0.4, x, y, 0.18);
        return pick(WATER, 0.48 - ny * 0.25 + swirl, x, y, 0.18);
      });

      const items = [
        { ang: ph, r: 5.1, rx: 4.1, ry: 3.1, ramp: CORAL },
        { ang: ph + 2.09, r: 5.3, rx: 3.9, ry: 2.8, ramp: YELLOW },
        { ang: ph + 4.18, r: 4.9, rx: 3.8, ry: 2.9, ramp: MINT }
      ];
      for (const it of items) {
        const ix = cx + Math.cos(it.ang) * it.r;
        const iy = cy + Math.sin(it.ang) * it.r;
        ell(ix, iy, it.rx, it.ry, (x, y, nx, ny) => {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy > 10.3 * 10.3) return 0;
          return pick(it.ramp, 0.62 - nx * 0.35 - ny * 0.35, x, y, 0.15);
        });
      }

      for (let i = 0; i < 6; i++) {
        const ba = ph + i * 1.05;
        const br = 3.2 + (i % 3) * 2.3;
        const bx = cx + Math.cos(ba) * br;
        const by = cy + Math.sin(ba) * br;
        ell(bx, by, i % 2 === 0 ? 2.3 : 1.7, i % 2 === 0 ? 2.0 : 1.5, (x, y, nx, ny) => {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy > 10.1 * 10.1) return 0;
          return ny > 0.3 ? col("#c2e6fa") : col("#ffffff");
        });
      }

      for (let y = cy - 9; y <= cy + 6; y++) {
        for (let x = cx - 9; x <= cx + 2; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 7.2 && d < 9.2 && dx < -1 && dy < 2 && dx + dy < -2 && dx + dy > -13) {
            px(x, y, col("#e8f7ff"));
          }
          if (d > 4.2 && d < 6.0 && dx < -3 && dy < -2) {
            px(x, y, col("#ffffff"));
          }
        }
      }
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
return app_washing_machine_16bit;
},
function(){
const app_humidifier_mist_16bit = (() => {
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

  const WHITE = ["#7a89a4", "#acb9d0", "#d4dfee", "#edf3fa", "#ffffff"];
  const LED = ["#194cb8", "#2d8cff", "#6bd4ff", "#d4f8ff"];
  const WATER = ["#26649e", "#4ca8df", "#9cdfff"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 34;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    part(() => {
      for (let i = 0; i < 6; i++) {
        const life = ((f / LOOP) + i / 6) % 1;
        const drift = (i % 2 === 0 ? -1 : 1) * (life * 5.2) + Math.sin(life * Math.PI * 3.0 + i) * 2.1;
        const x = cx + drift;
        const y = 24.5 - life * 18.0;
        const r = life < 0.35 ? 1.8 + life * 4.4 : (life < 0.72 ? 3.3 : Math.max(0.9, 3.3 * (1 - (life - 0.72) / 0.3)));
        if (y >= 6.0 && r >= 1.0) {
          ell(x, y, r, r * 0.85, (px_, py_, nx, ny) => {
            if (ny > 0.35) return col("#d8ebfc");
            return col("#ffffff");
          });
        }
      }
    }, "#90accf");

    part(() => {
      for (let y = 25; y <= 60; y++) {
        const t = (y - 25) / 35;
        let hw;
        if (t < 0.16) hw = 4.6 + t * 24;
        else if (t < 0.65) hw = 8.4 + Math.sin(((t - 0.16) / 0.49) * Math.PI * 0.58) * 12.2;
        else hw = 20.3 - ((t - 0.65) / 0.35) * 2.4;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const bOff = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.2);
          if (y > 57 && y > 57 + bOff) continue;
          const spec = (nx > -0.68 && nx < -0.34 && t > 0.16 && t < 0.82) ? 0.16 : 0;
          const l = 0.68 - nx * 0.34 - Math.abs(t - 0.42) * 0.28 + spec;
          px(x, y, pick(WHITE, l, x, y, 0.16));
        }
      }

      for (let x = cx - 19; x <= cx + 19; x++) {
        const nx = (x - cx) / 19.5;
        const arc = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.0);
        const ly = 45 + arc;
        const glow = pulse * 0.38 + (1 - Math.abs(nx)) * 0.62;
        px(x, ly, pick(LED, glow, x, ly, 0));
        px(x, ly + 1, pick(LED, glow * 0.85, x, ly + 1, 0));
      }

      for (let y = 51; y <= 56; y++) {
        for (let x = cx - 6; x <= cx + 6; x++) {
          const nx = (x - cx) / 6;
          if (Math.abs(nx) > 0.9 && (y === 51 || y === 56)) continue;
          const wave = Math.sin(nx * 3.2 + ph * 2) * 0.6;
          if (y < 52.8 + wave) px(x, y, col("#d2e6f6"));
          else px(x, y, pick(WATER, 0.56 - nx * 0.25 + (55 - y) * 0.1, x, y, 0.1));
        }
      }
      ell(cx, 50, 2.2, 1.4, col(pulse > 0.5 ? "#7ce4ff" : "#3a9aff"));
      px(cx - 1, 49, col("#ffffff"));

      ell(cx, 25, 5.2, 2.2, (x, y, nx, ny) => pick(["#60728f", "#92a6c4", "#cad8ec"], 0.55 + ny * 0.35, x, y, 0));
      ell(cx, 24.5, 3.0, 1.1, col("#34445c"));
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
return app_humidifier_mist_16bit;
},
function(){
const app_toaster_pop_16bit = (() => {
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

  const CREAM = ["#8a7054", "#b89b74", "#dec89f", "#f3e5c2", "#fff6df"];
  const CHROME = ["#444e64", "#72829c", "#a8b8ce", "#dfe8f4", "#ffffff"];
  const CRUST = ["#4e2412", "#7a3b1a", "#a65624"];
  const CRUMB = ["#c97a28", "#e8a446", "#f8c866", "#ffe596"];

  function drawToast(tx, ty, w, h, butter) {
    part(() => {
      for (let y = ty; y <= ty + h; y++) {
        const rel = y - ty;
        let hw = w / 2;
        if (rel < 5) hw = w / 2 + 1.5 - (5 - rel) * 0.45;
        for (let x = Math.floor(tx - hw); x <= Math.ceil(tx + hw); x++) {
          const nx = (x - tx) / (hw || 1);
          const isEdge = Math.abs(nx) > 0.8 || rel < 2;
          if (isEdge) {
            px(x, y, pick(CRUST, 0.56 - nx * 0.35 - rel * 0.02, x, y, 0.15));
          } else {
            const crumbDot = ((x * 7 + y * 13) % 19 === 0) ? -0.18 : 0;
            px(x, y, pick(CRUMB, 0.68 - nx * 0.24 - rel / h * 0.22 + crumbDot, x, y, 0.18));
          }
        }
      }
      if (butter) {
        ell(tx - 1, ty + 8, 3.2, 1.8, (x, y, nx, ny) => pick(["#e0ad26", "#ffe058", "#fff8b0"], 0.65 - ny * 0.35, x, y, 0));
      }
    }, K);
  }

  function drawScene(f) {
    let lift;
    if (f < 8) {
      lift = -f * 0.9;
    } else if (f < 12) {
      lift = -7.2;
    } else if (f < 16) {
      const t = (f - 12) / 4;
      lift = -7.2 + t * 18.2;
    } else if (f < 21) {
      const t = (f - 16) / 5;
      lift = 11.0 - Math.sin(t * Math.PI) * 3.8;
    } else if (f < 30) {
      lift = 7.0 + Math.sin((f - 21) / 9 * Math.PI) * 1.4;
    } else {
      const t = (f - 30) / 6;
      lift = 7.0 * (1 - t);
    }
    const squash = (f >= 8 && f < 12) ? 1 : (f >= 13 && f < 16 ? -1 : 0);
    const toastLift = Math.round(lift);
    const popFlash = f >= 14 && f <= 19;

    if (popFlash) {
      part(() => {
        for (const sx of [13, 55]) {
          const dir = sx < 34 ? -1 : 1;
          px(sx, 14, "#ffe46a");
          px(sx + dir, 12, "#fff5a8");
          px(sx - dir, 16, "#ffbc48");
        }
      }, "#8c4a12");
    }

    drawToast(39, Math.round(14 - toastLift), 20, 20, true);
    drawToast(28, Math.round(18 - toastLift), 21, 20, false);

    part(() => {
      for (const fx of [17, 50]) {
        ell(fx, 58, 3.3, 2.0, (x, y, nx, ny) => pick(["#282e3d", "#454f66"], 0.5 - ny * 0.4, x, y, 0));
      }
    }, K);

    part(() => {
      const topY = 30 + squash;
      const botY = 56;
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / (botY - topY);
        const hw = t < 0.25 ? 18.5 + Math.sin(t / 0.25 * Math.PI * 0.5) * 4.2 : 22.7 - Math.max(0, t - 0.85) * 6;
        for (let x = Math.floor(33 - hw); x <= Math.ceil(33 + hw); x++) {
          const nx = (x - 33) / hw;
          if (y === topY && Math.abs(nx) > 0.86) continue;
          const isBase = y >= 52;
          if (isBase) {
            px(x, y, pick(CHROME, 0.62 - nx * 0.34 - (y - 52) * 0.08, x, y, 0.14));
          } else {
            const spec = (nx > -0.68 && nx < -0.35 && y > topY + 3 && y < 49) ? 0.16 : 0;
            px(x, y, pick(CREAM, 0.68 - nx * 0.32 - t * 0.2 + spec, x, y, 0.16));
          }
        }
      }
      for (let x = 16; x <= 50; x++) {
        const nx = (x - 33) / 17.5;
        if (Math.abs(nx) <= 1) {
          px(x, topY + 1, pick(CHROME, 0.78 - nx * 0.3, x, topY + 1, 0));
          px(x, topY + 2, col("#34201a"));
        }
      }
      ell(22, 46, 3.6, 3.4, (x, y, nx, ny) => pick(CHROME, 0.62 - nx * 0.35 - ny * 0.35, x, y, 0));
      px(22, 44, col("#251728"));
      ell(46, 46, 1.5, 1.5, col((f >= 6 && f <= 13) ? "#ff7048" : "#c05038"));
    }, K);

    part(() => {
      const leverY = Math.round(39 + Math.max(-2, Math.min(7, (1 - (lift + 7) / 18) * 9)));
      for (let y = 37; y <= 49; y++) {
        px(56, y, col("#2e3545"));
      }
      for (let x = 55; x <= 60; x++) {
        px(x, leverY, pick(CHROME, 0.85, x, leverY, 0));
        px(x, leverY + 1, pick(CHROME, 0.55, x, leverY + 1, 0));
      }
      px(61, leverY, col("#e05248"));
      px(61, leverY + 1, col("#9e2c2a"));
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
return app_toaster_pop_16bit;
},
function(){
const app_hair_dryer_16bit = (() => {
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

  const SKY = ["#2c5e92", "#478ac0", "#72b7e6", "#a8dcf5", "#ddf4ff"];
  const SLATE = ["#2c3547", "#48546c", "#6f809b", "#a4b6cc"];
  const SWITCH = ["#8e2632", "#dc4850", "#ff8e86"];
  const WIND = ["#88d2f8", "#cceeff", "#fff6e6", "#ffffff"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const hum = (f % 4 === 0) ? -1 : 0;
    const oy = hum;

    part(() => {
      for (let i = 0; i < 3; i++) {
        const life = ((f / LOOP) * 2 + i / 3) % 1;
        const baseY = 20 + i * 5;
        const xStart = 43 + life * 7;
        const len = 10 + (i === 1 ? 3 : 0);
        for (let k = 0; k <= len; k++) {
          const t = k / len;
          const x = xStart + k;
          if (x > 61) continue;
          const wy = baseY + Math.sin(t * 4.2 - ph * 2 + i * 1.4) * (1.2 + t * 1.4);
          const color = i === 1 ? WIND[t < 0.4 ? 2 : 3] : WIND[t < 0.5 ? 1 : 0];
          px(x, wy, color);
          if (t < 0.7) px(x, wy + 1, color);
        }
      }
    }, "#5e9bc4");

    part(() => {
      cap(22, 49 + oy, 19, 55 + oy, 1.5, 1.2, (x, y, t, p) => pick(SLATE, 0.5 - p * 0.35, x, y, 0));
    }, K);

    part(() => {
      cap(25, 31 + oy, 22, 50 + oy, 5.2, 4.4, (x, y, t, p) => {
        return pick(SKY, 0.58 - p * 0.42 - t * 0.14, x, y, 0.18);
      });
      ell(25, 38 + oy, 2.2, 3.2, (x, y, nx, ny) => pick(SWITCH, 0.65 - nx * 0.35 - ny * 0.3, x, y, 0));
      px(24, 36 + oy, col("#ffb4ac"));
    }, K);

    part(() => {
      cap(14, 26 + oy, 36, 25 + oy, 9.6, 6.2, (x, y, t, p) => {
        const spec = (p < -0.4 && p > -0.78 && t > 0.1 && t < 0.88) ? 0.18 : 0;
        return pick(SKY, 0.6 - p * 0.46 + spec, x, y, 0.18);
      });
    }, K);

    part(() => {
      ell(14, 26 + oy, 5.6, 8.2, (x, y, nx, ny) => pick(SLATE, 0.54 - nx * 0.35 - ny * 0.3, x, y, 0.15));
      for (let k = -2; k <= 2; k++) {
        const gy = 26 + oy + k * 2;
        for (let gx = 10; gx <= 17; gx++) {
          if ((gx + k) % 2 === 0 && (gx - 14) * (gx - 14) / 18 + (k * 2) * (k * 2) / 48 <= 1) {
            px(gx, gy, col("#1c2030"));
          }
        }
      }
    }, K);

    part(() => {
      cap(36, 25 + oy, 42, 25 + oy, 6.4, 5.2, (x, y, t, p) => pick(SLATE, 0.62 - p * 0.42, x, y, 0.14));
      ell(42, 25 + oy, 2.2, 4.8, (x, y, nx, ny) => {
        return pick(["#8e3218", "#e8782c", "#ffc860", "#fff2a8"], 0.55 - Math.abs(ny) * 0.4 + Math.sin(ph * 3) * 0.12, x, y, 0);
      });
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
return app_hair_dryer_16bit;
},
function(){
const app_desk_fan_16bit = (() => {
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

  const MINT = ["#215950", "#358574", "#54b69e", "#87dec4", "#c6f6e4"];
  const BLADE = ["#266e6a", "#48a69a", "#7cd4c6", "#c2f4ea"];
  const WIRE = ["#4f686e", "#86a6ab", "#bdd8dc", "#ecfcfc"];

  function drawScene(f) {
    const ph = (f / LOOP) * Math.PI * 2;
    const cx = 32;
    const cy = 28;

    part(() => {
      for (let i = 0; i < 3; i++) {
        const life = ((f / LOOP) * 2 + i / 3) % 1;
        const y0 = 18 + i * 9;
        for (let k = 0; k < 10; k++) {
          const x = 52 + life * 4 + k * 0.7;
          if (x > 61) continue;
          const y = y0 + Math.sin(k * 0.65 - ph * 2 + i) * 1.4;
          px(x, y, k % 3 === 0 ? "#8de0f0" : "#eafcff");
        }
      }
    }, "#5298a6");

    part(() => {
      cap(cx - 1, 44, cx + 1, 51, 3.8, 4.4, (x, y) => pick(MINT, 0.56 - (x - cx) * 0.1, x, y, 0.15));
    }, K);

    part(() => {
      for (let y = 49; y <= 60; y++) {
        const t = (y - 49) / 11;
        const hw = 10.5 + t * 5.2;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x - cx) / hw;
          const arc = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.2);
          if (y > 58 && y > 58 + arc) continue;
          px(x, y, pick(MINT, 0.68 - nx * 0.34 - t * 0.24, x, y, 0.16));
        }
      }
      ell(cx - 5, 55, 1.8, 1.4, col("#e85852"));
      ell(cx, 55, 1.8, 1.4, col("#f4dc76"));
      ell(cx + 5, 55, 1.8, 1.4, col("#f4f8fc"));
    }, K);

    part(() => {
      ell(cx, cy, 18.8, 18.8, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.87) return pick(MINT, 0.65 - nx * 0.35 - ny * 0.35, x, y, 0.12);
        return col("#173636");
      });

      const spin = (f / 8) * (Math.PI * 2 / 3);
      for (let y = cy - 16; y <= cy + 16; y++) {
        for (let x = cx - 16; x <= cx + 16; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r > 15.8 || r < 3.2) continue;
          const a = Math.atan2(dy, dx);
          for (let b = 0; b < 3; b++) {
            let da = (a - (spin + b * 2.094 + r * 0.045));
            while (da > Math.PI) da -= Math.PI * 2;
            while (da < -Math.PI) da += Math.PI * 2;
            const span = 0.56 * Math.sin(Math.min(1, r / 15.8) * Math.PI * 0.78);
            if (Math.abs(da) < span) {
              const t = 0.52 + (da / span) * 0.25 + (r / 15.8) * 0.2;
              px(x, y, pick(BLADE, t, x, y, 0.12));
            } else if (Math.abs(da + 0.32) < 0.22 && r > 6 && r < 14.5) {
              px(x, y, col("#285858"));
            }
          }
        }
      }

      for (let y = cy - 16; y <= cy + 16; y++) {
        for (let x = cx - 16; x <= cx + 16; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r > 16.4) continue;
          const ring = Math.abs(r - 11.2) < 0.65 || Math.abs(r - 6.2) < 0.55;
          const spoke = (Math.abs(dx) < 0.65 || Math.abs(dy) < 0.65 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.65);
          if (ring || spoke) {
            px(x, y, pick(WIRE, 0.68 - (dx + dy) / 36, x, y, 0));
          }
        }
      }

      ell(cx, cy, 4.4, 4.4, (x, y, nx, ny) => pick(MINT, 0.62 - nx * 0.36 - ny * 0.36, x, y, 0.12));
      ell(cx, cy, 2.3, 2.3, (x, y, nx, ny) => pick(WIRE, 0.8 - nx * 0.3 - ny * 0.3, x, y, 0));
      px(cx - 1, cy - 1, col("#ffffff"));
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
return app_desk_fan_16bit;
}
]);
