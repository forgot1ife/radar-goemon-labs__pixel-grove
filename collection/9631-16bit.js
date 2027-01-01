window.pixelBatch("9631-16bit",[
function(){
const street_fire_alarm_box_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function rrect(x, y, w, h, rad, r) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(rad - i, i - (w - 1 - rad), 0), dy = Math.max(rad - j, j - (h - 1 - rad), 0);
        if (dx * dx + dy * dy > rad * rad + 0.5) continue;
        if (typeof r === "string") { px(x + i, y + j, r); continue; }
        const n = r.length;
        let c = r[1 + Math.max(0, Math.min(n - 3, Math.floor((1 - i / w * 0.4 - j / h * 0.6) * (n - 2))))];
        if (j === 0) c = r[n - 1];
        else if (i === 0) c = r[n - 2];
        else if (j === h - 1) c = r[0];
        else if (i === w - 1) c = r[1];
        px(x + i, y + j, c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function shine(pos, width, amount, only) {
    const dark = col(K);
    for (let i = 0; i < S * S; i++) {
      const c = main[i];
      if (!c || c === dark) continue;
      const x = i % S, y = (i / S) | 0, d = x + y * 0.6;
      if (d < pos || d >= pos + width || (only && !only(x, y))) continue;
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      main[i] = (0xff000000 | ((b + (255 - b) * amount) << 16) | ((g + (255 - g) * amount) << 8) | (r + (255 - r) * amount)) >>> 0;
    }
  }

  function scene(f, t) {
    const RD = ["#6e0f24", "#9c1428", "#c91f30", "#ea3a38", "#ff7462"];
    const glow = 0.5 - 0.5 * Math.cos(t);
    const lv = Math.min(3, Math.floor(glow * 4));
    const LAMP = [
      ["#3a0712", "#560b18", "#741020", "#96202c", "#b8484a"],
      ["#5a0a18", "#861022", "#ae1a2a", "#d03034", "#f06a58"],
      ["#8a0f20", "#c4182a", "#ee2c34", "#ff5a46", "#ffa488"],
      ["#c4182a", "#f42c34", "#ff5a42", "#ff9a6a", "#ffe8c8"]
    ][lv];
    part(() => {
      ell(34, 13, 7.5, 7.5, LAMP);
      rect(31, 8, 2, 3, lv > 1 ? "#ffffff" : "#d88a88");
      px(33, 7, lv > 1 ? "#ffffff" : "#d88a88");
      if (lv === 3) ell(34, 14, 2.5, 2.5, "#ffd890");
    });
    part(() => rrect(25, 16, 19, 5, 2, ["#4d5474", "#7f89a9", "#b4bed8", "#e4eaf9", "#ffffff"]));
    part(() => ell(34, 41, 21, 21, RD));
    part(() => ell(34, 41, 17.5, 17.5, ["#8a1126", "#b0192b", "#d42a33", "#ee453c", "#ff8870"], Math.PI), "#7a0f24");
    part(() => ell(34, 41, 16, 16, RD), null);
    part(() => ell(34, 41, 11.5, 11.5, ["#8c92b4", "#b4bad6", "#dde1f0", "#f4f6fd", "#ffffff"]));
    part(() => {
      ell(34, 41, 8.5, 8.5, ["#5f94bc", "#86bbdc", "#afdaf0", "#d6f0fb", "#f2fcff"]);
      ell(34, 42, 5, 5, ["#8a0f22", "#c4182a", "#ea3a38", "#ff6a55", "#ffa890"]);
      line(28, 39, 31, 35, "#ffffff", 1);
      line(29, 40, 30, 38, "#ffffff");
      line(31, 35, 34, 34, "#ffffff");
      line(39, 46, 41, 43, "#eafaff");
    }, "#3c5c84");
    for (const [x, y] of [[20, 27], [48, 27], [20, 55], [48, 55]]) {
      ell(x, y, 1.8, 1.8, ["#5d6583", "#b4bed8", "#f4f6ff"]);
      px(x, y, "#4d5474");
    }
    for (const s of [-1, 1]) {
      const x = 34 + s * 14;
      px(x, 41, "#ffffff");
      rect(x + (s < 0 ? -1 : 1), 40, 1, 3, "#ffffff");
      rect(x + (s < 0 ? -2 : 2), 39, 1, 5, "#ffffff");
    }
    for (let i = -5; i <= 5; i += 5) rect(33 + i, 55, 3, 2, "#ffd0c0");
    outline(2);
    shine(20 + f * 2.2, 3, 0.6, (x, y) => (x - 34) * (x - 34) + (y - 41) * (y - 41) < 72);
    if (lv >= 2) {
      const n = lv === 3 ? 5 : 3;
      for (const [x, y, dx, dy] of [[22, 13, -1, 0], [46, 13, 1, 0], [23, 7, -1, -0.4], [45, 7, 1, -0.4]]) {
        const pts = [];
        for (let i = 0; i < n; i++) pts.push([Math.round(x + dx * i), Math.round(y + dy * i), i < 2 ? "#ffd86a" : "#ff6a4a"]);
        stamp(pts, "#6e1020");
      }
    }
    twinkle(f, 34, 57, 24, "#ffd93d", 2);
    twinkle(f, 12, 11, 58, "#ffd93d", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_fire_alarm_box_16bit;
},
function(){
const street_mailbox_blue_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function rrect(x, y, w, h, rad, r) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(rad - i, i - (w - 1 - rad), 0), dy = Math.max(rad - j, j - (h - 1 - rad), 0);
        if (dx * dx + dy * dy > rad * rad + 0.5) continue;
        if (typeof r === "string") { px(x + i, y + j, r); continue; }
        const n = r.length;
        let c = r[1 + Math.max(0, Math.min(n - 3, Math.floor((1 - i / w * 0.4 - j / h * 0.6) * (n - 2))))];
        if (j === 0) c = r[n - 1];
        else if (i === 0) c = r[n - 2];
        else if (j === h - 1) c = r[0];
        else if (i === w - 1) c = r[1];
        px(x + i, y + j, c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function shine(pos, width, amount, only) {
    const dark = col(K);
    for (let i = 0; i < S * S; i++) {
      const c = main[i];
      if (!c || c === dark) continue;
      const x = i % S, y = (i / S) | 0, d = x + y * 0.6;
      if (d < pos || d >= pos + width || (only && !only(x, y))) continue;
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      main[i] = (0xff000000 | ((b + (255 - b) * amount) << 16) | ((g + (255 - g) * amount) << 8) | (r + (255 - r) * amount)) >>> 0;
    }
  }

  function scene(f, t) {
    const BL = ["#122462", "#1a3792", "#2552c4", "#3b78ea", "#86bcff"];
    const MT = ["#3f4560", "#5d6583", "#8a93af", "#c6cde0", "#eef2ff"];
    part(() => rrect(25, 50, 17, 12, 1, ["#14255c", "#1b3380", "#2444a4", "#355fc8", "#5a88e8"]));
    part(() => poly([[20, 59], [46, 59], [49, 63], [17, 63]], MT));
    part(() => {
      poly([[47, 17], [57, 13], [57, 48], [47, 53]], ["#0c1844", "#122462", "#182e7c", "#203c96"]);
      line(48, 36, 56, 32, "#aab4dc");
      line(48, 37, 56, 33, "#c6cde8");
      line(48, 38, 56, 34, "#8a94c0");
    });
    part(() => rrect(11, 17, 37, 36, 2, BL));
    part(() => {
      poly([[9, 14], [17, 7], [53, 7], [59, 11], [49, 18], [9, 18]], BL);
      poly([[10, 14], [17, 8], [53, 8], [57, 11], [48, 14]], ["#2a5ad0", "#3b78ea", "#5595f4", "#86bcff"]);
      line(18, 8, 50, 8, "#cfe4ff");
      line(9, 15, 48, 15, "#86bcff");
    });
    for (const x of [14, 31]) {
      part(() => {
        rrect(x, 21, 14, 8, 2, MT);
        rect(x + 2, 24, 10, 3, "#120c1c");
        rect(x + 2, 26, 10, 1, "#3a3450");
        rect(x + 2, 22, 10, 1, "#ffffff");
      }, "#0c1844");
    }
    part(() => {
      rect(12, 32, 35, 6, "#f4f6fd");
      rect(12, 32, 35, 1, "#ffffff");
      rect(12, 37, 35, 1, "#b4bad6");
      rect(44, 33, 3, 4, "#d4d9ec");
    }, "#122462");
    part(() => {
      rrect(15, 40, 29, 11, 1, ["#14286c", "#1f46ac", "#2a58c8", "#3466d8", "#4c84ee"]);
      rect(19, 42, 13, 8, "#f4f6fd");
      line(19, 42, 25, 46, "#5a6ab0");
      line(31, 42, 25, 46, "#5a6ab0");
      line(19, 49, 23, 45, "#b4bad6");
      line(31, 49, 27, 45, "#b4bad6");
      ell(38, 46, 2, 2, MT);
      rect(38, 45, 1, 3, K);
    }, "#0c1844");
    outline(2);
    shine(-4 + f * 2.8, 5, 0.34);
    shine(4 + f * 2.8, 2, 0.24);
    if (f >= 2 && f < 22) {
      const h = f < 7 ? 9 : Math.max(0, 9 - Math.floor((f - 7) * 0.65));
      const lift = f < 7 ? 6 - f : 0;
      if (h > 1) {
        const y = 25 - h - lift;
        part(() => {
          rect(15, y, 12, h, "#fffaf0");
          if (h > 3) {
            line(15, y, 20, y + Math.min(4, h - 1), "#c8a878");
            line(26, y, 21, y + Math.min(4, h - 1), "#c8a878");
          }
          rect(23, y + 1, 2, Math.min(2, h - 1), "#e23538");
        });
      }
    }
    twinkle(f, 22, 25, 23, "#ffd93d");
    twinkle(f, 30, 42, 23, "#ffd93d");
    twinkle(f, 40, 56, 57, "#7fe0ff", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_mailbox_blue_16bit;
},
function(){
const street_parking_pay_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function rrect(x, y, w, h, rad, r) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(rad - i, i - (w - 1 - rad), 0), dy = Math.max(rad - j, j - (h - 1 - rad), 0);
        if (dx * dx + dy * dy > rad * rad + 0.5) continue;
        if (typeof r === "string") { px(x + i, y + j, r); continue; }
        const n = r.length;
        let c = r[1 + Math.max(0, Math.min(n - 3, Math.floor((1 - i / w * 0.4 - j / h * 0.6) * (n - 2))))];
        if (j === 0) c = r[n - 1];
        else if (i === 0) c = r[n - 2];
        else if (j === h - 1) c = r[0];
        else if (i === w - 1) c = r[1];
        px(x + i, y + j, c);
      }
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function shine(pos, width, amount, only) {
    const dark = col(K);
    for (let i = 0; i < S * S; i++) {
      const c = main[i];
      if (!c || c === dark) continue;
      const x = i % S, y = (i / S) | 0, d = x + y * 0.6;
      if (d < pos || d >= pos + width || (only && !only(x, y))) continue;
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      main[i] = (0xff000000 | ((b + (255 - b) * amount) << 16) | ((g + (255 - g) * amount) << 8) | (r + (255 - r) * amount)) >>> 0;
    }
  }

  function scene(f, t) {
    const YL = ["#a4620c", "#d8940f", "#f5bf18", "#ffdc3c", "#fff08a"];
    const BL = ["#122462", "#1a3792", "#2552c4", "#3b78ea", "#86bcff"];
    const MT = ["#3f4560", "#5d6583", "#8a93af", "#c6cde0", "#eef2ff"];
    part(() => poly([[14, 57], [55, 57], [58, 63], [11, 63]], ["#51546a", "#72768c", "#969aae", "#b9bdcc", "#d8dbe4"]));
    part(() => poly([[45, 19], [53, 15], [53, 54], [45, 59]], ["#6e3c06", "#8c5209", "#ab6c0c", "#c8860f"]));
    part(() => rrect(17, 18, 30, 41, 3, YL));
    part(() => {
      rrect(22, 6, 22, 12, 2, BL);
      rrect(27, 11, 12, 4, 1, "#ffffff");
      poly([[29, 11], [31, 8], [36, 8], [38, 11]], "#ffffff");
      rect(31, 9, 2, 2, "#3b78ea");
      rect(34, 9, 2, 2, "#3b78ea");
      rect(29, 14, 2, 2, "#122462");
      rect(35, 14, 2, 2, "#122462");
    });
    part(() => {
      rrect(14, 16, 36, 5, 2, MT);
      poly([[50, 16], [55, 13], [55, 17], [50, 20]], "#3f4560");
    });
    part(() => {
      rrect(20, 23, 24, 14, 2, ["#15111e", "#221e2e", "#332f45", "#4b4763", "#77739a"]);
      const bright = 0.5 + 0.5 * Math.sin(t * 2);
      rect(22, 25, 20, 10, bright > 0.5 ? "#2a7cf0" : "#1f68d8");
      rect(22, 25, 20, 1, "#6fc8ff");
      const scan = 26 + Math.floor(f / 3) % 9;
      rect(22, scan, 20, 1, "#4aa8ff");
      rrect(24, 28, 7, 3, 1, "#eafaff");
      rect(26, 27, 3, 1, "#eafaff");
      px(25, 31, "#122462");
      px(29, 31, "#122462");
      for (let i = 0; i < 3; i++) rect(33 + i * 3, 29, 2, 2, Math.floor(f / 8) % 3 >= i ? "#ffe45c" : "#14489c");
      rect(24, 33, 16, 1, "#9fe0ff");
    });
    for (const [x, c] of [[22, "#2fbf5a"], [28, "#e8ecfa"], [34, "#e23538"]]) {
      part(() => {
        ell(x, 41, 2.2, 2, c);
        px(x - 1, 40, "#ffffff");
      });
    }
    part(() => {
      rrect(38, 39, 7, 8, 1, MT);
      rect(41, 40, 1, 5, "#15111e");
    });
    part(() => {
      rrect(20, 46, 17, 5, 1, MT);
      rect(22, 48, 13, 2, "#15111e");
    });
    const steps = [0, 3, 6, 9, 8, 7, 8];
    let len = 0;
    if (f >= 8 && f < 38) len = steps[Math.min(f - 8, steps.length - 1)];
    else if (f >= 38 && f < 42) len = [6, 4, 2, 0][f - 38];
    if (len > 0) {
      part(() => {
        rect(23, 49, 11, len, "#fffdf2");
        rect(33, 49, 1, len, "#d8d0bc");
        if (len > 3) rect(25, 51, 7, 1, "#3b78ea");
        if (len > 5) rect(25, 53, 5, 1, "#8c90b0");
        if (len > 7) rect(25, 55, 7, 1, "#ff8fa8");
      });
    }
    rect(42, 50, 2, 2, f % 12 < 6 ? "#3fe08a" : "#1c7a4a");
    for (let y = 53; y <= 55; y += 2) rect(39, y, 6, 1, "#c8860f");
    outline(2);
    shine(-6 + f * 2.8, 4, 0.3);
    if (f >= 10 && f < 16) {
      stamp([[19, 53, "#ffffff"], [18, 54, "#ffffff"]]);
      stamp([[38, 56, "#ffffff"], [39, 57, "#ffffff"]]);
    }
    twinkle(f, 24, 10, 26, "#7fe0ff");
    twinkle(f, 0, 59, 40, "#ffd93d", 2);
    twinkle(f, 36, 14, 8, "#ffd93d", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_parking_pay_16bit;
},
function(){
const street_bulletin_board_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function rrect(x, y, w, h, rad, r) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(rad - i, i - (w - 1 - rad), 0), dy = Math.max(rad - j, j - (h - 1 - rad), 0);
        if (dx * dx + dy * dy > rad * rad + 0.5) continue;
        if (typeof r === "string") { px(x + i, y + j, r); continue; }
        const n = r.length;
        let c = r[1 + Math.max(0, Math.min(n - 3, Math.floor((1 - i / w * 0.4 - j / h * 0.6) * (n - 2))))];
        if (j === 0) c = r[n - 1];
        else if (i === 0) c = r[n - 2];
        else if (j === h - 1) c = r[0];
        else if (i === w - 1) c = r[1];
        px(x + i, y + j, c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function scene(f, t) {
    const WD = ["#4a2416", "#6e3a1e", "#96562a", "#bd7a3c", "#e0aa62"];
    const RF = ["#14452f", "#1f6b4a", "#2f8f62", "#47ac76", "#86dca0"];
    for (const x of [13, 50]) {
      part(() => {
        rrect(x, 50, 5, 13, 1, WD);
        line(x + 2, 54, x + 2, 59, "#6e3a1e");
      });
    }
    part(() => poly([[34, 9], [56, 21], [12, 21]], WD));
    part(() => rrect(8, 20, 53, 33, 2, WD));
    part(() => {
      rect(12, 24, 45, 25, "#c99558");
      rect(12, 24, 45, 2, "#9a6c3a");
      rect(12, 24, 2, 25, "#a87842");
      for (let i = 0; i < 70; i++) px(14 + (i * 29) % 42, 26 + (i * 17) % 23, i % 2 ? "#e0b274" : "#a87842");
    });
    part(() => {
      poly([[34, 6], [63, 19], [62, 23], [34, 12], [6, 23], [5, 19]], RF);
      line(34, 7, 61, 19, "#47ac76");
      line(34, 6, 7, 19, "#b0f0c0");
      for (let k = 1; k <= 4; k++) {
        line(34 - k * 6, 8 + k * 3, 34 - k * 6 + 1, 10 + k * 3, "#1f6b4a");
        line(34 + k * 6, 8 + k * 3, 34 + k * 6 - 1, 10 + k * 3, "#14452f");
      }
    });
    part(() => ell(34, 16, 2.6, 2.6, ["#8a5410", "#d8940f", "#ffd95e", "#fff3a8"]));
    const paper = (x0, y0, w, h, fill, back, pin, phase, deco) => {
      const curl = Math.round(2.5 + 2.4 * Math.sin(t * 2 + phase));
      const lean = Math.round(Math.sin(t * 2 + phase - 0.9));
      const x1 = x0 + w, y1 = y0 + h;
      part(() => {
        poly([[x0, y0], [x1, y0], [x1 + lean, y1 - curl], [x1 + lean - curl, y1], [x0 + lean, y1]], fill);
        deco(x0, y0);
        if (curl > 0) poly([[x1 + lean - curl, y1], [x1 + lean, y1 - curl], [x1 + lean - curl - 1, y1 - curl - 1]], back);
      }, "#5a3418");
      const cx = x0 + Math.floor(w / 2);
      part(() => {
        ell(cx, y0 + 1, 1.6, 1.6, pin);
        px(cx - 1, y0, "#ffffff");
      });
    };
    paper(15, 27, 12, 18, "#ffe45c", "#fff8b8", ["#8a0f22", "#e0242f", "#ff8a70"], 0, (x, y) => {
      ell(x + 5, y + 7, 2.2, 2.2, "#ff8a2a");
      for (const [a, b] of [[0, -4], [4, 0], [-4, 0]]) px(x + 5 + a, y + 7 + b, "#ff8a2a");
      rect(x + 2, y + 12, 8, 1, "#a8761a");
      rect(x + 2, y + 14, 6, 1, "#a8761a");
    });
    paper(29, 30, 12, 16, "#f4f8ff", "#b8ccf0", ["#122462", "#2552c4", "#86bcff"], 2.1, (x, y) => {
      rect(x + 2, y + 4, 8, 2, "#3b78ea");
      rect(x + 2, y + 8, 7, 1, "#8c90b0");
      rect(x + 2, y + 10, 8, 1, "#8c90b0");
      rect(x + 2, y + 12, 5, 1, "#8c90b0");
    });
    paper(43, 27, 11, 17, "#ffb3c6", "#ffe0e8", ["#14452f", "#2f9447", "#a2e26a"], 4.2, (x, y) => {
      for (const [a, b] of [[0, -2], [2, 0], [-2, 0], [0, 2]]) ell(x + 5 + a, y + 7 + b, 1, 1, "#ffffff");
      px(x + 5, y + 7, "#ffc81e");
      rect(x + 2, y + 12, 7, 1, "#b0486a");
      rect(x + 2, y + 14, 5, 1, "#b0486a");
    });
    outline(2);
    twinkle(f, 7, 10, 9, "#ffd93d");
    twinkle(f, 29, 58, 9, "#7fe0ff");
    twinkle(f, 18, 34, 57, "#ffd93d", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_bulletin_board_16bit;
},
function(){
const street_flower_planter_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function rrect(x, y, w, h, rad, r) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(rad - i, i - (w - 1 - rad), 0), dy = Math.max(rad - j, j - (h - 1 - rad), 0);
        if (dx * dx + dy * dy > rad * rad + 0.5) continue;
        if (typeof r === "string") { px(x + i, y + j, r); continue; }
        const n = r.length;
        let c = r[1 + Math.max(0, Math.min(n - 3, Math.floor((1 - i / w * 0.4 - j / h * 0.6) * (n - 2))))];
        if (j === 0) c = r[n - 1];
        else if (i === 0) c = r[n - 2];
        else if (j === h - 1) c = r[0];
        else if (i === w - 1) c = r[1];
        px(x + i, y + j, c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function bez(a, b, c, color, w = 1) {
    let q = a;
    for (let i = 1; i <= 12; i++) {
      const t = i / 12, s = 1 - t;
      const p = [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]];
      line(q[0], q[1], p[0], p[1], color, w);
      q = p;
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function scene(f, t) {
    const WH = ["#8f93b5", "#b7bcd6", "#dde1f0", "#f4f5fc", "#ffffff"];
    const LF = ["#14452f", "#1f6b3a", "#2f9447", "#56bb4e", "#a2e26a"];
    const sway = phase => Math.round(Math.sin(t + phase) * 1.6);
    part(() => ell(34, 43, 25, 3.5, ["#2e170e", "#4a2416", "#6e3a1e", "#8c5a32"]));
    const leaves = [[13, 38, -0.5], [19, 31, -1.1], [28, 36, -0.3], [30, 24, -1.3], [40, 33, 0.9], [51, 37, 0.4], [50, 28, 1.1], [54, 40, 0.7], [23, 42, 0.2], [46, 43, -0.3], [37, 42, 0.5]];
    leaves.forEach(([x, y, a], i) => {
      const dx = Math.round(Math.sin(t + i) * 0.8);
      part(() => {
        ell(x + dx, y, 6, 3.4, LF, a);
        line(x + dx - Math.cos(a) * 4, y - Math.sin(a) * 4, x + dx + Math.cos(a) * 4, y + Math.sin(a) * 4, "#1f6b3a");
      }, "#0f3524");
    });
    const stem = (x, y, dx) => part(() => bez([x, 44], [x - dx, (44 + y) / 2], [x + dx, y], "#2f9447", 2), "#0f3524");
    const pansy = (x, y, ramp, face, phase) => {
      const dx = sway(phase), cx = x + dx;
      stem(x, y, dx);
      part(() => {
        ell(cx - 2.6, y - 3, 3.2, 3.2, ramp);
        ell(cx + 2.6, y - 3, 3.2, 3.2, ramp);
      }, ramp[0]);
      part(() => {
        ell(cx - 3.6, y + 1, 3, 2.8, ramp);
        ell(cx + 3.6, y + 1, 3, 2.8, ramp);
      }, ramp[0]);
      part(() => ell(cx, y + 3, 4.2, 3.2, ramp), ramp[0]);
      ell(cx - 2, y + 1, 1.4, 1.2, face);
      ell(cx + 2, y + 1, 1.4, 1.2, face);
      ell(cx, y + 3, 1.4, 1.4, face);
      rect(cx, y, 1, 2, "#ffe45c");
      px(cx - 3, y - 4, "#ffffff");
    };
    const marigold = (x, y, ramp, phase) => {
      const dx = sway(phase), cx = x + dx;
      stem(x, y, dx);
      part(() => {
        for (let k = 0; k < 9; k++) {
          const a = k / 9 * Math.PI * 2;
          ell(cx + Math.cos(a) * 3.8, y + Math.sin(a) * 3.4, 2.1, 2.1, ramp);
        }
        ell(cx, y, 4, 3.6, ramp);
      }, ramp[0]);
      part(() => ell(cx, y - 1, 2.8, 2.4, ramp), ramp[1]);
      px(cx - 1, y - 2, "#fff3a8");
      px(cx + 1, y - 1, ramp[0]);
      px(cx - 2, y, ramp[0]);
    };
    const RED = ["#8a0f28", "#c4182e", "#e83438", "#ff5a4c", "#ff9a86"];
    const YEL = ["#b86e08", "#f0ac12", "#ffd220", "#ffe85a", "#fff8b0"];
    const PAL = ["#9aa0c4", "#c9cee6", "#eceffb", "#fbfcff", "#ffffff"];
    const ORG = ["#8c3a06", "#c85a0a", "#f27c10", "#ffa024", "#ffcc5c"];
    pansy(22, 22, RED, "#4a0c2c", 0.6);
    pansy(45, 20, PAL, "#6a2a88", 2.4);
    marigold(34, 27, ORG, 1.5);
    pansy(15, 31, YEL, "#6a1c3c", 3.4);
    pansy(53, 30, RED, "#4a0c2c", 4.6);
    marigold(20, 39, ORG, 5.2);
    pansy(32, 38, PAL, "#6a2a88", 0);
    pansy(45, 36, YEL, "#6a1c3c", 1.9);
    marigold(53, 41, YEL, 2.9);
    part(() => poly([[8, 48], [61, 48], [57, 63], [12, 63]], WH));
    part(() => {
      rrect(6, 44, 57, 6, 2, WH);
      rect(8, 46, 53, 1, "#f4f5fc");
    });
    for (let x = 20; x <= 48; x += 14) {
      line(x, 52, x + (x < 34 ? 1 : x > 34 ? -1 : 0), 59, "#a5aacb", 1);
      line(x + 1, 52, x + 1 + (x < 34 ? 1 : x > 34 ? -1 : 0), 59, "#ffffff", 1);
    }
    outline(2);
    twinkle(f, 9, 9, 17, "#ffd93d");
    twinkle(f, 31, 57, 16, "#ff8fa8");
    twinkle(f, 20, 34, 12, "#7fe0ff", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_flower_planter_16bit;
},
function(){
const street_guard_cone_bar_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function rrect(x, y, w, h, rad, r) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(rad - i, i - (w - 1 - rad), 0), dy = Math.max(rad - j, j - (h - 1 - rad), 0);
        if (dx * dx + dy * dy > rad * rad + 0.5) continue;
        if (typeof r === "string") { px(x + i, y + j, r); continue; }
        const n = r.length;
        let c = r[1 + Math.max(0, Math.min(n - 3, Math.floor((1 - i / w * 0.4 - j / h * 0.6) * (n - 2))))];
        if (j === 0) c = r[n - 1];
        else if (i === 0) c = r[n - 2];
        else if (j === h - 1) c = r[0];
        else if (i === w - 1) c = r[1];
        px(x + i, y + j, c);
      }
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function shine(pos, width, amount, only) {
    const dark = col(K);
    for (let i = 0; i < S * S; i++) {
      const c = main[i];
      if (!c || c === dark) continue;
      const x = i % S, y = (i / S) | 0, d = x + y * 0.6;
      if (d < pos || d >= pos + width || (only && !only(x, y))) continue;
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      main[i] = (0xff000000 | ((b + (255 - b) * amount) << 16) | ((g + (255 - g) * amount) << 8) | (r + (255 - r) * amount)) >>> 0;
    }
  }

  function scene(f, t) {
    const RD = ["#7d0f20", "#b0182a", "#dc2b2e", "#f8503c", "#ff9272"];
    const WH = ["#8f93b5", "#b7bcd6", "#dde1f0", "#f4f5fc", "#ffffff"];
    for (const x of [16, 52]) {
      part(() => {
        poly([[x - 8, 55], [x + 8, 55], [x + 10, 60], [x - 10, 60]], RD);
        rect(x - 10, 60, 21, 3, "#332f45");
        rect(x - 10, 60, 21, 1, "#5a5574");
      });
      part(() => {
        for (let y = 13; y <= 57; y++) {
          const half = 2.4 + (y - 13) / 44 * 5.8;
          for (let i = Math.round(x - half); i <= Math.round(x + half); i++) {
            const n = (i - x) / half;
            const white = (y >= 34 && y <= 41) || (y >= 47 && y <= 50);
            px(i, y, pick(white ? WH : RD, Math.cos((n + 0.45) * 1.2)));
          }
        }
      });
      part(() => ell(x, 12, 3, 2, RD));
    }
    part(() => {
      for (let x = 8; x <= 60; x++) {
        for (let j = 0; j < 8; j++) {
          const yellow = Math.floor((x + j) / 6) % 2 === 0;
          const c = yellow
            ? ["#fff59a", "#ffe14a", "#ffd220", "#ffd220", "#ffd220", "#f0b014", "#d8940f", "#a4620c"][j]
            : ["#8a86a8", "#4b4763", "#332f45", "#2a2638", "#2a2638", "#221e2e", "#1a1625", "#100d18"][j];
          px(x, 18 + j, c);
        }
      }
    });
    for (const x of [8, 60]) part(() => rrect(x - 2, 17, 5, 10, 2, RD));
    for (const x of [16, 52]) {
      part(() => {
        rrect(x - 4, 16, 9, 12, 3, ["#15111e", "#221e2e", "#332f45", "#4b4763", "#77739a"]);
        ell(x, 22, 1.8, 1.8, ["#5d6583", "#b4bed8", "#f4f6ff"]);
      });
    }
    outline(2);
    const pos = -6 + (f % 24) * 4.4;
    const onBar = (x, y) => y >= 18 && y <= 25;
    shine(pos, 5, 0.85, onBar);
    shine(pos + 7, 2, 0.6, onBar);
    shine(-20 + (f % 24) * 4.4, 4, 0.55, (x, y) => y >= 34 && y <= 50);
    const flash = f % 24;
    if (flash >= 4 && flash < 12) spark(10 + (flash - 4) * 6, 11, flash < 6 || flash > 9 ? 1 : 2, "#ffd93d");
    twinkle(f, 2, 34, 39, "#7fe0ff");
    twinkle(f, 26, 34, 52, "#ffd93d", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_guard_cone_bar_16bit;
},
function(){
const deco_paper_lantern_red_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function scene(f, t) {
    const BK = ["#15111e", "#221e2e", "#332f45", "#4b4763", "#77739a"];
    const GOLD = ["#8a5410", "#c8861a", "#f0b42e", "#ffd95e", "#fff3a8"];
    const swing = Math.sin(t);
    const glow = 0.5 + 0.5 * Math.sin(t * 4);
    bend = y => Math.round(swing * (y - 6) / 15);
    part(() => {
      line(34, 6, 34, 13, "#8c5a32", 2);
      ell(34, 7, 2.5, 2, GOLD);
    });
    part(() => {
      for (let y = 18; y <= 52; y++) {
        const ny = (y - 35) / 18.5;
        const half = 23 * Math.sqrt(1 - ny * ny * 0.7);
        const rib = (y - 19) % 5 === 3;
        for (let x = Math.round(34 - half); x <= Math.round(34 + half); x++) {
          const n = (x - 34) / half;
          const d = Math.hypot((x - 34) / (15 + glow * 3), (y - 37) / (14 + glow * 3));
          let c = pick(["#7a0d22", "#a8132a", "#d0222e", "#e93a30", "#ff6a44"], Math.cos((n + 0.35) * 1.3));
          if (rib) c = pick(["#57081a", "#7a0d22", "#a8132a", "#c41e2c", "#e93a30"], Math.cos((n + 0.35) * 1.3));
          if (d < 0.32) c = rib ? "#ffc446" : glow > 0.6 ? "#fff6b0" : "#ffe468";
          else if (d < 0.55) c = rib ? "#ff9424" : "#ffc43a";
          else if (d < 0.78) c = rib ? "#e85a1c" : "#ff8c2a";
          else if (d < 0.98 && Math.abs(n) < 0.9) c = rib ? "#c42e1e" : "#f45626";
          px(x, y, c);
        }
      }
      for (let y = 24; y <= 32; y++) px(17 + Math.round((32 - y) * (32 - y) / 22), y, "#ff9a78");
    });
    part(() => {
      poly([[25, 12], [44, 12], [48, 19], [21, 19]], BK);
      rect(23, 16, 24, 1, GOLD[2]);
      rect(23, 16, 8, 1, GOLD[3]);
      line(26, 13, 40, 13, "#8a86aa");
    });
    part(() => {
      poly([[21, 51], [48, 51], [44, 58], [25, 58]], BK);
      rect(23, 53, 23, 1, GOLD[2]);
      rect(23, 53, 8, 1, GOLD[3]);
    });
    part(() => {
      rect(31, 58, 7, 2, GOLD[2]);
      for (let i = 0; i < 7; i++) {
        const tail = i % 2 ? 1 : 2;
        rect(31 + i, 60, 1, tail, i % 2 ? "#c4182a" : "#f4503c");
      }
    });
    outline(2);
    bend = null;
    if (glow > 0.45) {
      const n = glow > 0.85 ? 3 : 2;
      for (const [x, y, dx, dy] of [[7, 22, -1, -1], [61, 22, 1, -1], [7, 49, -1, 1], [61, 49, 1, 1]]) {
        const pts = [];
        for (let i = 0; i < n; i++) pts.push([x + dx * (i - 1), y + dy * (i - 1), i ? "#ffc43a" : "#fff0a0"]);
        stamp(pts, "#7a2c10");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_paper_lantern_red_16bit;
},
function(){
const deco_paper_crane_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function scene(f, t) {
    const flap = 0.5 - 0.5 * Math.cos(t * 2);
    shiftY = Math.round(Math.sin(t * 2 - 0.9) * 1.2);
    const wx = 31 - Math.round(flap * 5), wy = 8 + Math.round(flap * 17);
    const fx = 48 + Math.round(flap * 4), fy = 8 + Math.round(flap * 14);
    part(() => {
      poly([[24, 44], [fx, fy], [44, 46]], "#8e1029");
      poly([[34, 45], [fx, fy], [46, 45]], "#6e0c26");
      line(34, 45, fx, fy, "#c4303c");
    });
    part(() => {
      poly([[36, 42], [62, 14], [46, 47]], "#d8262f");
      poly([[44, 45], [62, 14], [48, 49]], "#9c122b");
      line(40, 42, 60, 17, "#ff7a62");
    });
    part(() => {
      poly([[31, 40], [10, 15], [23, 45]], "#f4483e");
      poly([[23, 45], [10, 15], [21, 49], [30, 47]], "#c01d30");
      line(24, 43, 11, 17, "#ff9a80");
    });
    part(() => {
      poly([[10, 14], [15, 20], [12, 23], [6, 28]], "#e8333a");
      poly([[10, 14], [11, 22], [6, 28]], "#ff6a52");
      poly([[6, 28], [8, 23], [10, 24]], "#9c122b");
    });
    part(() => {
      poly([[19, 44], [34, 41], [35, 61]], "#d8262f");
      poly([[34, 41], [50, 44], [35, 61]], "#8e1029");
      line(34, 46, 34, 59, "#f4705a");
      line(20, 45, 32, 57, "#ff8a70");
    });
    const wing = [[18, 43], [wx, wy], [50, 44], [34, 52]];
    part(() => {
      poly([wing[0], wing[1], wing[3]], "#f23c3c");
      poly([wing[1], wing[2], wing[3]], "#c41c31");
      poly([[wx - 1, wy + 5], wing[1], [34, 52], [28, 47]], "#ff5c48");
      line(wx, wy + 1, 34, 50, "#ffc0a8");
      line(wx - 1, wy + 3, 20, 43, "#ff9a80");
      line(wx + 2, wy + 4, 48, 43, "#e4484a");
      line(19, 44, 34, 51, "#a8162e");
    });
    // 翼の金の和柄は翼の動きに追従する
    const on = (bx, by, s) => [Math.round(bx + (wx - bx) * s), Math.round(by + (wy - by) * s)];
    for (const [bx, by, s] of [[27, 46, 0.22], [40, 46, 0.24], [33, 46, 0.52]]) {
      const [x, y] = on(bx, by, s);
      px(x, y, "#fff3a8");
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, "#ffc43a");
    }
    outline(2);
    shiftY = 0;
    twinkle(f, 4, 58, 40, "#ffd93d");
    twinkle(f, 22, 11, 44, "#ffd93d");
    twinkle(f, 36, 22, 9, "#ff8fa8", 2);
    twinkle(f, 14, 54, 58, "#ff8fa8", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_paper_crane_16bit;
},
function(){
const deco_mini_flag_garland_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)));
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function scene(f, t) {
    const ys = x => {
      const u = (x - 34) / 27;
      return 11 + 13 * (1 - u * u) + Math.sin(t * 2 + x * 0.12) * 0.9;
    };
    const flags = [
      [14, ["#a3172c", "#dc2b32", "#ff5a48", "#ff9a80"]],
      [24, ["#c8860f", "#f7c51c", "#ffe14a", "#fff59a"]],
      [34, ["#1d3c97", "#2a5ad0", "#4585f0", "#9ac8ff"]],
      [44, ["#1f6b3a", "#2f9447", "#56bb4e", "#a2e26a"]],
      [54, ["#c43a72", "#f0609a", "#ff88b4", "#ffc0d8"]]
    ];
    flags.forEach(([c, r], i) => {
      const p = t * 2 - i * 1.15;
      const swing = Math.sin(p) * 3, turn = Math.cos(p);
      const tip = [c + swing, ys(c) + 22 + turn * 1.6];
      const l = [c - 5, ys(c - 5)], rr = [c + 5, ys(c + 5)], m = [c, ys(c)];
      const ml = [c - 3 + swing * 0.2 - Math.sin(p + 1.3), ys(c) + 10];
      const mr = [c + 4 + swing * 0.2 - Math.sin(p + 1.3), ys(c) + 10];
      part(() => {
        poly([l, m, tip, ml], turn > 0 ? r[2] : r[1]);
        poly([m, rr, mr, tip], turn > 0 ? r[1] : r[2]);
        line(l[0] + 1, l[1] + 3, ml[0], ml[1], r[3]);
        line(rr[0] - 1, rr[1] + 3, mr[0] - 1, mr[1], r[0]);
        line(m[0], m[1] + 4, tip[0], tip[1] - 3, turn > 0 ? r[0] : r[3]);
        const mx = c + Math.round(swing * 0.25), my = Math.round(ys(c)) + 8;
        if (i % 2 === 0) {
          ell(mx, my, 1.8, 1.8, "#fffefd");
          px(mx, my, r[2]);
        } else {
          line(mx - 3, my - 1, mx + 3, my - 1, "#fffefd");
          line(mx - 2, my + 2, mx + 2, my + 2, r[3]);
        }
      });
    });
    part(() => {
      for (let x = 11; x <= 57; x++) {
        const y = Math.round(ys(x));
        px(x, y - 1, "#ffffff");
        px(x, y, (x + 1) % 4 ? "#e6e9f5" : "#aab0cc");
        px(x, y + 1, "#b7bcd6");
      }
    });
    for (const [x, s] of [[11, 1], [57, -1]]) {
      const y = Math.round(ys(x));
      const d = Math.round(Math.sin(t * 2 + s) * 1.4);
      part(() => {
        line(x, y, x - 2 + d, y + 9, "#ffffff", 2);
        line(x, y, x + 2 + d, y + 8, "#dde1f0", 2);
        ell(x - 2.5, y - 2, 2.4, 1.6, ["#8a1a3c", "#d0305a", "#ff7a94"], 0.6);
        ell(x + 2.5, y - 2, 2.4, 1.6, ["#8a1a3c", "#d0305a", "#ff7a94"], -0.6);
      });
      part(() => ell(x, y, 1.6, 1.6, ["#8a5410", "#f0b42e", "#fff3a8"]));
    }
    outline(2);
    const bits = [[9, 0, "#ff5a48"], [19, 26, "#4585f0"], [30, 11, "#ffe14a"], [40, 35, "#ff88b4"], [50, 18, "#56bb4e"], [59, 42, "#ffe14a"]];
    for (const [x, off, c] of bits) {
      const n = (f + off) % 48;
      const y = 49 + Math.floor(n / 4);
      const dx = Math.round(Math.sin(n * Math.PI / 8) * 1.5);
      const flat = Math.floor(n / 3) % 2;
      stamp(flat ? [[x + dx, y, c], [x + dx + 1, y, c]] : [[x + dx, y, c], [x + dx, y + 1, c]]);
    }
    twinkle(f, 6, 34, 9, "#ffd93d");
    twinkle(f, 30, 20, 8, "#7fe0ff", 2);
    twinkle(f, 18, 49, 8, "#ff8fa8", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_mini_flag_garland_16bit;
},
function(){
const deco_glass_terarium_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);
  const K = "#251728", W = "#fffefd";
  const cache = {};
  let cur = main, shiftX = 0, shiftY = 0, bend = null;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }

  function px(x, y, c) {
    if (!c) return;
    x = Math.round(x) + shiftX;
    y = Math.round(y) + shiftY;
    if (bend) x += bend(y);
    if (x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = col(c);
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
  }

  function ell(cx, cy, rx, ry, r, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (u * ca - v * sa) - 0.6 * (u * sa + v * ca) + 0.65 * Math.sqrt(1 - d);
        px(x, y, pick(r, (l + 0.4) / 1.38));
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }

  function bez(a, b, c, color, w = 1) {
    let q = a;
    for (let i = 1; i <= 12; i++) {
      const t = i / 12, s = 1 - t;
      const p = [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]];
      line(q[0], q[1], p[0], p[1], color, w);
      q = p;
    }
  }

  function part(fn, edge = K) {
    layer.fill(0);
    cur = layer;
    fn();
    cur = main;
    if (edge) {
      const e = col(edge);
      for (let i = S; i < S * S - S; i++) {
        if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = e;
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
  }

  function outline(rings = 2) {
    const k = col(K);
    for (let n = 0; n < rings; n++) {
      layer.fill(0);
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1; i < y * S + S - 1; i++) {
          if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) layer[i] = k;
        }
      }
      for (let i = 0; i < S * S; i++) if (layer[i]) main[i] = layer[i];
    }
  }

  function stamp(pts, edge = K) {
    const e = col(edge);
    for (const [x, y] of pts) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (Math.round(y) + b) * S + Math.round(x) + a;
        if (!main[i]) main[i] = e;
      }
    }
    for (const [x, y, c] of pts) px(x, y, c);
  }

  function spark(x, y, r, c = "#ffd93d") {
    const pts = [[x, y, W]];
    for (let k = 1; k <= r; k++) {
      const tone = k === r ? c : W;
      pts.push([x + k, y, tone], [x - k, y, tone], [x, y + k, tone], [x, y - k, tone]);
    }
    stamp(pts);
  }

  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.min(size, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t]), c);
  }

  function shine(pos, width, amount, only) {
    const dark = col(K);
    for (let i = 0; i < S * S; i++) {
      const c = main[i];
      if (!c || c === dark) continue;
      const x = i % S, y = (i / S) | 0, d = x + y * 0.6;
      if (d < pos || d >= pos + width || (only && !only(x, y))) continue;
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      main[i] = (0xff000000 | ((b + (255 - b) * amount) << 16) | ((g + (255 - g) * amount) << 8) | (r + (255 - r) * amount)) >>> 0;
    }
  }

  function scene(f, t) {
    const MS = ["#1c4a22", "#2e6e2a", "#47922f", "#6cb63a", "#a9dc52"];
    const LF = ["#17603c", "#24874a", "#3cae52", "#72d25c", "#c0f284"];
    const ST = ["#8c90ac", "#bcc0d4", "#e6e8f2", "#ffffff"];
    const cx = 34, cy = 36;
    part(() => ell(34, 60, 17, 3.5, ["#4a2416", "#6e3a1e", "#96562a", "#bd7a3c", "#e0aa62"]));
    part(() => {
      for (let y = 14; y <= 61; y++) {
        for (let x = 8; x <= 60; x++) {
          const d = Math.hypot(x - cx, y - cy) / 25.3;
          if (d > 1) continue;
          px(x, y, d > 0.93 ? "#86c4e4" : d > 0.85 ? "#b4e0f4" : (x - cx) + (y - cy) < -8 ? "#effbff" : "#d8f2fc");
        }
      }
    });
    part(() => {
      for (let y = 45; y <= 59; y++) {
        for (let x = 10; x <= 58; x++) {
          if (Math.hypot(x - cx, y - cy) > 22.8) continue;
          let c = y < 51 ? "#6e3a1e" : y < 55 ? "#4a2416" : "#8c6a4a";
          if ((x * 5 + y * 11) % 13 === 0) c = y >= 55 ? "#c4a47a" : "#96562a";
          px(x, y, c);
        }
      }
    });
    part(() => {
      ell(21, 47, 8.5, 5, MS);
      ell(46, 46, 9.5, 6, MS);
      ell(33, 48, 11, 5, MS);
      for (let i = 0; i < 60; i++) {
        const x = 15 + (i * 23) % 38, y = 43 + (i * 7) % 9;
        if (cur[y * S + x]) px(x, y, i % 3 ? "#3c822c" : "#c4ee6a");
      }
    }, "#143818");
    for (const [x, y, rx, ry] of [[22, 53, 4, 3], [43, 52, 5, 3.2], [33, 55, 3, 2], [51, 49, 2.6, 2]]) {
      part(() => ell(x, y, rx, ry, ST), "#4a4660");
    }
    const sway = Math.round(Math.sin(t) * 1.3);
    part(() => {
      bez([33, 46], [31, 36], [35 + sway, 25], "#3c8c3c", 2);
      bez([33, 41], [28, 38], [25 + sway, 35], "#3c8c3c", 1);
      bez([33, 38], [39, 36], [42 + sway, 32], "#3c8c3c", 1);
    }, "#143818");
    const leaf = (x, y, rx, ry, a) => part(() => {
      ell(x, y, rx, ry, LF, a);
      line(x - Math.cos(a) * rx * 0.6, y - Math.sin(a) * rx * 0.6, x + Math.cos(a) * rx * 0.6, y + Math.sin(a) * rx * 0.6, "#a8e870");
    }, "#0f3c24");
    leaf(24 + sway, 34, 6.5, 4.2, 0.35);
    leaf(43 + sway, 31, 6.5, 4.2, -0.45);
    leaf(29 + sway, 24, 5.8, 3.8, 0.8);
    leaf(40 + sway, 21, 5.8, 3.8, -0.85);
    leaf(35 + sway, 27, 2.6, 2.6, 0);
    // 露
    for (const [x, y] of [[23, 33], [45, 30], [40, 19]]) {
      px(x + sway, y, "#ffffff");
      px(x + sway, y + 1, "#8fe0ff");
      px(x + sway - 1, y + 1, "#bff0ff");
    }
    for (let a = 3.3; a <= 4.35; a += 0.04) {
      px(cx + Math.cos(a) * 21.5, cy + Math.sin(a) * 21.5, "#ffffff");
      px(cx + Math.cos(a) * 20.5, cy + Math.sin(a) * 20.5, "#ffffff");
    }
    for (let a = 2.8; a <= 3.1; a += 0.04) px(cx + Math.cos(a) * 21, cy + Math.sin(a) * 21, "#ffffff");
    for (let a = 0.35; a <= 0.85; a += 0.04) px(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, "#f4fdff");
    part(() => {
      for (let i = 0; i < 120; i++) {
        const a = i / 120 * Math.PI * 2;
        const x = cx + Math.cos(a) * 13.5, y = 14 + Math.sin(a) * 3.4;
        ell(x, y, 1, 1, Math.sin(a) > 0 ? (Math.cos(a) < 0 ? "#ffffff" : "#c4ecfc") : "#8fcbe8");
      }
    }, "#4c88b4");
    outline(2);
    shine(-2 + f * 2.4, 4, 0.55, (x, y) => Math.hypot(x - cx, y - cy) < 24 && y > 18);
    twinkle(f, 3, 18, 25, "#7fe0ff");
    twinkle(f, 19, 45 + sway, 31, "#7fe0ff", 2);
    twinkle(f, 33, 24 + sway, 34, "#ffd93d", 2);
    twinkle(f, 12, 58, 14, "#ffd93d");
    twinkle(f, 40, 9, 13, "#ffd93d", 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    shiftX = 0;
    shiftY = 0;
    bend = null;
    scene(f, f / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_glass_terarium_16bit;
}
]);
