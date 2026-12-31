window.pixelBatch("8451-8bit",[
function(){
const fx_magnetic_field_arcs_8bit = (() => {
  // 青と赤の磁力線に火花が走る磁気波　12fps・48コマ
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
  const curve = (u, h) => 11 + h * Math.pow(Math.sin(Math.PI * u), 0.42) * (1 - 0.46 * Math.exp(-Math.pow((u - 0.5) / 0.14, 2)));
  const hs = [-8.4, -4.4, 4.4, 8.4];
  part(() => {
    hs.forEach(h => {
      let prev = null;
      for (let i = 0; i <= 14; i++) {
        const x = 4 + i, y = Math.round(curve(i / 14, h));
        const c = i < 5 ? "#ff5a86" : i < 10 ? "#b06cf0" : "#3fb4ff";
        if (prev === null) px(x, y, c); else line(x - 1, prev, x, y, c);
        prev = y;
      }
    });
  });
  part(() => { ell(4, 11, 2, 2, "#d8243c"); ell(3.6, 10.6, 1.2, 1.2, "#ff6a5c"); });
  part(() => { ell(18, 11, 2, 2, "#1f55c8"); ell(17.6, 10.6, 1.2, 1.2, "#43a2ff"); });
  rect(3, 11, 3, 1, "#ffffff"); rect(4, 10, 1, 3, "#ffffff");
  rect(17, 11, 3, 1, "#ffffff");
  hs.forEach((h, k) => {
    for (let n = 0; n < 2; n++) {
      let u = ((f / 24 + n * 0.5 + (k === 1 || k === 2 ? 0.25 : 0)) % 1);
      const x = 4 + u * 14;
      if (x > 6 && x < 16) {
        fx(x, curve(u, h), "#ffffff");
        fx(x - 1, curve(Math.max(0, u - 1 / 14), h), "#ffe27a");
      }
    }
  });
  twinkle(11, 11, (f % 24) - 8, "#ffe27a");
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
return fx_magnetic_field_arcs_8bit;
},
function(){
const brazilian_pandeiro_drum_8bit = (() => {
  // 金属円盤が輝くブラジルの太鼓パンデイロ　12fps・48コマ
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
  const shake = f % 24 < 16 ? [0, 1, 0, -1][(f >> 1) % 4] : 0;
  const cx = 11 + shake, cy = 11;
  part(() => {
    ell(cx, cy, 8.3, 8.3, "#8a3d18");
    ell(cx - 0.4, cy - 0.5, 7.8, 7.8, "#c76a22");
    ell(cx - 1, cy - 1.2, 6.8, 6.8, "#f0a03c");
    ell(cx, cy, 6, 6, "#7a3514");
  });
  ell(cx, cy, 5.2, 5.2, "#fff6df");
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    px(cx + Math.cos(a) * 3.9, cy + Math.sin(a) * 3.9, k % 2 ? "#1f9a70" : "#d8343a");
  }
  map(cx - 1, cy - 1, [".y.", "yry", ".y."], { y: "#f2b134", r: "#d8343a" });
  const jig = f % 24 < 16 ? (f >> 1) % 2 : 0;
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
    const x = Math.round(cx + Math.cos(a) * 7), y = Math.round(cy + Math.sin(a) * 7);
    part(() => {
      map(x - 1, y - 1, ["wwl", "wsl", "lls"], { w: "#ffffff", l: "#c3d0e6", s: "#7d8db4" });
      if (jig === k % 2) { px(x + 1, y, "#c3d0e6"); px(x - 1, y, "#ffffff"); }
    });
    twinkle(x, y - 1, ((f + k * 9) % 48) - 2, "#bfeaff");
  }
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
return brazilian_pandeiro_drum_8bit;
},
function(){
const climbing_wood_hangboard_8bit = (() => {
  // 指の力を鍛える木製クライミング板　12fps・48コマ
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
    rect(3, 8, 17, 11, "#e8ac62");
    rect(2, 9, 19, 9, "#e8ac62");
    rect(3, 6, 5, 2, "#e8ac62");
    rect(15, 6, 5, 2, "#e8ac62");
    rect(3, 6, 5, 1, "#ffd99a"); rect(15, 6, 5, 1, "#ffd99a");
    rect(8, 8, 7, 1, "#ffd99a");
    rect(2, 17, 19, 1, "#a8642c"); rect(3, 18, 17, 1, "#8a4a20");
  });
  const slot = (x, y, w, h) => {
    rect(x, y, w, h, "#4a2416");
    if (h > 1) rect(x, y + h - 1, w, 1, "#8a4a20");
    rect(x, y + h, w, 1, "#ffd99a");
  };
  slot(4, 9, 4, 2); slot(9, 9, 5, 2); slot(15, 9, 4, 2);
  slot(4, 13, 6, 1); slot(13, 13, 6, 1);
  slot(5, 15, 3, 1); slot(10, 15, 3, 1); slot(15, 15, 3, 1);
  px(11, 13, "#c9ccd8"); px(3, 16, "#c9ccd8"); px(19, 16, "#c9ccd8");
  rect(4, 7, 2, 1, "#ffffff"); px(17, 7, "#ffffff"); px(11, 9, "#ffffff");
  [[5, 0], [17, 16], [11, 32]].forEach(([x, off]) => {
    const t = (f + off) % 48;
    if (t >= 24) return;
    const r = t / 24;
    const y = 6 - Math.round(r * 3);
    fx(x, y, "#ffffff");
    fx(x - 1 - Math.round(r), y + 1, "#f4ecf8");
    fx(x + 1 + Math.round(r), y, "#f4ecf8");
    if (t < 14) { fx(x + 1, y - 1, "#cfc4dc"); fx(x - 1, y - 1, "#ffffff"); }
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
return climbing_wood_hangboard_8bit;
},
function(){
const bolivian_pollera_skirt_8bit = (() => {
  // 幾重にも波打つ鮮やかな桃色民族衣　12fps・48コマ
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
  const spin = f / 48 * Math.PI * 8;
  part(() => {
    for (let y = 6; y <= 18; y++) {
      const half = Math.round(3.5 + Math.pow((y - 6) / 12, 0.65) * 5.5);
      for (let x = 11 - half; x <= 11 + half; x++) {
        const s = Math.sin((x - 11) / half * 5 - spin / 2);
        px(x, y, s > 0.55 ? "#ff8cc4" : s < -0.55 ? "#c81872" : "#f43a98");
      }
    }
    for (let x = 2; x <= 20; x++) {
      const w = Math.round(Math.sin(x * 1.25 - spin));
      px(x, 18, "#ffc52e");
      px(x, 19 + Math.min(0, w), w > 0 ? "#fff0a0" : "#ffc52e");
      if (w >= 0) px(x, 19, w > 0 ? "#e8920c" : "#ffc52e");
    }
  });
  [10, 14].forEach((y, k) => {
    for (let x = 2; x <= 20; x++) {
      const dy = Math.round(Math.sin(x * 0.95 - spin + k * 2) * 0.6);
      if (cur[(y + dy) * S + x] && cur[(y + dy) * S + x] !== K) {
        px(x, y + dy, "#8e0e56");
        px(x, y + dy - 1, "#ffb0d8");
      }
    }
  });
  part(() => {
    rect(7, 3, 9, 3, "#f2b124");
    rect(7, 3, 9, 1, "#ffe372");
    for (let x = 8; x < 15; x += 2) px(x, 4, "#d8243c");
  });
  part(() => { map(13, 4, ["gGg", ".g.", ".g.", "g.g"], { g: "#14946a", G: "#5ce0a4" }); });
  twinkle(5, 5, (f % 48) - 6, "#ffe372");
  twinkle(19, 7, (f % 48) - 30, "#ffc0e0");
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
return bolivian_pollera_skirt_8bit;
},
function(){
const greek_frappe_tall_foam_8bit = (() => {
  // 背高グラスに分厚い茶泡のギリシャ珈琲　12fps・48コマ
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
  const t = f / 48 * Math.PI * 2;
  const wob = Math.round(Math.sin(t * 3));
  part(() => {
    rect(7, 7, 9, 12, "#cfeaff");
    rect(8, 19, 7, 1, "#8ab8e0");
  });
  rect(8, 13, 7, 6, "#6a3016");
  rect(8, 13, 7, 1, "#9a5222");
  rect(13, 14, 2, 5, "#4c1e10");
  const bob = Math.round(Math.sin(t * 2) * 0.6);
  const cube = (x, y) => {
    rect(x, y, 3, 3, "#c48a58");
    rect(x, y, 3, 1, "#ffe8c8"); px(x, y + 1, "#ffe8c8"); px(x + 2, y + 2, "#8a4e2c");
  };
  cube(8, 14 + bob); cube(11, 15 - bob);
  part(() => {
    rect(7, 7, 9, 6, "#e8a85a");
    ell(9, 6 + Math.max(0, wob), 1.8, 1.4, "#f6cc86");
    ell(11.6, 6 - Math.max(0, wob), 2.2, 1.6, "#fff0c8");
    ell(13.6, 6 + Math.max(0, -wob), 1.5, 1.3, "#f6cc86");
    rect(8, 7, 7, 2, "#f6cc86");
    rect(7, 12, 9, 1, "#c47c34");
  });
  part(() => { line(12, 7, 16, 2, "#22a06a"); line(13, 7, 16, 3, "#62e0a0"); px(17, 2, "#62e0a0"); });
  px(9, 10, "#fff0c8"); px(12, 9, "#c47c34"); px(11, 11, "#fff0c8"); px(14, 10, "#c47c34");
  for (let y = 9; y <= 18; y++) if (y !== 13) px(8, y, "#ffffff");
  twinkle(9, 14 + bob, (f % 24) - 4, "#bfeaff");
  twinkle(18, 11, (f % 48) - 28, "#bfeaff");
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
return greek_frappe_tall_foam_8bit;
},
function(){
const tin_windup_ferris_wheel_8bit = (() => {
  // ぜんまいで色ゴンドラが回る観覧車玩具　12fps・48コマ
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
  const rot = f / 48 * Math.PI * 2;
  const cx = 11, cy = 10;
  const pts = [];
  for (let k = 0; k < 6; k++) {
    const a = rot + k * Math.PI / 3 - Math.PI / 2;
    pts.push([Math.round(cx + Math.cos(a) * 6.6), Math.round(cy + Math.sin(a) * 6.6)]);
  }
  part(() => {
    line(cx, cy, 6, 19, "#f7b91e"); line(cx + 1, cy, 7, 19, "#ffe46a");
    line(cx, cy, 16, 19, "#d98a0c"); line(cx - 1, cy, 15, 19, "#f7b91e");
    rect(4, 19, 15, 2, "#e0303c"); rect(4, 19, 15, 1, "#ff6e62");
  });
  pts.forEach((p, k) => {
    const q = pts[(k + 1) % 6];
    part(() => line(p[0], p[1], q[0], q[1], "#c8d4ee"));
    [0.3, 0.45, 0.6].forEach(r => fx(cx + (p[0] - cx) * r, cy + (p[1] - cy) * r, "#8e9cc4"));
  });
  const cols = [["#ff4a4a", "#ffa8a0", "#b81830"], ["#2f8cff", "#9ad4ff", "#1c4cb0"], ["#2cc460", "#a4f0a8", "#127a46"]];
  pts.forEach(([x, y], k) => {
    const c = cols[k % 3];
    part(() => {
      rect(x - 1, y, 3, 2, c[0]);
      px(x, y - 1, c[1]); px(x - 1, y, c[1]); px(x + 1, y + 1, c[2]);
    });
  });
  part(() => { rect(cx - 1, cy - 1, 3, 3, "#ffc21e"); px(cx - 1, cy - 1, "#fff6b0"); });
  px(cx, cy, "#d8243c");
  twinkle(3, 4, (f % 48) - 4, "#ffe46a");
  twinkle(19, 15, (f % 48) - 28, "#ffe46a");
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
return tin_windup_ferris_wheel_8bit;
},
function(){
const felt_mushroom_garland_8bit = (() => {
  // 赤白水玉のフェルト茸が連なる飾り　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const t = f / 48 * Math.PI * 2;
  const rope = x => Math.round(3.6 + Math.sin((x - 2) / 18 * Math.PI) * 2.2 + Math.sin(x * 0.55 - t * 2) * 0.6);
  part(() => {
    for (let x = 2; x <= 20; x++) {
      px(x, rope(x), x % 2 ? "#c89456" : "#e8bc7a");
    }
  });
  const shroom = (x, len, ph) => {
    const sway = Math.round(Math.sin(t * 2 + ph));
    const top = rope(x) + len;
    line(x, rope(x), x + sway, top, "#a87440");
    const sx = x + sway;
    part(() => {
      map(sx - 3, top, [
        "..rRr..",
        ".rwRRr.",
        "rRRRwRr",
        "rwRRRrd",
        "ddddddd"
      ], { r: "#ff6a58", R: "#e8283c", w: "#ffffff", d: "#a8142c" });
      map(sx - 2, top + 5, [
        "ccccs",
        "cecec",
        ".ccs."
      ], { c: "#fff0d0", s: "#d8ac82", e: "#4a2030" });
    });
  };
  shroom(6, 2, 0);
  shroom(16, 2, 2.4);
  shroom(11, 5, 4.2);
  const leaf = (x, y, flip) => {
    part(() => {
      map(x, y, flip ? ["gg.", "gGg", ".gG"] : [".gg", "gGg", "Gg."], { g: "#3cae4c", G: "#9ae068" });
    });
  };
  leaf(7, rope(8), false);
  leaf(13, rope(14), true);
  twinkle(11, 3, (f % 48) - 10, "#ffe46a");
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
return felt_mushroom_garland_8bit;
},
function(){
const raw_sea_salt_pyramid_8bit = (() => {
  // 中空のピラミッド形に育った海塩結晶　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let cur = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = c;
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
  const bob = Math.round(Math.sin(f / 48 * Math.PI * 4) * 0.55);
  const pyr = (cx, top, steps) => {
    part(() => {
      for (let k = 0; k < steps; k++) {
        const hw = steps > 3 ? [1, 3, 5, 7][k] : [1, 2, 4][k], y = top + k * 2;
        for (let x = cx - hw; x <= cx + hw; x++) {
          px(x, y, x === cx - hw ? "#d8efff" : x > cx + 1 ? "#cce6fc" : "#ffffff");
          px(x, y + 1, x <= cx ? "#86b8ec" : "#5a80b8");
        }
      }
      px(cx, top, "#3c5890"); px(cx - 1, top, "#ffffff"); px(cx + 1, top, "#ffffff");
    });
  };
  pyr(11, 3 + bob, 4);
  pyr(6, 13, 3);
  pyr(16, 14 - bob, 3);
  twinkle(4, 6, (f % 48) - 2, "#7ac8ff");
  twinkle(19, 7, (f % 48) - 18, "#7ac8ff");
  twinkle(11, 16, (f % 48) - 34, "#bfeaff");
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
return raw_sea_salt_pyramid_8bit;
},
function(){
const bungee_trampoline_rig_8bit = (() => {
  // ゴム紐で高く跳ぶバンジー跳躍台　12fps・48コマ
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
  const h = Math.abs(Math.sin(f / 48 * Math.PI * 2));
  const y = Math.round(12 - h * 7);
  const low = h < 0.3 ? 1 : 0;
  part(() => {
    ell(11, 18, 7, 2, "#2458d8");
    ell(11, 17.6, 5.4, 1.2 , "#242e62");
    rect(8, 17 + low, 7, 1, "#4a5698");
  });
  px(5, 18, "#ffd83c"); px(11, 20, "#ffd83c"); px(17, 18, "#ffd83c"); px(7, 19, "#7ab4ff"); px(15, 19, "#7ab4ff");
  part(() => { rect(2, 4, 2, 15, "#c8d4ee"); rect(3, 4, 1, 15, "#7d8db4"); });
  part(() => { rect(19, 4, 2, 15, "#c8d4ee"); rect(20, 4, 1, 15, "#7d8db4"); });
  part(() => { rect(2, 2, 2, 2, "#ff5050"); rect(19, 2, 2, 2, "#ff5050"); });
  line(4, 4, 9, y + 3, "#ffd83c");
  line(18, 4, 13, y + 3, "#ffd83c");
  part(() => {
    map(8, y - 2, [
      "..rrr..",
      ".rRrrr.",
      ".sssss.",
      ".seses.",
      "yspspsy",
      ".vVvvv.",
      "..vvv..",
      "..b.b.."
    ], { r: "#e8303c", R: "#ff9a8a", s: "#ffd2a8", e: "#3a1c30", p: "#ff8a8a", y: "#ffd83c", v: "#8a4ad8", V: "#c08cff", b: "#2f8cff" });
  });
  if (low) { fx(7, 16, "#ffffff"); fx(15, 16, "#ffffff"); }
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
return bungee_trampoline_rig_8bit;
},
function(){
const electric_smart_bird_feeder_8bit = (() => {
  // 小鳥を自動で撮るカメラ付き給餌機　12fps・48コマ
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
  const peck = (f % 24 >= 12 && f % 24 < 16) || (f % 24 >= 18 && f % 24 < 22) ? 1 : 0;
  part(() => { rect(6, 19, 3, 2, "#a8642c"); px(6, 19, "#d89450"); });
  part(() => {
    rect(3, 8, 9, 9, "#f4f6ff");
    rect(10, 8, 2, 9, "#c0cae6");
  });
  part(() => {
    [1, 2, 3, 4, 5].forEach((w, i) => rect(7 - w, 3 + i, w * 2 + 1, 1, i < 2 ? "#7ac8ff" : "#2f7ce0"));
    rect(2, 8, 11, 1, "#1c4ca8");
  });
  part(() => { ell(7, 11, 2, 1.8, "#2a3468"); });
  rect(6, 11, 3, 1, "#2f8cff"); rect(7, 10, 1, 3, "#2f8cff");
  px(6, 10, "#ffffff");
  px(10, 10, f % 16 < 8 ? "#4cff74" : "#1c8a50");
  rect(4, 14, 7, 2, "#4a2c30");
  [[4, 15], [6, 14], [8, 15], [9, 14], [7, 15], [10, 15]].forEach(([x, y], i) => px(x, y, i % 2 ? "#ffd04a" : "#e89a2c"));
  part(() => { rect(2, 17, 19, 2, "#d89450"); rect(2, 18, 19, 1, "#a8642c"); });
  part(() => {
    map(13, 10 + peck, [
      ".bbb....",
      "bbbbb...",
      "bwebbb.t",
      "bbooorTt",
      ".ioorrr.",
      ".iiioo..",
    ], { b: "#a8561c", w: "#ffffff", e: "#251728", o: "#f08a2c", r: "#8a4418", T: "#a8561c", t: "#8a4418", i: "#fff0d0" });
    px(13, 13 + peck, "#ffd04a"); px(12, 13 + peck, "#ffd04a");
  });
  if (!peck) { line(15, 16, 15, 16, "#8a4418"); line(17, 16, 17, 16, "#8a4418"); }
  twinkle(9, 9, (f % 48) - 26, "#bfeaff");
  twinkle(6, 14, (f % 48) - 2, "#ffe46a");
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
return electric_smart_bird_feeder_8bit;
}
]);
