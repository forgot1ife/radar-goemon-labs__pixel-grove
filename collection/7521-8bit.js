window.pixelBatch("7521-8bit",[
function(){
const sailor_souwester_hat_8bit = (() => {
  // 後つばが長い漁師の黄色い防水雨帽子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [ax, ay] = p[i], [bx, by] = p[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const Y = "#ffcc18", H = "#fff478", D = "#d88c08";
    // 顎紐
    line(6, 15, 8, 19, "#a8602c"); line(13, 16, 9, 19, "#a8602c"); rect(8, 19, 2, 2, "#e89848");
    layer(() => {
      oval(10, 10, 6.6, 6.6, Y);
      rect(3, 10, 14, 4, Y);
    });
    oval(8, 7.5, 2.2, 2.2, H); px(7, 7, "#ffffff");
    line(10, 4, 14, 9, D); line(10, 4, 10, 11, D);
    rect(9, 3, 3, 1, H);
    layer(() => {
      poly([[2.5, 14], [5, 11.5], [14, 11.5], [21, 16], [21, 19.5], [16, 18], [11, 15.5], [2.5, 15.5]], Y);
    });
    line(4, 13, 13, 13, H); line(14, 13, 19, 16, H);
    line(3, 15, 11, 15, D); line(13, 16, 20, 19, D);
    px(15, 16, D); px(17, 17, D);
    // 雨粒がつばで弾けて落ちる
    const p = f % 24;
    if (p < 8) {
      const y = 3 + p;
      dot(17, y, "#c8f0ff"); dot(17, y + 1, "#38a0f0"); dot(17, y - 1, "#80c8ff");
    } else if (p < 17) {
      const t = p - 8;
      const x = 17 + Math.min(3, Math.floor(t / 2)), y = 12 - Math.round(2.4 * Math.sin(Math.min(1, t / 8) * Math.PI));
      dot(x, y, "#e8fcff"); dot(x, y + 1, "#38a0f0");
      if (t < 3) { dot(15, 11, "#80c8ff"); dot(19, 12, "#80c8ff"); }
    } else {
      const y = 12 + (p - 17);
      dot(21, Math.min(14, y), "#38a0f0");
      if (p < 21) spark(5, 5, 1, "#a8e0ff");
    }
    const q = (f + 12) % 24;
    dot(3, 3 + Math.floor(q / 3), "#58b0f0");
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
return sailor_souwester_hat_8bit;
},
function(){
const kelp_kombu_tea_cup_8bit = (() => {
  // 角切りの昆布が浮かぶ香り豊かな昆布茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [ax, ay] = p[i], [bx, by] = p[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 木の茶托
    oval(11.5, 18.3, 9.2, 2.4, "#8c4c24");
    rect(5, 17, 14, 1, "#c88044");
    layer(() => {
      poly([[3.5, 9], [19.5, 9], [17.5, 17], [15, 19], [8, 19], [5.5, 17]], "#f4f6ff");
      oval(11.5, 9.5, 8, 3, "#ffffff");
    });
    poly([[15.5, 12.5], [18.8, 11], [17, 17], [14.5, 18.6]], "#c4cce8");
    rect(6, 14, 12, 1, "#3870d0"); for (let x = 7; x <= 16; x += 3) { px(x, 16, "#3870d0"); }
    oval(11.5, 9.5, 6.6, 2.2, "#c8d040");
    rect(7, 8, 9, 1, "#98a830"); px(6, 10, "#e8f080"); px(7, 10, "#e8f080");
    const T = f / 48 * Math.PI * 2;
    for (let i = 0; i < 2; i++) {
      const a = T + i * Math.PI;
      const x = Math.round(11 + Math.cos(a) * 3.4), y = Math.round(9 + Math.sin(a) * 0.9);
      const flat = Math.floor(f / 6 + i) % 2;
      rect(x, y, flat ? 3 : 2, 2, "#1c603c");
      px(x, y, "#48a058");
    }
    for (let s = 0; s < 3; s++) {
      for (let k = 0; k < 5; k++) {
        if ((k + 48 - Math.floor(f / 3) + s * 2) % 8 >= 5) continue;
        const x = 8 + s * 4 + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + s * 2) * 0.8);
        dot(x, 5 - k + (s === 1 ? 0 : 1), "#968db3");
      }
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
return kelp_kombu_tea_cup_8bit;
},
function(){
const brass_door_knocker_lion_8bit = (() => {
  // 口に輪を咥えた重厚な真鍮の獅子ドア叩き　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // たてがみ
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - 11.5, dy = y - 10;
        const a = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
        if (r > (Math.cos(a * 11) > 0 ? 8.6 : 7.4)) continue;
        px(x, y, Math.sin(a * 11) > 0.3 ? "#8c5008" : dx + dy < -3 ? "#e8a820" : "#c07c10");
      }
    }
    layer(() => {
      rect(6, 4, 3, 3, "#ffd040"); rect(15, 4, 3, 3, "#ffd040");
      px(7, 5, "#8c5008"); px(16, 5, "#8c5008");
      oval(11.5, 9.5, 5.3, 5.2, "#ffd448");
    });
    rect(9, 5, 6, 1, "#fff08c");
    rect(8, 7, 3, 1, "#8c5008"); rect(13, 7, 3, 1, "#8c5008");
    rect(9, 8, 2, 2, K); rect(13, 8, 2, 2, K); px(9, 8, "#fff8d0"); px(13, 8, "#fff8d0");
    rect(11, 8, 2, 3, "#fff4a0");
    rect(9, 11, 6, 3, "#fff4a0");
    rect(10, 11, 4, 1, "#6c3404"); rect(11, 12, 2, 1, "#6c3404");
    rect(9, 14, 6, 1, "#6c3404");
    // 輪
    const p = f % 48;
    const lift = p >= 8 && p < 11 ? 1 : p >= 11 && p < 22 ? 2 : p >= 22 && p < 24 ? 1 : 0;
    const cy = 17 - lift;
    layer(() => {
      for (let y = 14 - lift; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const r = Math.hypot(x - 11.5, (y - cy) * 1.25);
          if (r > 4.5 || r < 2.2) continue;
          px(x, y, x + y - cy < 10 ? "#fff080" : y > cy + 1 ? "#c88410" : "#ffc828");
        }
      }
    });
    rect(10, 14 - lift, 4, 1, "#fff080");
    if (p >= 24 && p < 30) {
      const d = Math.floor((p - 24) / 2);
      for (const s of [-1, 1]) {
        dot(11.5 + s * (6.5 + d), 19, "#f0a818");
        dot(11.5 + s * (5.5 + d), 21, "#f0a818");
      }
    }
    const q = (f + 16) % 48;
    if (q < 10) spark(6, 4, q >= 3 && q < 7 ? 2 : 1, "#fff080");
    const h = f - 30;
    if (h >= 0 && h < 14) { dot(6 + h * 0.8, 16 - h, "#ffffff"); dot(5 + h * 0.8, 17 - h, "#fff4a0"); }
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
return brass_door_knocker_lion_8bit;
},
function(){
const chrysocolla_teal_ore_8bit = (() => {
  // 青緑の海色模様が広がる珪孔雀石の塊　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [ax, ay] = p[i], [bx, by] = p[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const drift = f / 48 * Math.PI * 2;
    const shape = [[8, 3], [15, 3.5], [20, 8], [20.5, 15], [17, 20], [7, 20], [3, 16], [2.8, 9]];
    poly(shape, "#14b0b0");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
          const [ax, ay] = shape[i], [bx, by] = shape[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (!inside) continue;
        const w = y + 2.4 * Math.sin(x * 0.55 + drift) - x * 0.25;
        const band = ((Math.floor(w / 2) % 5) + 5) % 5;
        let c = ["#1cc4c8", "#108878", "#2894d8", "#64e0c8", "#14a494"][band];
        if (x + y < 14) c = ["#64e8e0", "#30b498", "#58bcf0", "#b4fce4", "#44d0bc"][band];
        if (x + y > 31) c = ["#108490", "#085c54", "#1860a0", "#30a890", "#0c7068"][band];
        px(x, y, c);
      }
    }
    // 結晶面の稜線と母岩
    line(8, 4, 12, 9, "#c8fff0"); line(12, 9, 19, 9, "#64e0d0"); line(12, 9, 10, 15, "#64e0d0");
    poly([[3, 16], [7, 14], [10, 17], [14, 15.5], [20.5, 15.5], [17, 21], [7, 21]], "#6c442c");
    line(7, 15, 10, 17, "#a87448"); line(14, 16, 19, 16, "#a87448");
    px(8, 18, "#30c0b0"); px(15, 18, "#2894d8"); px(12, 19, "#a87448");
    const s = (f % 48) - 4;
    for (let y = 4; y <= 14; y++) {
      const x = s - y + 8;
      if (x >= 5 && x <= 18 && y + x > 11) { dot(x, y, "#e8fffc"); }
    }
    const q = f % 24;
    if (q >= 10 && q < 19) spark(7, 7, q >= 13 && q < 16 ? 2 : 1, "#b8fff0");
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
return chrysocolla_teal_ore_8bit;
},
function(){
const gusli_winged_psaltery_8bit = (() => {
  // 翼のような木枠に弦が張られたロシアのグースリ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [ax, ay] = p[i], [bx, by] = p[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, "#ffffff");
    for (let i = 1; i <= size; i++) {
      dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 翼のように伸びた胴（右下の縁が羽根形）
    poly([[20.5, 2], [21.5, 3], [21, 9.5], [18.5, 10], [19.5, 13.5], [16, 13.8], [16.5, 17.5], [13, 17.2], [11.5, 21], [6, 20], [2.5, 16], [3, 13], [9, 8], [15, 4]], "#c46428");
    line(20, 3, 15, 5, "#ffb060"); line(15, 5, 9, 9, "#ffb060"); line(9, 9, 3, 14, "#ffb060");
    line(20, 9, 17, 9, "#843418"); line(18, 13, 15, 13, "#843418"); line(15, 17, 12, 17, "#843418"); line(5, 18, 10, 20, "#843418");
    // 扇状の金弦
    poly([[3.5, 16.5], [9, 9.5], [19.5, 3.5], [18, 12], [11, 19.5], [7, 19.5]], "#5c2018");
    const ends = [[10, 9], [18, 4], [17, 11], [11, 18]];
    const lit = Math.floor(f / 8);
    ends.forEach(([x, y], i) => {
      line(5, 17, x, y, i === lit ? "#ffffff" : i === lit - 1 ? "#fff080" : "#e8a818");
      px(x, y, "#fff4c0");
    });
    rect(4, 16, 3, 3, "#ffc830"); px(5, 17, "#843418"); px(4, 16, "#fff4a0");
    const t = (f % 8) / 7;
    if (lit < 4) {
      const [x, y] = ends[lit];
      spark(5 + (x - 5) * (0.35 + t * 0.6), 17 + (y - 17) * (0.35 + t * 0.6), 1, "#ffe050");
    } else {
      spark(5 + (f - 32) * 0.7, 6 - Math.floor((f - 32) / 5), f % 4 < 2 ? 1 : 0, "#ffc828");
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
return gusli_winged_psaltery_8bit;
},
function(){
const mon_umbrella_jelly_wisp_8bit = (() => {
  // 雨傘の雫精霊　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  const dy = Math.round(Math.sin(t));
  const w = 8 + Math.round(Math.cos(t * 2));
  // 傘
  rect(11, 2 + dy, 1, 2, "#4a7ec8");
  const half = [3, 5, 7, 8, 9, 9];
  half.forEach((h, j) => {
    const hw = Math.min(h, w);
    for (let x = -hw; x <= hw; x++) {
      let c = "#a8dcff";
      if (x === -4 || x === 4 || x === 0) c = "#72b4ee";
      if (x < -1 && j < 3 && x > -hw) c = "#e6f7ff";
      px(11 + x, 4 + j + dy, c);
    }
  });
  for (let x = -w; x <= w; x++) {
    px(11 + x, 10 + dy, (x + 20) % 3 === 0 ? "#72b4ee" : "#ffffff");
    if ((x + 20) % 3 === 1) px(11 + x, 11 + dy, "#ffffff");
  }
  // 雫のからだ
  art(6, 12 + dy, [
    "....bb....",
    "...bwbb...",
    "..bwbbbb..",
    ".bbebbebb.",
    ".bPebbePb.",
    "..dbmmbd..",
  ], { b: "#6fd0ff", w: "#ffffff", e: "#14204a", m: "#2f6fc0", P: "#ff9fbe", d: "#3d9be0" });
  // 光る触手
  [[8, 0], [11, 2], [14, 4]].forEach(([x, p]) => {
    const s = Math.round(Math.sin(t * 2 + p));
    px(x, 18 + dy, "#3d9be0");
    px(x + s, 19 + dy, "#ffe04a");
  });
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
return mon_umbrella_jelly_wisp_8bit;
},
function(){
const tea_cozy_knitted_dome_8bit = (() => {
  // 花柄ティーコジー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  const wob = Math.round(Math.sin(t * 2));
  // 注ぎ口とポット下部
  art(2, 12, [
    "ww...",
    "wwv..",
    ".wwv.",
    "..wwv",
    "...vv"
  ], { w: "#fbf8ff", v: "#b9b0d0" });
  rect(6, 18, 13, 2, "#fbf8ff");
  rect(7, 20, 11, 1, "#b9b0d0");
  [3, 5, 6, 7, 7, 7, 7, 7, 7].forEach((h, j) => {
    for (let x = -h; x <= h; x++) {
      let c = (x + j) % 2 === 0 ? "#d92c40" : "#c2203a";
      if (x > h - 3) c = "#98152e";
      if (x === -h + 1 && j < 6) c = "#ff6a70";
      px(12 + x, 7 + j, c);
    }
  });
  for (let x = 5; x <= 19; x++) px(x, 16, x % 2 ? "#ff6a70" : "#98152e");
  for (let x = 5; x <= 19; x++) px(x, 17, x % 2 ? "#d92c40" : "#98152e");
  [[9, 10], [15, 10], [12, 13]].forEach(([x, y]) => {
    px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff");
    px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff");
    px(x, y, "#ffc62e");
  });
  art(10 + wob, 2, [
    ".ww..",
    "wwwwv",
    "wwwvv",
    ".wvv.",
    "....."
  ], { w: "#ffffff", v: "#c9c0dc" });
  // 湯気
  for (let k = 0; k < 6; k++) {
    if ((k + Math.floor(f / 3)) % 8 >= 5) continue;
    dot(3 + Math.round(Math.sin(k * 1.1 - t * 3)), 9 - k, "#9a93b8");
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
return tea_cozy_knitted_dome_8bit;
},
function(){
const fx_cherry_blade_flurry_8bit = (() => {
  // 桜斬りの剣閃　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const u = (f + 14) % 48;
  const head = u < 14 ? u / 14 : 1;
  const tail = u > 32 ? Math.min(1, (u - 32) / 14) : 0;
  const arc = (r, a0, a1, width, core, edge) => {
    for (let i = 0; i <= 60; i++) {
      const s = i / 60;
      if (s > head || s < tail) continue;
      const a = (a0 + (a1 - a0) * s) * Math.PI / 180;
      const th = Math.sin(s * Math.PI) * width;
      for (let k = 0; k <= th + 0.2; k += 0.5) {
        px(3 + Math.cos(a) * (r + k), 20 - Math.sin(a) * (r + k), k < th * 0.5 ? core : edge);
      }
    }
  };
  arc(14.5, 96, 6, 2.6, "#ffffff", "#ff5c98");
  arc(10.5, 90, 8, 1.6, "#ffd3e4", "#e8336f");
  arc(6.5, 84, 12, 0.9, "#ff8fba", "#c21f5c");
  // 閃光
  if (u >= 3 && u < 32) {
    const s = u < 14 ? head : (u - 14) / 18;
    const a = (96 - 90 * s) * Math.PI / 180;
    const x = Math.round(3 + Math.cos(a) * 15.5), y = Math.round(20 - Math.sin(a) * 15.5);
    dot(x, y, "#ffffff");
    dot(x - 1, y, "#ffe27a"); dot(x + 1, y, "#ffe27a");
    dot(x, y - 1, "#ffe27a"); dot(x, y + 1, "#ffe27a");
  }
  // 花びら
  [[4, 4, 0], [15, 3, 9], [19, 8, 21], [10, 10, 30], [3, 13, 15], [14, 17, 38], [7, 18, 5]].forEach(([x, y, p]) => {
    const q = (f + p) % 48;
    const ox = x + Math.round(Math.sin(q * Math.PI / 12));
    const oy = y + Math.round(Math.sin(q * Math.PI / 24) * 2);
    const flip = Math.floor(q / 6) % 2;
    px(ox, oy, "#ffb3cf");
    px(ox + 1, oy + (flip ? 0 : 1), "#ff6fa5");
  });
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
return fx_cherry_blade_flurry_8bit;
},
function(){
const octopus_beak_mouth_8bit = (() => {
  // タコのくちばし　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const t = f * Math.PI / 24;
  ell(11, 11, 7, 7, "#d9605f");
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const r = 6.2 + (Math.sin(t * 2 - a) > 0.35 ? 1 : 0);
    const x = Math.round(11 + Math.cos(a) * r), y = Math.round(11 + Math.sin(a) * r);
    art(x - 2, y - 2, [
      ".aaa.",
      "abbba",
      "abcba",
      "abbba",
      ".aaa."
    ], { a: "#b23a4c", b: "#ffd0c2", c: "#d9605f" });
  }
  ell(11, 11, 4, 4, "#7a2437");
  const open = Math.round((1 - Math.cos(t * 3)) * 0.9);
  art(8, 8 - open, [
    ".nnnnn.",
    "nhhnnnn",
    ".nnnnn.",
    "...n..."
  ], { n: "#3a1c18", h: "#a8704a" });
  art(9, 12 + open, [
    "..n..",
    "nnnnn",
    ".nnn."
  ], { n: "#22100f" });
  if (open > 0) {
    px(9, 11, "#e0586a"); px(13, 11, "#e0586a");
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
return octopus_beak_mouth_8bit;
},
function(){
const orthopedic_sling_boot_8bit = (() => {
  // 医療用歩行ブーツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 塗りの外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const s = Math.sin(f * Math.PI / 24);
  const lean = y => Math.round(s * Math.max(0, 15 - y) / 9);
  // 筒と甲
  for (let y = 3; y <= 16; y++) {
    const x1 = y < 12 ? 13 : y === 12 ? 15 : y === 13 ? 17 : y === 14 ? 19 : 20;
    for (let x = 5; x <= x1; x++) {
      let c = "#2b4390";
      if (x === 6) c = "#5c7fd4";
      if (x === 12 || y === 16) c = "#1c2a63";
      px(x + lean(y), y, c);
    }
  }
  rect(5 + lean(3), 2, 9, 2, "#c8c6dc");
  rect(6 + lean(3), 2, 3, 1, "#ffffff");
  // 三本のマジック帯
  [5, 9, 13].forEach(y => {
    for (let x = 4; x <= 14; x++) {
      px(x + lean(y), y, "#8a8da6");
      px(x + lean(y), y + 1, "#4a4c66");
    }
    rect(10 + lean(y), y, 3, 2, "#3fd8cc");
  });
  // 厚底（前後に揺れる）
  for (let x = 4; x <= 20; x++) {
    let lift = 0;
    if (s > 0.45 && x >= 17) lift = 1;
    if (s < -0.45 && x <= 7) lift = 1;
    const round = (x === 4 || x === 20) ? 1 : 0;
    px(x, 17 - lift, "#dddbea");
    px(x, 18 - lift, "#a3a0bb");
    if (!round) px(x, 19 - lift, "#4c4863");
    if (x > 6 && x < 18) px(x, 20 - lift, "#2e2a42");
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
return orthopedic_sling_boot_8bit;
}
]);
