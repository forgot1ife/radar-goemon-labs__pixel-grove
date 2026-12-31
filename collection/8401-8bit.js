window.pixelBatch("8401-8bit",[
function(){
const electric_fruit_peeler_spin_8bit = (() => {
  // 電動皮むき機　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    R(3, 18, 18, 3, '#eef2f8'); R(3, 20, 18, 1, '#aab4cc');
    px(5, 19, '#38c060'); px(6, 19, '#38c060'); R(14, 19, 4, 1, '#8892b0');
    R(18, 4, 3, 14, '#eef2f8'); R(20, 4, 1, 14, '#aab4cc');
    R(18, 3, 3, 2, '#e0343c'); px(18, 3, '#ff8a8a');
    R(9, 15, 2, 3, '#aab4cc'); R(8, 17, 4, 1, '#8892b0');
    E(9.5, 9.5, 6, 5.6, '#d8262f');
    for (let y = 4; y <= 9; y++) for (let x = 3; x <= 16; x++) if (g[y * N + x] === '#d8262f') px(x, y, '#ffe9a8');
    for (let x = 4; x <= 15; x++) if (g[10 * N + x] === '#d8262f' && (x + Math.floor(f / 2)) % 4 < 2) px(x, 10, '#ffe9a8');
    const sp = Math.floor(f / 2) % 6;
    for (let i = 0; i < 2; i++) {
      const x = 4 + (sp + i * 6) % 12;
      R(x, 11, 1, 3, '#ff6a5c');
      px(x, 6, '#f0c060'); px(x, 7, '#f0c060');
    }
    R(5, 7, 2, 2, '#fffbe8');
    R(9, 3, 1, 2, '#6a3a18'); px(10, 3, '#48b838'); px(11, 2, '#48b838');
    const a = Math.round(wave(f, 48) * 1);
    R(15, 9 + a, 3, 1, '#aab4cc'); R(14, 8 + a, 1, 3, '#70789c'); px(14, 8 + a, '#ffffff');
    for (let y = 11; y <= 17; y++) {
      const x = 14 + Math.round(Math.sin(y * 1.25 - f * Math.PI / 8) * 1.6);
      px(x, y, '#e0343c'); px(x + 1, y, y % 2 ? '#ff8a7a' : '#a81a28');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return electric_fruit_peeler_spin_8bit;
},
function(){
const watercolor_masking_pen_8bit = (() => {
  // マスキング液ペン　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const go = f < 30 ? f / 30 : 1 - (f - 30) / 18;
    const dx = Math.round(go * 2);
    const x = 4 + dx, y = 16;
    px(x, y, '#70789c'); px(x + 1, y - 1, '#aab4cc');
    for (let i = 2; i <= 10; i++) {
      const cx = x + i, cy = y - i;
      const band = i >= 5 && i <= 7;
      px(cx, cy, band ? '#35b8ee' : '#ffffff');
      px(cx + 1, cy, band ? '#1878c0' : '#c8d2e8');
      if (i > 2) px(cx - 1, cy, band ? '#8ee4ff' : '#ffffff');
      if (i > 3) px(cx, cy - 1, band ? '#8ee4ff' : '#ffffff');
    }
    for (let i = 11; i <= 13; i++) {
      const cx = x + i, cy = y - i;
      px(cx, cy, '#35b8ee'); px(cx + 1, cy, '#1878c0'); px(cx - 1, cy, '#8ee4ff'); px(cx, cy - 1, '#8ee4ff'); px(cx + 1, cy + 1, '#1878c0');
    }
    px(x + 8, y - 10, '#70789c'); px(x + 9, y - 11, '#70789c');
    const from = f < 30 ? 3 : 3 + Math.floor((f - 30) / 18 * 7);
    const to = f < 30 ? 4 + Math.floor(go * 6) : 10;
    for (let i = from; i <= to; i++) {
      px(i, 20, '#7ad8ff'); px(i, 19, (i + Math.floor(f / 3)) % 5 === 0 ? '#ffffff' : '#b8ecff');
    }
    if (f % 12 >= 3) {
      const d = Math.floor((f % 12 - 3) / 3);
      dot(x, y + 1 + Math.min(d, 1), '#35b8ee');
      if (d > 1) { dot(x - 1, y + 2, '#b8ecff'); dot(x + 1, y + 2, '#b8ecff'); }
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return watercolor_masking_pen_8bit;
},
function(){
const revolving_lazy_susan_table_8bit = (() => {
  // 回転盤の丸円卓　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }

  function scene(f) {
    L(6, 13, 4, 20, '#a83a2c'); L(7, 13, 5, 20, '#7a2420');
    L(16, 13, 18, 20, '#a83a2c'); L(17, 13, 19, 20, '#5c1a1c');
    R(10, 13, 4, 6, '#7a2420'); R(10, 13, 1, 6, '#b84a34'); R(9, 19, 6, 2, '#a83a2c');
    E(11.5, 10, 9.4, 4.4, '#5c1a1c');
    E(11.5, 8, 9.4, 4.6, '#c24c34');
    E(11.5, 8, 8.4, 3.8, '#a8382c');
    R(4, 7, 1, 2, '#f09068'); R(5, 6, 2, 1, '#f09068');
    E(11.5, 7.8, 6.2, 3, '#3a7890');
    E(11.5, 7.6, 5.6, 2.6, '#a8e4ec');
    const t = f / 48 * Math.PI * 2;
    const items = [['#f4a020', '#ffd860'], ['#38a048', '#90e070'], ['#ffffff', '#4870d8']];
    items.map((c, i) => {
      const a = t + i * Math.PI * 2 / 3;
      return { x: Math.round(11 + Math.cos(a) * 4), y: Math.round(6.4 + Math.sin(a) * 2), c };
    }).sort((p, q) => p.y - q.y).forEach(o => {
      R(o.x, o.y, 2, 2, o.c[0]); px(o.x, o.y, o.c[1]); R(o.x, o.y + 2, 2, 1, '#2c6078');
    });
    const gx = 7 + Math.floor(f / 3) % 10;
    px(gx, 9, '#ffffff'); px(gx + 1, 8, '#ffffff');
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return revolving_lazy_susan_table_8bit;
},
function(){
const fiber_optic_splicer_8bit = (() => {
  // 光融着機　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    R(4, 3, 16, 9, '#f8c020'); R(4, 3, 16, 1, '#ffe880'); R(19, 3, 1, 9, '#b87810');
    R(6, 4, 12, 7, '#251728'); R(7, 5, 10, 5, '#10485c');
    const near = Math.min(1, (f % 24) / 12);
    const gap = Math.round((1 - near) * 2);
    R(7, 7, 5 - gap, 1, '#8ee8ff'); R(12 + gap, 7, 5 - gap, 1, '#8ee8ff');
    px(8, 5, '#48d878'); px(9, 5, '#48d878');
    R(6, 12, 12, 1, '#70789c');
    R(3, 13, 18, 8, '#f8c020'); R(3, 20, 18, 1, '#b87810'); R(20, 13, 1, 8, '#b87810');
    R(4, 13, 16, 4, '#3a3450');
    R(3, 15, 8 - gap, 1, '#ff7828'); R(13 + gap, 15, 8 - gap, 1, '#38a0ff');
    R(6, 14, 2, 3, '#c8d2e8'); R(16, 14, 2, 3, '#c8d2e8'); px(6, 15, '#ff7828'); px(17, 15, '#38a0ff');
    px(5, 18, '#251728'); px(6, 18, '#251728'); px(9, 18, '#251728'); px(10, 18, '#251728');
    R(14, 18, 2, 2, '#e0343c'); R(17, 18, 2, 2, '#38b060');
    if (f % 24 >= 12 && f % 24 < 20) {
      const k = f % 4 < 2;
      dot(11, 15, '#ffffff'); dot(12, 15, '#ffffff');
      dot(11, 14, k ? '#8ee8ff' : '#4880ff'); dot(12, 16, k ? '#8ee8ff' : '#4880ff');
      dot(k ? 10 : 13, 13, '#c8f4ff'); dot(k ? 13 : 10, 16, '#c8f4ff');
      dot(11, 7, '#ffffff'); dot(12, 7, '#ffffff'); dot(11, 6, '#c8f4ff'); dot(12, 8, '#c8f4ff');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return fiber_optic_splicer_8bit;
},
function(){
const tactile_bronze_city_map_8bit = (() => {
  // 青銅の立体地図　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function scene(f) {
    R(10, 17, 4, 3, '#8892b0'); R(7, 20, 10, 1, '#c8d2e8'); R(10, 17, 1, 3, '#c8d2e8');
    for (let y = 4; y <= 14; y++) {
      const ins = y < 8 ? 2 : y < 12 ? 1 : 0;
      R(3 + ins, y, 18 - ins * 2, 1, '#a86a18');
    }
    R(3, 15, 18, 2, '#c8d2e8'); R(3, 16, 18, 1, '#8892b0');
    const river = [[15, 4], [15, 5], [14, 6], [13, 7], [13, 8], [14, 9], [14, 10], [13, 11], [12, 12], [12, 13], [13, 14]];
    river.forEach(([x, y], i) => R(x, y, 2, 1, (i - Math.floor(f / 3) + 48) % 4 === 0 ? '#a0f0e8' : '#2c9c98'));
    const b = [[6, 5, 2], [10, 4, 3], [17, 6, 2], [5, 9, 2], [9, 9, 2], [17, 11, 2], [7, 12, 2]];
    b.forEach(([x, y, h]) => {
      R(x, y, 3, 1, '#ffd860'); px(x + 1, y - 1, '#ffd860');
      R(x, y + 1, 2, h - 1, '#d89828'); R(x + 2, y + 1, 1, h - 1, '#6a3c10');
      R(x, y + h, 3, 1, '#6a3c10');
    });
    R(10, 2, 1, 2, '#ffd860');
    const s = f * 0.75 - 4;
    for (let y = 2; y <= 14; y++) for (let x = 3; x <= 20; x++) {
      const d = x + y - 4 - s;
      if (d >= 0 && d < 2 && (g[y * N + x] === '#ffd860' || g[y * N + x] === '#a86a18')) px(x, y, g[y * N + x] === '#ffd860' ? '#ffffff' : '#d89828');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return tactile_bronze_city_map_8bit;
},
function(){
const photoelectric_zinc_spark_8bit = (() => {
  // 光電効果実験　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    R(5, 18, 15, 3, '#b87038'); R(5, 20, 15, 1, '#7a4420'); R(6, 18, 12, 1, '#e8a060');
    for (let j = 0; j < 5; j++) R(7 - j, 13 + j, 13, 1, j < 1 ? '#f0f6ff' : j < 3 ? '#aab4cc' : '#8892b0');
    R(3, 18, 13, 1, '#565c7c');
    for (let i = 0; i < 4; i++) { R(3 + i, 3 + i, 3, 2, '#504078'); }
    R(4, 3, 2, 1, '#8c78c0'); R(6, 7, 3, 2, '#8892b0'); R(7, 6, 2, 1, '#c8d2e8');
    for (let i = 0; i < 6; i++) {
      const x = 8 + i, y = 8 + i;
      const p = (i - Math.floor(f / 2) + 48) % 3 === 0;
      dot(x, y, p ? '#ffffff' : '#c878ff'); dot(x + 1, y, '#9038e8'); dot(x, y + 1, '#9038e8');
    }
    dot(13, 14, '#ffffff'); dot(14, 14, '#e8c8ff'); dot(f % 4 < 2 ? 12 : 15, 14, '#ffffff');
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const x = Math.round(14 + t * (i === 1 ? 4 : 5));
      const y = Math.round(12 - Math.sin(t * Math.PI * 0.62) * (10 - i * 2));
      R(x, y, 2, 2, '#2878f0'); px(x, y, '#b0e8ff');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return photoelectric_zinc_spark_8bit;
},
function(){
const coral_microatoll_ring_8bit = (() => {
  // 環状サンゴ床　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }

  function scene(f) {
    E(11.5, 12, 9.1, 8.2, '#28b8a8');
    E(11.5, 11.5, 8.4, 6.8, '#a83860');
    E(11.5, 11, 8.2, 6.2, '#f07030');
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const x = Math.round(11 + Math.cos(a) * 6.8), y = Math.round(10.5 + Math.sin(a) * 4.9);
      const pink = i % 2;
      R(x, y, 2, 2, pink ? '#ff6c98' : '#ff9830');
      px(x, y, pink ? '#ffc0d0' : '#ffd870');
    }
    E(11.5, 11.2, 5.2, 3.8, '#6a2850');
    E(11.5, 11.5, 4.6, 3.1, '#18a0a8');
    E(11.5, 11.8, 3.6, 2.2, '#48d8c8');
    const r = (f % 24) / 24;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      if (i % 4 === 3) continue;
      px(11.5 + Math.cos(a) * (4.2 - r * 3), 11.5 + Math.sin(a) * (2.8 - r * 2), r < 0.7 ? '#ffffff' : '#b8f8e8');
    }
    const b = Math.floor(f / 4) % 12;
    [[3, 14], [5, 17], [9, 19], [14, 19], [18, 17], [19, 14]].forEach(([x, y], i) => {
      if ((b + i * 2) % 6 < 3) R(x, y, 2, 1, '#e8fff8');
    });
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return coral_microatoll_ring_8bit;
},
function(){
const bg_moss_overgrown_greenhouse_8bit = (() => {
  // 蔦の廃温室　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    E(11.5, 11, 9.4, 8.6, '#e8f0f8');
    R(3, 11, 18, 10, '#e8f0f8');
    E(11.5, 11.2, 8, 7.4, '#2c6870');
    R(4, 11, 16, 9, '#2c6870');
    for (let y = 5; y <= 19; y++) for (let x = 4; x <= 19; x++) {
      const d = x + y * 0.6 - 16;
      if (g[y * N + x] === '#2c6870' && d >= 0 && d < 3) px(x, y, d < 1 ? '#88c8b0' : '#4c9890');
    }
    R(11, 3, 2, 17, '#c8d8e8'); R(4, 10, 16, 1, '#c8d8e8'); R(7, 5, 1, 15, '#98b0c8'); R(16, 5, 1, 15, '#98b0c8');
    R(3, 20, 18, 1, '#6a5848');
    E(5, 18, 2.4, 2.4, '#2c8c38'); E(8, 19, 2.4, 1.4, '#48b840'); E(18, 18, 2.4, 2.6, '#2c8c38'); E(16, 19.5, 2, 1, '#48b840');
    [[4, 9], [3, 11], [4, 13], [3, 15], [4, 7], [5, 6], [6, 4], [8, 3], [17, 6], [18, 8], [19, 10], [18, 12], [19, 14], [16, 4]].forEach(([x, y], i) => {
      R(x, y, 2, 2, i % 2 ? '#48b840' : '#2c8c38'); px(x, y, '#90e060');
    });
    [[5, 6], [3, 14], [19, 8], [18, 17], [6, 19], [9, 3]].forEach(([x, y], i) => {
      const on = Math.floor((f + i * 8) / 6) % 8 === 0;
      px(x, y, on ? '#ffffff' : '#58a0ff'); px(x + 1, y, '#3868e0');
    });
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 48;
      const x = [6, 10, 14, 17][i] + Math.round(wave(t, 16, i));
      const y = 4 + Math.floor(t / 3.2);
      px(x, y, i % 2 ? '#a8d0ff' : '#ffffff');
      if (i % 2 === 0) px(x + 1, y, '#80b0ff');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return bg_moss_overgrown_greenhouse_8bit;
},
function(){
const printmaker_ink_brayer_8bit = (() => {
  // 版画ローラー　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    R(3, 17, 18, 4, '#b87038'); R(3, 17, 18, 1, '#e8a860'); R(3, 20, 18, 1, '#7a4420');
    const dx = Math.round(wave(f, 48) * 1.5);
    R(6 + Math.min(0, dx), 18, 9 + Math.abs(dx), 1, '#251728');
    const x = 5 + dx;
    L(x + 12, 3, x + 9, 6, '#3a3450'); L(x + 13, 3, x + 10, 6, '#251728'); L(x + 12, 4, x + 10, 6, '#565c7c'); px(x + 12, 3, '#8892b0');
    L(x + 9, 6, x + 5, 8, '#c8d2e8'); L(x + 5, 8, x + 1, 9, '#8892b0');
    L(x + 9, 7, x + 11, 10, '#c8d2e8'); L(x + 11, 10, x + 11, 13, '#8892b0');
    px(x + 1, 10, '#8892b0'); px(x + 9, 6, '#ffffff');
    R(x, 10, 10, 7, '#d82830'); R(x - 1, 11, 12, 5, '#d82830');
    R(x, 15, 10, 2, '#98182c'); R(x + 10, 11, 1, 5, '#98182c');
    R(x + 10, 12, 2, 2, '#c8d2e8');
    const s = Math.floor((f + dx * 4 + 48) / 3) % 7;
    R(x, 10 + s, 10, 1, '#ff8878');
    R(x + 1, 10 + s, 3, 1, '#ffd8d0');
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return printmaker_ink_brayer_8bit;
},
function(){
const char_canal_lock_keeper_8bit = (() => {
  // 運河の水門守　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    R(4, 17, 2, 4, '#2c3c78'); R(8, 17, 2, 4, '#2c3c78'); R(3, 20, 3, 1, '#4a2c20'); R(8, 20, 3, 1, '#4a2c20');
    R(4, 10, 6, 6, '#f0f4ff'); R(4, 11, 6, 1, '#2858c0'); R(4, 13, 6, 1, '#2858c0'); R(4, 15, 6, 1, '#2858c0');
    R(4, 16, 6, 1, '#2c3c78');
    R(4, 5, 6, 5, '#ffcca0'); R(4, 5, 1, 4, '#7a4424'); R(5, 9, 5, 1, '#a86030');
    px(8, 7, '#251728'); px(9, 8, '#f08878');
    R(4, 3, 6, 2, '#2858c0'); R(9, 4, 2, 1, '#1c3478'); px(6, 3, '#ffd840'); R(4, 3, 2, 1, '#5890f0');
    R(15, 15, 3, 4, '#8a6048'); R(13, 17, 8, 1, '#8a6048');
    const cx = 16, cy = 11;
    const a = f / 48 * Math.PI * 2;
    for (let i = 0; i < 24; i++) {
      const t = i / 24 * Math.PI * 2;
      px(cx + Math.cos(t) * 4.4, cy + Math.sin(t) * 4.4, i < 13 && i > 8 ? '#e8f0ff' : '#8892b0');
    }
    for (let i = 0; i < 4; i++) {
      const t = a + i * Math.PI / 2;
      L(cx, cy, cx + Math.cos(t) * 3.6, cy + Math.sin(t) * 3.6, '#565c7c');
      px(cx + Math.cos(t) * 5, cy + Math.sin(t) * 5, '#c8d2e8');
    }
    R(15, 10, 2, 2, '#c8d2e8');
    const hx = Math.round(13.5 + Math.cos(a * 1 + Math.PI) * 1.4), hy = Math.round(11 + Math.sin(a + Math.PI) * 2.4);
    L(9, 11, hx - 1, hy, '#2858c0'); L(9, 12, hx - 1, hy + 1, '#f0f4ff'); R(hx - 1, hy, 2, 2, '#ffcca0');
    R(12, 19, 9, 2, '#2878e0');
    for (let i = 12; i <= 20; i++) if ((i + Math.floor(f / 3)) % 4 < 2) px(i, 19, '#88d0ff');
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      dot(14 + i * 3 + Math.round((i - 1) * t), 18 - Math.round(Math.sin(t * Math.PI) * 2.4), t < 0.5 ? '#c8f0ff' : '#58b0f0');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return char_canal_lock_keeper_8bit;
}
]);
