window.pixelBatch("9621-16bit",[
function(){
const dev_usb_cable_16bit = (() => {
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

  function scene(f, t) {
    const WH = ["#9ca1c2", "#c3c8df", "#e6e9f5", "#fbfbff", "#ffffff"];
    const SL = ["#4d5474", "#7f89a9", "#b4bed8", "#e4eaf9", "#ffffff"];
    // 通電の光が輪の上を回る
    function coil(cx, cy, rx, ry, phase) {
      part(() => {
        const pts = [];
        for (let i = 0; i < 180; i++) {
          const a = i / 180 * Math.PI * 2;
          pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a]);
        }
        for (const [x, y] of pts) ell(x, y, 1.6, 1.6, "#dfe3f2");
        for (const [x, y] of pts) px(x, y + 1, "#a9aecd");
        for (const [x, y, a] of pts) {
          const d = Math.abs(((a - t - phase) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
          px(x, y - 1, d < 0.28 ? "#c9f6ff" : "#ffffff");
          if (d < 0.45) px(x, y, d < 0.2 ? "#4cc7ff" : "#9fe4ff");
        }
      });
    }
    coil(34, 33, 21, 12, 0);
    coil(33, 37, 22, 13, 2.2);
    coil(35, 40, 20, 12, 4.4);
    part(() => {
      poly([[29, 45], [39, 45], [40, 56], [30, 56]], ["#22345f", "#31498a", "#4565b4", "#6c8fda"]);
      line(31, 47, 37, 47, "#9db8f0");
      ell(35, 52, 1.6, 1.6, SL);
    });
    part(() => bez([14, 33], [6, 13], [21, 12], "#dfe3f2", 3));
    part(() => bez([55, 40], [63, 57], [47, 57], "#dfe3f2", 3));
    part(() => {
      rrect(20, 7, 13, 10, 3, WH);
      rect(23, 8, 1, 8, "#b4b9d6");
      rect(26, 8, 1, 8, "#c9cde4");
    });
    part(() => {
      rrect(33, 9, 9, 6, 2, SL);
      rect(36, 11, 5, 2, "#3a4060");
      rect(36, 11, 5, 1, "#232842");
    });
    part(() => {
      rrect(36, 52, 13, 10, 3, WH);
      rect(45, 53, 1, 8, "#b4b9d6");
      rect(42, 53, 1, 8, "#c9cde4");
    });
    part(() => {
      rrect(27, 54, 9, 6, 2, SL);
      rect(28, 56, 5, 2, "#3a4060");
      rect(28, 56, 5, 1, "#232842");
    });
    outline(2);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      const size = p < 0.7;
      const ax = 46 + Math.round(p * 14), ay = 11 + Math.round(Math.sin(p * 6 + k * 2) * 3);
      const bx = 22 - Math.round(p * 14), by = 56 + Math.round(Math.sin(p * 6 + k * 2 + 1) * 3);
      for (const [x, y] of [[ax, ay], [bx, by]]) {
        stamp(size ? [[x, y, W], [x + 1, y, "#8fe6ff"], [x - 1, y, "#35b6ff"], [x, y + 1, "#35b6ff"], [x, y - 1, "#8fe6ff"]] : [[x, y, "#6fd6ff"]], "#163a7c");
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
return dev_usb_cable_16bit;
},
function(){
const dev_micro_sd_card_16bit = (() => {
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
    const GOLD = ["#c8861a", "#f0b42e", "#ffd95e", "#fff3a8"];
    const body = [[17, 8], [43, 8], [47, 12], [47, 23], [51, 27], [51, 55], [48, 58], [20, 58], [17, 55], [17, 43], [20, 41], [20, 34], [17, 32]];
    shiftY = Math.round(Math.sin(t) * 1.2);
    part(() => poly(body.map(p => [p[0] + 3, p[1] + 4]), ["#0c0911", "#141019", "#1e1927", "#2a2536"]));
    part(() => {
      poly(body, ["#19141f", "#221d2c", "#2c2739", "#373248", "#46415a"]);
      line(18, 9, 41, 9, "#7b779a");
      line(18, 10, 18, 30, "#66627f");
      line(18, 44, 18, 54, "#66627f");
      line(49, 29, 49, 54, "#1a1622");
      for (let i = 0; i < 8; i++) {
        const x = 20 + i * 3, y = i === 0 || i === 7 ? 13 : 11;
        rect(x, y, 2, 23 - y, GOLD[1]);
        rect(x, y, 1, 23 - y, GOLD[2]);
        px(x, y, GOLD[3]);
        rect(x, 22, 2, 1, GOLD[0]);
      }
      poly([[20, 33], [51, 26], [51, 37], [20, 44]], ["#8d1228", "#bd1c30", "#e23538", "#ff5d4a"]);
      line(20, 34, 50, 27, "#ff9a80");
      line(20, 47, 50, 40, "#e9ecf8");
      line(20, 49, 50, 42, "#8c90b0");
      rect(35, 47, 10, 8, "#56516e");
      rect(36, 48, 8, 6, "#6d6889");
      rect(38, 50, 4, 3, GOLD[1]);
      px(38, 50, GOLD[3]);
      for (let i = 0; i < 4; i++) {
        px(37 + i * 2, 46, "#aab3cc");
        px(37 + i * 2, 55, "#aab3cc");
      }
      ell(24, 53, 2, 2, ["#8d1228", "#e23538", "#ff8a6c"]);
    });
    outline(2);
    const pos = -8 + f * 3;
    shine(pos, 6, 0.5);
    shine(pos + 9, 2, 0.35);
    shiftY = 0;
    twinkle(f, 2, 56, 14, "#ffd93d");
    twinkle(f, 18, 10, 24, "#7fe0ff");
    twinkle(f, 33, 60, 45, "#ff8fa0");
    twinkle(f, 40, 10, 52, "#ffd93d", 2);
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
return dev_micro_sd_card_16bit;
},
function(){
const dev_wireless_keyboard_16bit = (() => {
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
    const rows = [
      [21, 3, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],
      [25, 4, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7]],
      [30, 4, [1.6, 1, 1, 1, 1, 1, 1, 1, 1, 1.2]],
      [35, 4, [1.9, 1, 1, 1, 1, 1, 1, 1, 2]],
      [40, 4, [1.3, 1.3, 1.5, 4.6, 1.5, 1, 1, 1]]
    ];
    const taps = [[2, 3], [1, 7], [3, 2], [4, 3], [2, 6], [1, 2], [3, 6], [3, 8]];
    const tap = taps[Math.floor(f / 6)], down = f % 6 < 4;
    let tapX = 34;
    part(() => {
      poly([[7, 47], [61, 47], [60, 53], [8, 53]], ["#7f84a8", "#959abb", "#adb2cf", "#c4c9e0"]);
      line(8, 47, 60, 47, "#e8ebf7");
      rrect(29, 49, 10, 2, 1, "#4c5070");
    });
    part(() => {
      poly([[11, 18], [58, 18], [62, 47], [7, 47]], ["#d5d9ea", "#e2e5f2", "#eef0f9", "#f8f9fe"]);
      line(11, 18, 57, 18, "#ffffff");
      poly([[13, 20], [56, 20], [59, 45], [10, 45]], "#b3b9d4");
      rows.forEach(([y, h, units], r) => {
        const left = 13 - (y - 20) * 0.13, wide = 56 + (y - 20) * 0.13 - left;
        const total = units.reduce((a, b) => a + b, 0);
        let sum = 0;
        units.forEach((u, i) => {
          const x0 = Math.round(left + wide * sum / total) + 1;
          sum += u;
          const x1 = Math.round(left + wide * sum / total);
          const w = x1 - x0;
          if (r === tap[0] && i === tap[1]) {
            tapX = x0 + Math.floor(w / 2);
            if (down) {
              rect(x0 - 1, y, w + 2, h + 1, "#7fd3f5");
              rect(x0, y + 1, w, h - 1, "#2fb4f4");
              rect(x0, y + 1, w, 1, "#d8f8ff");
              return;
            }
          }
          rect(x0, y, w, h - 1, "#ffffff");
          rect(x0, y + h - 1, w, 1, "#7e84aa");
          if (w > 2 && h > 3) rect(x0 + 1, y + 2, w - 1, 1, "#e4e7f5");
          px(x0 + w - 1, y, "#dfe2f1");
        });
      });
    });
    outline(2);
    rect(52, 19, 2, 1, f % 24 < 18 ? "#3fe08a" : "#b6ffd4");
    shine(-6 + f * 2.6, 5, 0.3);
    const rise = f % 6;
    const y = 13 - rise;
    stamp([[tapX, y, "#8fe6ff"], [tapX, y - 1, W]], "#163a7c");
    if (rise < 4) {
      stamp([[tapX - 4, y + 2, "#35b6ff"]], "#163a7c");
      stamp([[tapX + 4, y + 2, "#35b6ff"]], "#163a7c");
    }
    twinkle(f, 14, 9, 11, "#7fe0ff", 2);
    twinkle(f, 34, 59, 11, "#ffd93d", 2);
    twinkle(f, 4, 58, 60, "#7fe0ff", 2);
    twinkle(f, 26, 11, 60, "#ffd93d", 2);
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
return dev_wireless_keyboard_16bit;
},
function(){
const dev_drawing_tablet_16bit = (() => {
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

  function cap(x0, y0, x1, y1, rad, r) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - rad); y <= Math.max(y0, y1) + rad; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rad); x <= Math.max(x0, x1) + rad; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > rad * rad + 0.3) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 0.55 - 0.45 * (0.55 * ex + 0.83 * ey) / rad));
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
    const corner = [[7, 26], [51, 19], [61, 48], [17, 55]];
    const at = (u, v) => [0, 1].map(i =>
      corner[0][i] * (1 - u) * (1 - v) + corner[1][i] * u * (1 - v) + corner[2][i] * u * v + corner[3][i] * (1 - u) * v);
    const tipAt = n => {
      const a = n / 48 * Math.PI * 2;
      return at(0.53 + 0.2 * Math.sin(a), 0.52 + 0.19 * Math.sin(a * 2));
    };
    part(() => {
      poly([[7, 26], [17, 55], [17, 60], [7, 31]], "#14101c");
      poly([[17, 55], [61, 48], [61, 53], [17, 60]], ["#17131f", "#231e30", "#2f2a40"]);
      line(18, 57, 60, 50, "#4b4664");
    });
    part(() => {
      poly(corner, ["#242031", "#2c283c", "#353048", "#403b56", "#4e4968"]);
      line(8, 26, 50, 19, "#8c88ae");
      line(8, 27, 17, 54, "#5f5a7e");
      poly([at(0.19, 0.09), at(0.94, 0.09), at(0.94, 0.9), at(0.19, 0.9)], "#6a668c");
      poly([at(0.21, 0.12), at(0.92, 0.12), at(0.92, 0.87), at(0.21, 0.87)], ["#151220", "#1a1727", "#201d30"]);
      for (let i = 1; i < 6; i++) {
        for (let j = 1; j < 5; j++) {
          const p = at(0.21 + i * 0.118, 0.12 + j * 0.15);
          px(p[0], p[1], "#3d3958");
        }
      }
      for (let k = 0; k < 4; k++) {
        const p = at(0.085, 0.16 + k * 0.15);
        ell(p[0], p[1], 1.6, 1.6, ["#15111e", "#4b4664", "#8c88ae"]);
      }
      const led = at(0.09, 0.84);
      const lit = 0.5 + 0.5 * Math.sin(t * 2);
      if (lit > 0.35) ell(led[0], led[1], 2.6, 2.6, "#1d4f9e");
      ell(led[0], led[1], 1.4, 1.4, lit > 0.6 ? "#9ee8ff" : "#2f8cf0");
      if (lit > 0.6) px(led[0], led[1], W);
    });
    for (let k = 18; k > 0; k--) {
      const a = tipAt(f - k), b = tipAt(f - k + 1);
      line(a[0], a[1], b[0], b[1], k > 11 ? "#2763b8" : k > 4 ? "#3fb0ff" : "#c4f3ff");
    }
    const tip = tipAt(f);
    const x = Math.round(tip[0]), y = Math.round(tip[1]);
    const sway = Math.round(Math.sin(t * 2) * 1.5);
    const end = [x + 14 + sway, y - 23];
    const mid = k => [x + (end[0] - x) * k, y + (end[1] - y) * k];
    px(x + 1, y + 1, "#0d0a14");
    part(() => {
      const a = mid(0.14), b = mid(1);
      cap(a[0], a[1], b[0], b[1], 2.7, ["#2b2740", "#423d60", "#5e5986", "#8782b0", "#c4c0e4"]);
      const g0 = mid(0.2), g1 = mid(0.46);
      cap(g0[0], g0[1], g1[0], g1[1], 2.7, ["#17131f", "#221e2e", "#34304a", "#4b4668"]);
      const s0 = mid(0.3), s1 = mid(0.42);
      line(s0[0], s0[1], s1[0], s1[1], "#a9a5cc", 2);
      const r0 = mid(0.5);
      ell(r0[0], r0[1], 2.4, 1.2, ["#7f89a9", "#e4eaf9", "#ffffff"], 0.55);
      const h0 = mid(0.56), h1 = mid(0.94);
      line(h0[0] - 1, h0[1], h1[0] - 1, h1[1], "#dcd9f4");
    });
    part(() => {
      const a = mid(0.11);
      line(x, y, a[0], a[1], "#d9e0f0", 2);
      px(x, y, "#6fd8ff");
    });
    outline(2);
    twinkle(f, 6, 10, 12, "#7fe0ff");
    twinkle(f, 30, 22, 9, "#ffd93d", 2);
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
return dev_drawing_tablet_16bit;
},
function(){
const dev_smart_ring_16bit = (() => {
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

  function pick(r, t) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length)))];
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
    const tilt = Math.sin(t) * 0.22, ca = Math.cos(tilt), sa = Math.sin(tilt);
    const beat = Math.max(0, Math.sin(t * 4));
    const RIM = ["#201c2f", "#2d2940", "#423e5a", "#6a688a", "#cdd1ec"];
    const WALL = ["#07050b", "#0f0c16", "#181422", "#232033", "#35304b", "#57537a"];
    const cx = 34, cy = 35;
    part(() => {
      for (let y = 8; y < 64; y++) {
        for (let x = 5; x < 64; x++) {
          const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
          const oval = (vc, rx, ry) => u * u / (rx * rx) + (v - vc) * (v - vc) / (ry * ry);
          const top = oval(-6, 26.3, 17.3);
          if (!(top <= 1 || oval(7, 26.3, 17.3) <= 1 || (Math.abs(u) <= 26.3 && v >= -6 && v <= 7))) continue;
          let c;
          if (oval(-6, 20, 12) <= 1) {
            if (oval(7, 20, 12) <= 1) continue;
            c = pick(["#171220", "#221c30", "#302a44", "#423b5c"], 0.5 + u / 40);
            if (oval(-6, 18.6, 10.8) > 1) c = "#4c4668";
            for (const s of [-10, 0, 10]) {
              const sv = -6 - 12 * Math.sqrt(1 - s * s / 400) + 5.5;
              const d = Math.hypot((u - s) / 3, (v - sv) / 2.4);
              if (d <= 1) c = d < 0.5 && beat > 0.5 ? "#f0fff4" : beat > 0.25 ? "#7dffa6" : "#35c878";
              else if (d < 1.8 && beat > 0.3) c = "#2e9962";
              else if (d < 2.6 && beat > 0.7) c = "#22624c";
            }
          } else if (top <= 1) {
            const l = 0.5 - u / 58 - (v + 6) / 36;
            c = pick(RIM, l);
            if (oval(-6, 24.6, 15.8) > 1 && u < 8 && v < -10) c = "#c9cce6";
            if (oval(-6, 21.4, 13.2) <= 1) c = v > -6 ? "#8c8db2" : "#1c1929";
          } else {
            const n = u / 26.3;
            c = pick(WALL, Math.cos((n + 0.45) * 1.25));
            const spec = -0.56 + tilt * 0.9;
            if (Math.abs(n - spec) < 0.055) c = "#d5d9f2";
            else if (Math.abs(n - spec - 0.13) < 0.035) c = "#8d8cb4";
            else if (Math.abs(n - 0.6 - tilt * 0.5) < 0.04) c = "#6f6c96";
            if (oval(7, 24.8, 15.8) > 1 && v > 7) c = n < -0.2 ? "#6c6a94" : "#35314a";
            if (beat > 0.6 && Math.abs(n) < 0.3 && oval(-6, 27.6, 18.6) <= 1) c = "#2c4a44";
          }
          px(x, y, c);
        }
      }
    });
    outline(2);
    if (beat > 0.55) {
      spark(10, 13, beat > 0.85 ? 3 : 2, "#4ee88c");
      spark(58, 13, beat > 0.85 ? 2 : 1, "#4ee88c");
    } else if (beat > 0.1) {
      spark(10, 13, 1, "#4ee88c");
    }
    twinkle(f, 34, 57, 58, "#7fe0ff");
    twinkle(f, 10, 11, 57, "#ffd93d", 2);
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
return dev_smart_ring_16bit;
},
function(){
const dev_car_camera_16bit = (() => {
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
    const BK = ["#15111e", "#211d2e", "#2f2a40", "#3f3a54", "#57526f", "#86829f"];
    const rec = f % 16 < 9;
    part(() => {
      ell(34, 9, 13, 4.5, BK);
      ell(34, 8, 8, 2, ["#2f2a40", "#4a4563", "#6c6888"]);
    });
    part(() => {
      rrect(31, 13, 7, 13, 1, BK);
      line(33, 15, 33, 22, "#a5a1c2");
    });
    part(() => ell(34, 22, 6, 3.5, ["#3f4560", "#6c748f", "#a9b2cc", "#e4eaf9"]));
    part(() => {
      poly([[9, 31], [15, 25], [61, 25], [54, 31]], ["#3d3852", "#4a4562", "#5a5573", "#706b8a"]);
      line(16, 26, 58, 26, "#9d99ba");
      rrect(43, 27, 8, 3, 1, ["#6e0f24", "#c91f30", "#ea3a38", "#ff8a6c"]);
    });
    part(() => {
      poly([[54, 31], [61, 25], [61, 54], [54, 61]], ["#100d18", "#1a1625", "#252033"]);
      line(56, 34, 59, 31, "#47425f");
      line(56, 38, 59, 35, "#47425f");
      line(56, 42, 59, 39, "#47425f");
    });
    part(() => rrect(8, 31, 47, 30, 4, BK));
    part(() => {
      ell(37, 46, 13.5, 13.5, ["#35384e", "#4d5270", "#737a9a", "#a7b0cc", "#e8eeff"]);
      ell(37, 46, 11, 11, "#16121f");
      ell(37, 46, 9.5, 9.5, ["#2a2850", "#232048", "#1a1840", "#2c3d86", "#4a6cc0"], Math.PI);
      ell(37, 46, 5.5, 5.5, ["#05040c", "#0b0a1e", "#161440", "#2a2b6a"]);
      for (let a = 0; a < 16; a++) {
        const r = a / 16 * Math.PI * 2;
        px(37 + Math.cos(r) * 12.3, 46 + Math.sin(r) * 12.3, "#2b2d42");
      }
      const spin = Math.sin(t) * 0.45;
      for (let a = 0; a < 10; a++) {
        const r = 3.5 + a * 0.13 + spin;
        px(37 + Math.cos(r) * 7.6, 46 + Math.sin(r) * 7.6, "#9fd4ff");
      }
      for (let a = 0; a < 6; a++) {
        const r = 0.4 + a * 0.15 + spin;
        px(37 + Math.cos(r) * 7.2, 46 + Math.sin(r) * 7.2, "#a878d8");
      }
      rect(33, 41, 3, 2, W);
      px(33, 43, W);
      px(41, 50, "#e4f2ff");
    });
    if (rec) ell(15, 38, 4, 4, "#8a1830");
    part(() => {
      ell(15, 38, 2.2, 2.2, rec ? ["#c4142a", "#ff3342", "#ff6a5e", "#ffd2c4"] : ["#2e0710", "#4c0d1a", "#661524", "#85303a"]);
      if (rec) px(14, 37, W);
    });
    for (let i = 0; i < 3; i++) {
      line(12, 49 + i * 3, 19, 49 + i * 3, "#0f0c16");
      line(12, 50 + i * 3, 19, 50 + i * 3, "#6f6b8a");
    }
    outline(2);
    shine(-10 + f * 3, 4, 0.28);
    twinkle(f, 6, 32, 40, "#7fe0ff");
    twinkle(f, 28, 44, 52, "#d0a0ff", 2);
    if (rec) {
      stamp([[5, 25, "#ff5a5a"], [6, 26, "#ff5a5a"]], "#5c0c1c");
      stamp([[10, 22, "#ff5a5a"], [10, 23, "#ff5a5a"]], "#5c0c1c");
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
return dev_car_camera_16bit;
},
function(){
const dev_vr_headset_white_16bit = (() => {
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

  function cap(x0, y0, x1, y1, rad, r) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - rad); y <= Math.max(y0, y1) + rad; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rad); x <= Math.max(x0, x1) + rad; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > rad * rad + 0.3) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 0.55 - 0.45 * (0.55 * ex + 0.83 * ey) / rad));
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
    const WH = ["#9298bc", "#b9bfda", "#dde1f0", "#f2f3fc", "#ffffff"];
    const DK = ["#17131f", "#232030", "#322e43", "#45405a", "#5e5978"];
    shiftY = Math.round(Math.sin(t) * 1.2);
    part(() => {
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI + i / 40 * Math.PI;
        ell(34 + Math.cos(a) * 19, 29 + Math.sin(a) * 18, 2.6, 2.6, "#c2c7df");
      }
      for (let i = 4; i <= 36; i++) {
        const a = Math.PI + i / 40 * Math.PI;
        px(34 + Math.cos(a) * 20.5, 29 + Math.sin(a) * 19.5, "#ffffff");
        px(34 + Math.cos(a) * 17.5, 29 + Math.sin(a) * 16.5, "#8e93b6");
      }
      rrect(29, 9, 11, 5, 2, DK);
    });
    part(() => cap(9, 33, 13, 35, 3, DK));
    part(() => cap(59, 33, 55, 35, 3, DK));
    part(() => rrect(13, 44, 43, 13, 5, DK));
    part(() => {
      poly([[14, 22], [23, 18], [46, 18], [55, 22], [60, 30], [59, 44], [53, 50], [44, 52], [39, 47], [30, 47], [25, 52], [16, 50], [10, 44], [9, 30]], WH);
      line(23, 19, 45, 19, "#ffffff");
      line(27, 21, 41, 21, "#b9bfda");
      line(17, 49, 24, 51, "#8e93b6");
      line(45, 51, 52, 49, "#8e93b6");
    });
    part(() => {
      poly([[15, 27], [21, 24], [48, 24], [54, 27], [56, 36], [52, 44], [44, 45], [39, 41], [30, 41], [25, 45], [17, 44], [13, 36]], ["#0c0917", "#141130", "#1d1a40", "#2a2858", "#3b3d74"]);
      line(17, 28, 24, 25, "#c8cef6");
      line(16, 30, 19, 28, "#8f97d0");
      line(47, 42, 52, 38, "#4a4e8c");
      const sx = 18 + 33 * (0.5 - 0.5 * Math.cos(t * 2));
      for (let x = 15; x <= 54; x++) {
        const y = 34 + Math.round(2.2 * (1 - (x - 34.5) * (x - 34.5) / 400));
        const d = Math.abs(x - sx);
        px(x, y, d < 2.5 ? "#f0fdff" : d < 6 ? "#6fe0ff" : "#1f7ce0");
        if (d < 9) px(x, y + 1, d < 4 ? "#3fc0ff" : "#1c50a8");
        if (d < 4) px(x, y - 1, "#8ce8ff");
        if (d < 1.5) { px(x, y - 2, "#3fc0ff"); px(x, y + 2, "#3fc0ff"); }
      }
    });
    part(() => ell(12, 44, 1.6, 1.6, DK), "#5e6288");
    part(() => ell(57, 44, 1.6, 1.6, DK), "#5e6288");
    outline(2);
    shiftY = 0;
    twinkle(f, 3, 9, 12, "#7fe0ff");
    twinkle(f, 27, 59, 13, "#7fe0ff");
    twinkle(f, 15, 57, 59, "#ffd93d", 2);
    twinkle(f, 39, 11, 59, "#ffd93d", 2);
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
return dev_vr_headset_white_16bit;
},
function(){
const dev_cord_reel_16bit = (() => {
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

  function cap(x0, y0, x1, y1, rad, r) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - rad); y <= Math.max(y0, y1) + rad; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rad); x <= Math.max(x0, x1) + rad; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > rad * rad + 0.3) continue;
        px(x, y, typeof r === "string" ? r : pick(r, 0.55 - 0.45 * (0.55 * ex + 0.83 * ey) / rad));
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
    const YL = ["#a4620c", "#d8940f", "#f5bf18", "#ffdc3c", "#fff08a"];
    const BK = ["#15111e", "#221e2e", "#332f45", "#4b4763", "#77739a"];
    const sway = Math.round(Math.sin(t) * 1.4);
    const lit = 0.5 + 0.5 * Math.sin(t * 3);
    part(() => {
      cap(21, 48, 15, 59, 2, BK);
      cap(43, 48, 49, 59, 2, BK);
    });
    part(() => rrect(10, 58, 45, 4, 2, ["#3f4560", "#5d6583", "#8a93af", "#c6cde0"]));
    shiftX = sway;
    part(() => {
      cap(23, 17, 26, 9, 2.2, BK);
      cap(26, 9, 39, 9, 2.2, BK);
      cap(39, 9, 42, 17, 2.2, BK);
      rrect(28, 7, 10, 5, 2, ["#7a0f20", "#c91f30", "#ea3a38", "#ff8a6c"]);
    });
    part(() => ell(35, 33, 21, 21, ["#6e3c06", "#8c5209", "#ab6c0c", "#c8860f"]));
    part(() => {
      ell(33, 35, 19.5, 19.5, "#1d1928");
      for (const r of [18, 15.5, 13]) {
        for (let i = 0; i < 90; i++) {
          const a = i / 90 * Math.PI * 2;
          const lum = Math.cos(a - 4);
          px(33 + Math.cos(a) * r, 35 + Math.sin(a) * r, lum > 0.75 ? "#8a86a8" : lum > 0 ? "#4b4763" : "#35314a");
        }
      }
    });
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * Math.PI * 2 + 0.52;
        cap(32 + Math.cos(a) * 11, 35 + Math.sin(a) * 11, 32 + Math.cos(a) * 20, 35 + Math.sin(a) * 20, 2.2, YL);
      }
      for (let i = 0; i < 200; i++) {
        const a = i / 200 * Math.PI * 2;
        const lum = Math.cos(a - 3.9);
        ell(32 + Math.cos(a) * 20.5, 35 + Math.sin(a) * 20.5, 1.4, 1.4, pick(YL, 0.5 + lum * 0.45));
      }
    });
    part(() => ell(32, 35, 13.5, 13.5, ["#b87408", "#e5a50f", "#f9c81c", "#ffdc3c", "#fff08a"]));
    for (const [x, y] of [[32, 27], [26, 37], [38, 37]]) {
      part(() => {
        rrect(x - 4, y - 3, 9, 8, 2, ["#b9ad8c", "#e6dcbc", "#fbf4da", "#ffffff"]);
        rect(x - 2, y - 1, 1, 4, K);
        rect(x + 2, y - 1, 1, 4, K);
        px(x, y + 3, "#8a7f62");
      });
    }
    if (lit > 0.55) ell(32, 45, 3, 2.4, "#c4501c");
    part(() => ell(32, 45, 1.8, 1.4, lit > 0.55 ? ["#ff5a2a", "#ff8a4a", "#ffe0b0"] : ["#5e1410", "#8a2418", "#b8503a"]));
    shiftX = 0;
    part(() => {
      bez([48, 46], [61, 43], [57 + sway, 50], "#2a2638", 3);
    });
    part(() => {
      rrect(53 + sway, 50, 9, 8, 2, BK);
      rect(55 + sway, 58, 2, 3, "#c6cde0");
      rect(59 + sway, 58, 2, 3, "#c6cde0");
    });
    outline(2);
    twinkle(f, 4, 10, 14, "#ffd93d");
    twinkle(f, 26, 57, 12, "#ffd93d");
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
return dev_cord_reel_16bit;
},
function(){
const street_telephone_pole_16bit = (() => {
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
    const CN = ["#4e5268", "#6d7189", "#8f93a9", "#b4b8c9", "#dcdfe9"];
    const MT = ["#2e3248", "#4a4f6a", "#6d7390", "#9aa1bc"];
    const wind = Math.sin(t);
    part(() => {
      for (let y = 7; y <= 62; y++) {
        const half = 3 + (y - 7) / 55 * 1.6;
        for (let x = Math.round(34 - half); x <= Math.round(34 + half); x++) {
          let c = pick(CN, Math.cos(((x - 34) / half + 0.45) * 1.2));
          if (y % 11 === 2) c = x < 34 ? "#8f93a9" : "#5b5f76";
          else if ((x * 7 + y * 13) % 31 === 0) c = "#777b92";
          px(x, y, c);
        }
      }
    });
    part(() => ell(34, 7, 3.4, 1.6, CN));
    part(() => {
      rect(13, 12, 43, 3, MT[1]);
      rect(13, 12, 43, 1, MT[3]);
      rect(17, 22, 35, 3, MT[1]);
      rect(17, 22, 35, 1, MT[3]);
    });
    line(23, 15, 31, 20, MT[2]);
    line(45, 15, 37, 20, MT[0]);
    for (const [x, y] of [[15, 8], [23, 8], [45, 8], [53, 8], [19, 18], [49, 18]]) {
      part(() => {
        rect(x - 1, y, 4, 1, "#c6cbe0");
        rect(x, y - 1, 2, 5, "#f4f5fc");
        rect(x - 1, y + 2, 4, 1, "#e2e5f2");
        px(x + 1, y + 1, "#aab0cc");
        px(x, y - 1, "#ffffff");
      });
    }
    part(() => {
      rrect(38, 29, 15, 18, 3, ["#15111e", "#221e2e", "#38344c", "#545070", "#8a86aa"]);
      for (let x = 41; x <= 50; x += 3) {
        line(x, 33, x, 43, "#15111e");
        line(x + 1, 33, x + 1, 43, "#6a6688");
      }
    });
    part(() => ell(45, 29, 7.5, 2.5, ["#2e2a40", "#4a4664", "#6e6a8c", "#a5a2c4"]));
    part(() => {
      rect(42, 25, 2, 3, "#f4f5fc");
      rect(48, 25, 2, 3, "#e2e5f2");
    });
    part(() => {
      rect(36, 35, 3, 2, MT[2]);
      rect(36, 42, 3, 2, MT[2]);
    });
    part(() => {
      for (let y = 48; y <= 58; y++) {
        const half = 3 + (y - 7) / 55 * 1.6 + 0.6;
        for (let x = Math.round(34 - half); x <= Math.round(34 + half); x++) {
          const yellow = Math.floor((x + y) / 4) % 2 === 0;
          px(x, y, yellow ? (x < 34 ? "#ffd93d" : "#d89a10") : (x < 34 ? "#3a3650" : "#1d1928"));
        }
      }
    });
    part(() => {
      rect(30, 39, 2, 1, MT[3]);
      rect(29, 44, 2, 1, MT[3]);
    });
    part(() => poly([[24, 60], [44, 60], [46, 64], [22, 64]], CN));
    // 鳥は揺れる電線の上でぴょこんと動く
    const lift = Math.round(wind * 1.2);
    const bird = (cx, dir, hop, flick) => {
      const base = 23 + lift - hop;
      part(() => {
        line(cx - dir * 3, base - 3, cx - dir * 6, base - 5 - flick, "#4a3550", 2);
        ell(cx, base - 3, 4.2, 3.3, ["#3d2a42", "#5a4058", "#7a5a6e", "#a07e88"]);
        ell(cx + dir * 0.5, base - 2, 2.4, 1.8, ["#b9a9b4", "#dccfd2", "#f6eeea"]);
        ell(cx + dir * 3, base - 6, 2.8, 2.8, ["#3d2a42", "#5a4058", "#7a5a6e", "#a07e88"]);
        line(cx - dir * 2, base - 4, cx - dir * 4, base - 2, "#33223a");
        px(cx + dir * 3, base - 5, "#f6eeea");
        px(cx + dir * 4, base - 7, "#ffffff");
        px(cx + dir * 4, base - 6, K);
        rect(cx + (dir > 0 ? 6 : -7), base - 6, 2, 1, "#ffae2b");
      });
      px(cx - 1, base + 1, "#ffae2b");
      px(cx + 1, base + 1, "#ffae2b");
    };
    bird(12, 1, f % 24 >= 8 && f % 24 < 11 ? 1 : 0, f % 16 < 4 ? 1 : 0);
    bird(57, -1, f % 24 >= 20 && f % 24 < 23 ? 1 : 0, (f + 8) % 16 < 4 ? 1 : 0);
    outline(1);
    const behind = (a, b, c) => {
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const x = Math.round((1 - s) * (1 - s) * a[0] + 2 * s * (1 - s) * b[0] + s * s * c[0]);
        const y = Math.round((1 - s) * (1 - s) * a[1] + 2 * s * (1 - s) * b[1] + s * s * c[1]);
        if (!main[y * S + x]) px(x, y, "#2b2540");
      }
    };
    behind([15, 8], [10, 13], [5, 13 + lift]);
    behind([54, 8], [58, 13], [62, 13 + lift]);
    behind([16, 8], [19, 10], [22, 8]);
    behind([46, 8], [49, 10], [52, 8]);
    behind([19, 18], [12, 26 + lift], [5, 26 + lift]);
    behind([50, 18], [56, 26 + lift], [62, 26 + lift]);
    behind([24, 9], [34, 16 + Math.round(wind)], [44, 9]);
    behind([20, 20], [28, 33], [38, 34]);
    twinkle(f, 5, 8, 36, "#ffd93d", 2);
    twinkle(f, 21, 58, 34, "#7fe0ff", 2);
    twinkle(f, 37, 40, 8, "#ffd93d", 2);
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
return street_telephone_pole_16bit;
},
function(){
const street_rail_crossing_16bit = (() => {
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

  function scene(f, t) {
    const CN = ["#51546a", "#72768c", "#969aae", "#b9bdcc", "#d8dbe4"];
    const BK = ["#15111e", "#221e2e", "#332f45", "#4b4763", "#77739a"];
    const left = Math.floor(f / 6) % 2 === 0;
    const shake = f % 6 < 2 ? 1 : 0;
    const stripe = (x, y, on, hi, lo) => on ? (hi ? "#ffe45c" : lo ? "#c8860f" : "#ffc81e") : (hi ? "#4b4763" : lo ? "#120f1a" : "#27222f");
    part(() => poly([[13, 56], [29, 56], [32, 62], [10, 62]], CN));
    part(() => {
      for (let y = 14; y <= 57; y++) {
        for (let x = 18; x <= 24; x++) px(x, y, stripe(x, y, Math.floor((y + x * 0.6) / 5) % 2 === 0, x === 19, x >= 23));
      }
    });
    part(() => rrect(6, 45, 9, 9, 2, BK));
    part(() => {
      for (let x = 22; x <= 60; x++) {
        for (let j = 0; j < 6; j++) {
          const y = 46 + j + (x > 44 ? shake : 0);
          px(x, y, stripe(x, y, Math.floor((x + j) / 6) % 2 === 0, j === 0, j === 5));
        }
      }
    });
    part(() => {
      rrect(14, 43, 14, 13, 2, ["#3f4560", "#5d6583", "#7d86a3", "#a5aec8", "#d9e0f0"]);
      ell(21, 49, 3, 3, BK);
      px(20, 48, "#d9e0f0");
    });
    part(() => ell(59, 49 + shake, 2.4, 2.4, ["#8a0f22", "#e0242f", "#ff6a55", "#ffd2c4"]));
    part(() => rect(10, 29, 23, 5, "#332f45"));
    for (const [x, lit] of [[12, left], [30, !left]]) {
      part(() => ell(x, 31, 6.5, 6.5, BK));
      part(() => ell(x, 32, 4.2, 4.2, lit ? ["#d0101f", "#f62a32", "#ff5f4c", "#ffab90", "#ffe8da"] : ["#2a050d", "#420914", "#5a0f1d", "#741726", "#8e2c38"]));
      if (lit) rect(x - 2, 30, 2, 2, W);
      else px(x - 2, 30, "#b05560");
      line(x - 4, 26, x + 4, 26, "#8a86aa");
    }
    const bar = (x0, y0, x1, y1) => part(() => {
      for (let i = 0; i <= 44; i++) {
        const s = i / 44, x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s;
        ell(x, y, 2.2, 2.2, Math.floor(s * 6.99) % 2 ? "#27222f" : "#ffc81e");
      }
      for (let i = 0; i <= 44; i++) {
        const s = i / 44;
        if (Math.floor(s * 6.99) % 2 === 0) px(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s - 2, "#fff2a0");
      }
    });
    bar(10, 8, 32, 22);
    bar(32, 8, 10, 22);
    part(() => ell(21, 15, 3, 3, ["#8a93af", "#c6cde0", "#eef2ff", "#ffffff"]));
    outline(2);
    const nx = left ? 4 : 39;
    const dir = left ? -1 : 1;
    const pop = f % 6 < 3 ? 1 : 0;
    if (left) {
      stamp([[nx, 24 - pop, "#ff6a55"], [nx + 1, 23 - pop, "#ff6a55"]], "#5c0c1c");
      stamp([[nx, 39 + pop, "#ff6a55"], [nx + 1, 40 + pop, "#ff6a55"]], "#5c0c1c");
    } else {
      stamp([[nx + pop, 25 - pop, "#ff6a55"], [nx + 1 + pop, 24 - pop, "#ff6a55"]], "#5c0c1c");
      stamp([[nx + dir * 2 + pop, 31, "#ff6a55"], [nx + dir * 3 + pop, 31, "#ff6a55"]], "#5c0c1c");
      stamp([[nx + pop, 37 + pop, "#ff6a55"], [nx + 1 + pop, 38 + pop, "#ff6a55"]], "#5c0c1c");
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
return street_rail_crossing_16bit;
}
]);
