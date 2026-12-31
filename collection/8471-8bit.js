window.pixelBatch("8471-8bit",[
function(){
const animal_superb_fairywren_8bit = (() => {
  // 瑠璃色の頭羽が輝く極小の青い小鳥　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const hop = t >= 14 && t < 20 ? 1 : 0;
  const tail = [0, 0, 1, 1, 2, 2, 1, 1][Math.floor(f / 3) % 8];
  part(() => {
    rect(2, 19, 19, 2, "#a8703c");
    rect(2, 19, 19, 1, "#d89c58");
    px(8, 20, "#7a4a24"); px(15, 20, "#7a4a24");
  });
  part(() => { map(17, 17, [".gG", "ggg", ".g."], { g: "#3cae4c", G: "#9ae068" }); });
  const dy = -hop;
  part(() => {
    line(14, 12 + dy, 17 + tail, 3 + tail + dy, "#1c5cd0");
    line(15, 13 + dy, 18 + tail, 4 + tail + dy, "#3fa4ff");
    px(17 + tail, 2 + tail + dy, "#8cdcff");
  });
  line(9, 16 + dy, 9, 18, "#6a3c2c"); line(13, 16 + dy, 13, 18, "#6a3c2c");
  px(8, 18, "#6a3c2c"); px(12, 18, "#6a3c2c");
  part(() => {
    ell(11.5, 13.5 + dy, 4.4, 3.4, "#d8d4e4");
    ell(10.8, 14.2 + dy, 3, 2.2, "#ffffff");
    ell(13.4, 12.6 + dy, 2.8, 2.2, "#7a5640");
    line(12, 13 + dy, 15, 14 + dy, "#4a3028");
    px(13, 11 + dy, "#a8805c");
  });
  part(() => {
    ell(8, 8 + dy, 4, 4, "#1c64e0");
    ell(7.6, 6.8 + dy, 3, 2.2, "#3fa4ff");
    ell(10.6, 9 + dy, 1.8, 1.4, "#8cdcff");
    rect(4, 8 + dy, 7, 1, "#161028");
    rect(5, 11 + dy, 6, 1, "#161028"); rect(6, 12 + dy, 5, 1, "#161028");
    px(10, 10 + dy, "#161028");
  });
  if (f % 48 >= 44) rect(6, 8 + dy, 2, 1, "#161028");
  else { rect(6, 7 + dy, 2, 2, "#161028"); px(6, 7 + dy, "#ffffff"); }
  px(6, 5 + dy, "#c4f0ff"); px(7, 5 + dy, "#8cdcff");
  part(() => { px(3, 9 + dy, "#4a4060"); px(2, 9 + dy, "#4a4060"); px(3, 10 + dy, "#2c2440"); });
  twinkle(4, 3, (f % 48) - 6, "#8cdcff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return animal_superb_fairywren_8bit;
},
function(){
const food_greek_loukoumades_8bit = (() => {
  // 蜂蜜と胡桃が輝く黄金の丸揚げ菓子　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  part(() => {
    ell(11, 17.4, 9, 2.6, "#2458d8");
    ell(11, 17, 7.8, 1.8, "#ffffff");
    ell(11, 17.4, 6, 1.2, "#d8e0f4");
  });
  const ball = (x, y) => {
    part(() => {
      ell(x, y, 2.6, 2.6, "#b85c10");
      ell(x - 0.3, y - 0.4, 2.2, 2.1, "#ee9a1e");
      ell(x - 0.8, y - 1, 1.2, 1, "#ffc844");
      px(x - 1, y - 1, "#fff0a0");
    });
  };
  ball(6, 14); ball(16, 14); ball(11, 15);
  ball(8.5, 10); ball(13.5, 10);
  ball(11, 6);
  [[10, 4], [11, 4], [12, 4], [12, 5], [12, 6], [9, 5], [8, 9], [9, 9], [9, 10], [14, 9], [15, 9], [15, 10], [15, 11], [5, 13], [6, 13], [11, 14], [11, 15], [16, 13]].forEach(([x, y], i) => {
    const glint = (i + Math.floor(f / 3)) % 8 === 0;
    px(x, y, glint ? "#ffffff" : "#ffd21e");
  });
  [[10, 5], [13, 9], [7, 11], [7, 14], [17, 13], [12, 14]].forEach(([x, y], i) => px(x, y, i % 2 ? "#7a3c18" : "#a8642c"));
  const drip = Math.floor(f / 8) % 4;
  px(15, 12, "#ffd21e"); if (drip > 1) px(15, 13, "#ffc41e");
  [[8, 0], [14, 24]].forEach(([x, off]) => {
    const t = (f + off) % 48;
    if (t >= 36) return;
    const top = 6 - Math.floor(t / 10);
    for (let k = 0; k < 3; k++) fx(x + Math.round(Math.sin((k + t / 4) * 1.4) * 0.8), top - k, "#a498bc");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return food_greek_loukoumades_8bit;
},
function(){
const saw_sharpening_taper_file_8bit = (() => {
  // のこぎりの歯を目立てする三角ヤスリ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.round(Math.sin(f / 24 * Math.PI * 2) * 1.5);
  part(() => {
    rect(3, 16, 17, 3, "#6c7ca8");
    rect(3, 16, 17, 1, "#a8b4d0");
    for (let x = 3; x <= 15; x += 4) {
      px(x + 2, 13, "#e4ecff");
      rect(x + 1, 14, 2, 1, "#a8b4d0");
      rect(x, 15, 3, 1, "#8e9cc4"); px(x + 3, 15, "#6c7ca8");
    }
  });
  part(() => { rect(3, 19, 17, 2, "#c07c3c"); rect(3, 19, 17, 1, "#e8a860"); });
  px(5, 18, "#4a5480"); px(17, 18, "#4a5480");
  const dx = s, dy = -Math.round(s * 0.6);
  part(() => {
    line(8 + dx, 10 + dy, 17 + dx, 4 + dy, "#ffffff");
    line(8 + dx, 11 + dy, 18 + dx, 4 + dy, "#b8c4e0");
    line(9 + dx, 12 + dy, 17 + dx, 6 + dy, "#6c7ca8");
    px(18 + dx, 3 + dy, "#e4ecff");
  });
  for (let k = 0; k < 4; k++) px(10 + 2 * k + dx, 10 - Math.round(1.35 * k) + dy, "#6c7ca8");
  part(() => {
    line(4 + dx, 12 + dy, 7 + dx, 10 + dy, "#ff6a58");
    line(4 + dx, 13 + dy, 8 + dx, 11 + dy, "#e8283c");
    line(5 + dx, 14 + dy, 8 + dx, 12 + dy, "#a8142c");
    px(3 + dx, 13 + dy, "#e8283c");
  });
  part(() => { line(8 + dx, 10 + dy, 9 + dx, 12 + dy, "#ffc52e"); });
  twinkle(13, 13, (f % 24) - 2, "#bfeaff");
  twinkle(5, 5, (f % 48) - 30, "#ffe46a");
  if (f % 24 < 8) { fx(12 - (f % 8 >> 1), 13, "#e4ecff"); fx(16 + (f % 8 >> 1), 12, "#e4ecff"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return saw_sharpening_taper_file_8bit;
},
function(){
const char_soap_wire_cutter_8bit = (() => {
  // 香り石鹸の塊を弦で切る手作り石鹸職人　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 48;
  const drop = t < 8 ? 0 : t < 24 ? Math.floor((t - 8) / 3) : t < 34 ? 5 : Math.max(0, 5 - Math.floor((t - 34) / 2));
  part(() => {
    rect(6, 10, 11, 5, "#3cae9c");
    rect(8, 10, 7, 5, "#fff0cc");
    px(8, 10, "#3cae9c"); px(14, 10, "#3cae9c");
  });
  px(10, 11, "#d8ac6c"); px(12, 11, "#d8ac6c");
  part(() => {
    ell(11, 6, 4.4, 3.8, "#8a4a28");
    ell(11, 7.2, 3.2, 2.8, "#ffd2a8");
    ell(11, 2.8, 1.8, 1, "#8a4a28");
    rect(8, 4, 7, 1, "#b8703c");
    px(9, 5, "#8a4a28"); px(10, 5, "#8a4a28");
  });
  px(9, 7, "#3a1c30"); px(13, 7, "#3a1c30");
  px(8, 8, "#ff8a8a"); px(14, 8, "#ff8a8a");
  rect(10, 9, 3, 1, "#c8404c"); px(9, 8, "#ffd2a8");
  part(() => {
    rect(5, 14, 13, 4, "#b48ce8");
    rect(5, 14, 13, 1, "#e4d0ff");
    rect(5, 17, 13, 1, "#8a62c4");
    [[6, 16], [7, 15], [8, 15], [9, 16], [12, 16], [13, 15], [14, 16], [15, 16], [16, 15]].forEach(([x, y]) => px(x, y, "#ffffff"));
  });
  if (drop > 0) {
    const d = Math.min(drop, 4);
    rect(11, 14, 1, d, "#4a2c70");
  }
  part(() => { rect(2, 19, 19, 2, "#c07c3c"); rect(2, 19, 19, 1, "#e8a860"); });
  const wy = 12 + drop;
  line(5, wy, 17, wy, "#7d8db4");
  px(8 + (f % 8), wy, "#ffffff");
  const hand = x => part(() => {
    rect(x, wy - 1, 3, 3, "#ffd2a8");
    px(x + 2, wy + 1, "#e8a47c");
  });
  hand(2); hand(18);
  [[3, 8, 0], [19, 7, 5], [4, 4, 10], [18, 3, 14]].forEach(([x, y, off], i) => {
    const k = t - 16 - off;
    if (k < 0 || k > 16) return;
    const yy = y - Math.floor(k / 5);
    fx(x, yy, i % 2 ? "#c49cff" : "#f48cd0");
    if (k > 3 && k < 12) { fx(x + 1, yy, "#e4d0ff"); fx(x, yy - 1, "#ffffff"); }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return char_soap_wire_cutter_8bit;
},
function(){
const ui_photo_pose_frame_8bit = (() => {
  // 撮影演出の枠と星が光るフォトUI　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function map(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        const near = [x > 0 && src[i - 1], x < S - 1 && src[i + 1], src[i - S], src[i + S]];
        if (near.some(c => c && c !== K)) dst[i] = K;
      }
    }
  }
  function part(fn) {
    const prev = cur, layer = new Array(S * S).fill("");
    cur = layer; fn(); cur = prev;
    edge(layer, cur);
    for (let i = 0; i < S * S; i++) if (layer[i]) cur[i] = layer[i];
  }
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function twinkle(x, y, t, c) {
    if (t < 0 || t > 8) return;
    fx(x, y, "#ffffff");
    if (t > 2 && t < 7) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = cur.slice();
    edge(cur, out);
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 48;
  const k = t >= 16 && t < 30 ? 1 : 0;
  const flash = t >= 20 && t < 26;
  const corner = (x, y, sx, sy) => part(() => {
    for (let i = 0; i < 5; i++) {
      px(x + sx * i, y, "#ffffff"); px(x + sx * i, y + sy, "#c4d0f0");
      px(x, y + sy * i, "#ffffff"); px(x + sx, y + sy * i, "#c4d0f0");
    }
    px(x + sx, y + sy, "#c4d0f0");
  });
  corner(2 + k, 2 + k, 1, 1);
  corner(20 - k, 2 + k, -1, 1);
  corner(2 + k, 20 - k, 1, -1);
  corner(20 - k, 20 - k, -1, -1);
  if (flash) {
    const r = t < 23 ? 7 : 8;
    for (let a = 0; a < 8; a++) {
      const dx = Math.round(Math.cos(a * Math.PI / 4)), dy = Math.round(Math.sin(a * Math.PI / 4));
      const d = dx && dy ? r - 2 : r;
      fx(11 + dx * d, 12 + dy * d, "#ffffff");
      fx(11 + dx * (d - 1), 12 + dy * (d - 1), "#fff6b0");
    }
  }
  part(() => {
    map(5, 6, [
      "......y......",
      ".....yYy.....",
      ".....yYy.....",
      "yyyyyYYYyyyyy",
      ".yYYYYYYYYYo.",
      "..yYYYYYYYo..",
      "...YYYYYYY...",
      "...YYYYYYo...",
      "..yYYoooYYo..",
      "..yoo...ooo..",
      "..o.......o.."
    ], flash && t < 23 ? { y: "#fff6b0", Y: "#ffffff", o: "#ffe27a" } : { y: "#ffe46a", Y: "#ffc81e", o: "#ee8a10" });
  });
  if (t >= 30 && t < 42) { rect(8, 11, 2, 1, "#3a1c30"); rect(13, 11, 2, 1, "#3a1c30"); }
  else { rect(9, 11, 1, 2, "#3a1c30"); rect(13, 11, 1, 2, "#3a1c30"); }
  px(8, 13, "#ff6a6a"); px(14, 13, "#ff6a6a");
  px(11, 13, "#c8404c");
  const on = t % 16 < 10;
  part(() => {
    ell(17, 5, 1.8, 1.8, on ? "#e8283c" : "#a8142c");
    px(16, 4, "#ffffff"); px(17, 4, on ? "#ff8a80" : "#e8283c");
  });
  twinkle(5, 16, t - 34, "#ffe46a");
  twinkle(18, 14, t - 4, "#ffe46a");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    cur = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return ui_photo_pose_frame_8bit;
},
function(){
const orchard_slope_monorail_8bit = (() => {
  // みかん山の農園モノレール　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    const s = Math.round(Math.sin(f / N * TAU) * 2);
    const ry = (x) => Math.round(20 - (x - 3) * 0.5);
    for (let x = 3; x <= 20; x++) {
      px(x, ry(x), "#e4ecf4");
      px(x, ry(x) + 1, x % 2 ? "#8f9bb0" : "#4d5670");
    }
    const bob = Math.floor(f / 3) % 2;
    // 赤いエンジン機（斜面に沿って一列ずつ段差をつける）
    for (let i = 0; i < 6; i++) {
      const x = 5 + s + i, b = ry(x) - 2;
      for (let j = 0; j < 5; j++) px(x, b - j, j === 4 ? "#ff8a70" : j === 0 ? "#a81e2c" : "#e8383a");
      if (i >= 3 && i <= 4) { px(x, b - 3, "#bfeaff"); px(x, b - 2, "#5fb4e8"); }
      if (i === 1 || i === 4) px(x, b + 1, "#251728");
    }
    px(6 + s, ry(6 + s) - 7, "#c8d0dc");
    // みかん籠の荷車
    for (let i = 0; i < 6; i++) {
      const x = 13 + s + i, b = ry(x) - 2;
      px(x, b, "#8a4a1c");
      px(x, b - 1, i % 2 ? "#c87c30" : "#e8a048");
      px(x, b - 2, "#a86024");
      if (i === 1 || i === 4) px(x, b + 1, "#251728");
    }
    [[13, 3], [16, 3], [14.5, 4]].forEach(([x, h], k) => {
      const X = Math.round(x) + s, Y = ry(X + 1) - 2 - h - ((bob + k) % 2 === 0 && k === 2 ? 1 : 0);
      rect(X, Y, 3, 2, "#ff9818");
      px(X, Y, "#ffd050");
      px(X + 2, Y + 1, "#d86010");
      px(X + 1, Y - 1, "#48a838");
    });
    if (f % 8 < 4) dot(3 + s, ry(3) - 4, "#a89cb8");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return orchard_slope_monorail_8bit;
},
function(){
const moroccan_tannery_vats_8bit = (() => {
  // 色とりどりの染色壺の革染め場　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function scene(f) {
    rect(3, 4, 18, 17, "#f4dca8");
    for (let x = 3; x <= 19; x += 4) rect(x, 2, 2, 2, "#f4dca8");
    rect(3, 4, 18, 1, "#fff0c8");
    rect(10, 5, 4, 3, "#6a3830");
    px(10, 5, "#f4dca8"); px(13, 5, "#f4dca8");
    rect(5, 5, 2, 2, "#3c78b8"); rect(17, 5, 2, 2, "#3c78b8");
    rect(3, 8, 18, 13, "#b87848");
    const cols = [["#e03440", "#ff8a80"], ["#f8c020", "#fff088"], ["#2c50b0", "#6c98f0"],
      ["#28985c", "#70e098"], ["#d02c38", "#ff7870"], ["#f0a818", "#ffe070"],
      ["#3448a8", "#7088e8"], ["#1c8c70", "#60d8b0"], ["#b83890", "#f880c8"]];
    for (let k = 0; k < 9; k++) {
      const x = 3 + (k % 3) * 6 + (k % 3 === 0 ? 1 : 0) - (k % 3 === 2 ? 1 : 0), y = 9 + Math.floor(k / 3) * 4;
      rect(x + 1, y, 3, 1, "#fff4dc");
      rect(x, y + 1, 5, 2, "#ecd4b0");
      rect(x + 1, y + 3, 3, 1, "#8c5c44");
      rect(x + 1, y + 1, 3, 2, cols[k][0]);
      const p = Math.floor((f + k * 5) / 6) % 4;
      px(x + 1 + p % 3, y + 1 + (p > 1 ? 1 : 0), cols[k][1]);
      if ((f + k * 11) % 48 < 4) px(x + 2, y + 1, "#ffffff");
    }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return moroccan_tannery_vats_8bit;
},
function(){
const dragonfly_glider_cape_8bit = (() => {
  // 透き通る四枚翅の昆虫騎士外套　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    const flap = [0, 0, -1, -1, 0, 0, 1, 1][f % 8];
    const up = [".gggg....", "gwwwgg...", "gwyyggg..", "gwggyggg.", ".ggggygg.", "..ggggyyg", ".....gggy"];
    const low = [".....ggyy", "..ggggygg", ".gwwyyggg", ".gwyggg..", ".gggg....", "..gg....."];
    const pal = { g: "#98e8c0", w: "#e8fff4", y: "#e8a818" };
    const wing = (rows, y0, amp) => rows.forEach((row, j) => {
      for (let i = 0; i < 9; i++) {
        if (row[i] === ".") continue;
        const y = y0 + j + Math.round(amp * flap * (8 - i) / 8);
        px(3 + i, y, pal[row[i]]);
        px(20 - i, y, pal[row[i]]);
      }
    });
    wing(up, 3, 1);
    wing(low, 13, -1);
    art(9, 9, ["YYyyYY", "YcddcY", ".GddG.", ".GddG.", ".GGGG.", "GGddGG", "GGddGG", "Gd..dG", "d....d"], { Y: "#e8a828", y: "#fff080", c: "#38d8c0", G: "#2c8858", d: "#185c48" });
    const h = Math.floor(f / 3) % 8;
    const tint = ["#ff9ad8", "#8ad8ff", "#fff27a"][Math.floor(f / 8) % 3];
    px(3 + h, 4 + Math.round(h * 0.7), tint);
    px(20 - h, 4 + Math.round(h * 0.7), tint);
    px(5 + Math.floor(h / 2), 18 - Math.floor(h / 2), tint);
    px(18 - Math.floor(h / 2), 18 - Math.floor(h / 2), tint);
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return dragonfly_glider_cape_8bit;
},
function(){
const moon_pillar_halo_8bit = (() => {
  // 満月を貫く月柱　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    ell(11.5, 11.5, 8.6, 8.2, "#27306c");
    ell(11.5, 11.5, 6.6, 6.4, "#343f88");
    const br = Math.sin(f / N * TAU * 2);
    for (let y = 2; y <= 20; y++) {
      const flow = (y + Math.floor(f / 3)) % 6 === 0;
      px(11, y, flow ? "#ffffff" : "#ffe68a");
      px(12, y, flow ? "#fff6c0" : "#f8cc58");
      if (br > 0 && y > 3 && y < 20) { px(10, y, "#b89c70"); px(13, y, "#b89c70"); }
    }
    ell(11.5, 11.5, 4.6, 4.6, "#f8c030");
    ell(11, 11, 3.6, 3.6, "#ffe060");
    px(9, 9, "#fff8c8"); px(10, 9, "#fff8c8"); px(9, 10, "#fff8c8");
    rect(13, 10, 2, 2, "#e09820");
    px(10, 13, "#e09820"); px(11, 13, "#f0b028"); px(13, 14, "#e09820");
    [[4, 5, 0], [19, 6, 12], [3, 16, 24], [19, 17, 36], [7, 3, 30], [16, 20, 6]].forEach(([x, y, p]) => {
      const t = (f + p) % 24;
      if (t < 14) dot(x, y, "#78c8f0");
      if (t > 3 && t < 10) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => dot(x + a, y + b, "#b0e4ff"));
    });
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return moon_pillar_halo_8bit;
},
function(){
const mon_abacus_centipede_8bit = (() => {
  // そろばん玉の計算ムカデ　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }

  function scene(f) {
    const wv = (i) => Math.round(Math.sin(f / N * TAU - i * 0.8));
    line(3, 13 + wv(0), 15, 13 + wv(6), "#c8a070");
    for (let i = 0; i < 7; i++) {
      const x = 2 + i * 2, y = 13 + wv(i);
      rect(x, y - 1, 1, 3, "#8a4010");
      rect(x + 1, y - 3, 1, 7, "#f09828");
      px(x + 1, y - 3, "#ffd870"); px(x + 1, y - 2, "#ffc048");
      px(x + 1, y + 3, "#b05c14");
      const step = (Math.floor(f / 3) + i) % 2;
      px(x + 1 - step, y + 5, "#6a3418");
      px(x + 1, y + 4, "#6a3418");
    }
    const hy = 11 + wv(7);
    ell(18, hy + 1, 2.8, 3.3, "#f8a830");
    px(17, hy - 1, "#ffd870"); px(18, hy - 2, "#ffd870");
    rect(17, hy, 1, 2, "#251728"); rect(19, hy, 1, 2, "#251728");
    px(16, hy + 2, "#ff7868"); px(20, hy + 2, "#ff7868");
    px(18, hy + 3, "#8a2c20");
    const an = Math.floor(f / 6) % 2;
    line(17, hy - 3, 15 + an, hy - 5, "#a85818");
    line(19, hy - 3, 20, hy - 5 - an, "#a85818");
    px(15 + an, hy - 6, "#ff5048");
    px(20, hy - 6 - an, "#ff5048");
    px(17, hy + 5, "#6a3418"); px(19, hy + 5, "#6a3418");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mon_abacus_centipede_8bit;
}
]);
