window.pixelBatch("7351-16bit",[
function(){
const circular_bar_cart_brass_16bit = (() => {
  // 二段ガラスの真鍮丸型ワゴン 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#241724");
  const W = rgb("#ffffff");
  const BR = ["#4a2a0b", "#7a4a12", "#b3771e", "#dfa83c", "#f5d36d", "#fff4b8"].map(rgb);
  const BR_DK = ["#381e08", "#5f370d", "#8d5b16", "#b88228"].map(rgb);
  const GL = ["#6faec0", "#95cddc", "#bfe8f0", "#def6fa", "#f4feff"].map(rgb);
  const GL_RIM = rgb("#528d9e");
  const TIRE = ["#1e1b26", "#312d3d", "#484258"].map(rgb);
  const IN_BR = rgb("#3f240b");
  const IN_GL = rgb("#3a6d7e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const col = typeof c === "function" ? c(x, y, t) : c;
      if (r <= 0) px(x, y, col);
      else disc(x, y, r, col);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r + 0.25) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) {
          if (main[i] || edge === K) main[i] = edge;
        }
      }
    }
    for (let y = bx0 >= 0 ? by0 : 0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function postGlint(x, y, c) { glints.push([Math.round(x), Math.round(y), c]); }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t >= 9) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 1, 0][t];
    postGlint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      postGlint(x - k, y, c); postGlint(x + k, y, c);
      postGlint(x, y - k, c); postGlint(x, y + k, c);
    }
  }

  function wheel(cx, cy, rot, back) {
    part(() => {
      // Brass fork stem
      const fc = back ? BR_DK[1] : BR[2];
      const fh = back ? BR_DK[2] : BR[4];
      px(cx - 1, cy - 5, fc); px(cx, cy - 5, fh); px(cx + 1, cy - 5, BR_DK[0]);
      px(cx - 1, cy - 4, fc); px(cx, cy - 4, fh); px(cx + 1, cy - 4, BR_DK[0]);
      const r = back ? 3.2 : 3.9;
      ell(cx, cy, r, r, (x, y, u, v, d) => {
        if (d > 0.5) {
          const ang = Math.atan2(v, u) + rot;
          const notch = Math.sin(ang * 4) > 0.55;
          if (back) return notch ? TIRE[1] : TIRE[0];
          const lit = -0.45 * u - 0.55 * v;
          if (lit > 0.35) return notch ? TIRE[2] : TIRE[1];
          return notch ? TIRE[1] : TIRE[0];
        }
        if (d > 0.14) return back ? BR_DK[2] : (u + v < 0 ? BR[4] : BR[2]);
        return back ? BR_DK[3] : BR[5];
      });
    }, back ? K : K);
  }

  function brassPost(x, y0, y1, dark) {
    const r = dark ? BR_DK : BR;
    part(() => {
      for (let y = y0; y <= y1; y++) {
        px(x - 1, y, dark ? r[0] : r[1]);
        px(x, y, dark ? r[2] : r[4]);
        px(x + 1, y, dark ? r[1] : r[2]);
        if (!dark && (y % 9 === 0)) px(x, y, r[5]);
      }
    }, K);
  }

  function glassTier(cx, cy, rx, ry, shinePos, gallery) {
    // Back half of gallery rail above glass
    if (gallery) {
      part(() => {
        for (let i = 0; i <= 60; i++) {
          const a = Math.PI + (i / 60) * Math.PI;
          const x = cx + Math.cos(a) * (rx + 0.5);
          const y = cy - 4 + Math.sin(a) * (ry - 0.5);
          px(x, y, Math.cos(a) < -0.2 ? BR[3] : BR[1]);
          px(x, y - 1, Math.cos(a) < 0 ? BR[4] : BR[2]);
        }
        for (const a of [Math.PI * 1.18, Math.PI * 1.5, Math.PI * 1.82]) {
          const sx = cx + Math.cos(a) * rx, sy = cy + Math.sin(a) * ry;
          seg(sx, sy, sx, sy - 4, BR[2]);
        }
      }, IN_BR);
    }

    // Thick brass outer lip (bottom wall)
    part(() => {
      ell(cx, cy + 2.4, rx + 1.4, ry + 1.0, (x, y, u, v) => {
        const l = -0.55 * u - 0.25 * v;
        if (l > 0.35) return BR[4];
        if (l > 0.0) return BR[3];
        if (l > -0.35) return BR[2];
        return BR[0];
      });
      ell(cx, cy, rx + 1.2, ry + 0.9, (x, y, u, v) => {
        if (u * u + v * v < 0.78) return 0;
        const l = -0.6 * u - 0.55 * v;
        if (l > 0.45) return BR[5];
        if (l > 0.1) return BR[4];
        if (l > -0.25) return BR[2];
        return BR[1];
      });
    }, K);

    // Tinted glass disc
    part(() => {
      ell(cx, cy, rx - 0.1, ry - 0.2, (x, y, u, v, d) => {
        // Glass bevel rim thickness at front
        if (v > 0.65 && d > 0.68) return GL_RIM;
        const band1 = x - cx + (y - cy) * 2.1 - shinePos;
        if (Math.abs(band1) < 2.2) return GL[4];
        if (Math.abs(band1 - 4.8) < 1.3) return GL[3];
        if (u * 0.5 + v * 0.6 > 0.35) return GL[0];
        if (u * 0.5 + v * 0.6 > -0.05) return GL[1];
        return GL[2];
      });
      // Soft diagonal sparkle reflection line on glass rim
      for (let i = -Math.floor(rx * 0.6); i <= Math.floor(rx * 0.2); i++) {
        const gx = cx + i;
        const t = i / rx;
        const gy = cy - ry * Math.sqrt(Math.max(0, 1 - t * t)) + 1.1;
        if (Math.abs(i - shinePos * 0.25) < 4) px(gx, gy, GL[4]);
      }
    }, IN_GL);

    // Front brass rim highlight arc
    for (let i = 0; i <= 70; i++) {
      const a = (i / 70) * Math.PI;
      const x = cx + Math.cos(a) * (rx + 0.6);
      const y = cy + Math.sin(a) * (ry + 0.2) + 0.4;
      const col = a > 1.7 && a < 2.7 ? BR[5] : a < 0.7 ? BR[2] : BR[3];
      px(x, y, col);
    }

    // Front gallery rail posts & curved bar
    if (gallery) {
      part(() => {
        for (const a of [0.22, 0.78, 1.57, 2.36, 2.92]) {
          const sx = cx + Math.cos(a) * rx, sy = cy + Math.sin(a) * ry;
          seg(sx, sy - 4, sx, sy, BR[3]);
          px(sx, sy - 4, BR[5]);
        }
        for (let i = 0; i <= 60; i++) {
          const a = (i / 60) * Math.PI;
          const x = cx + Math.cos(a) * (rx + 0.5);
          const y = cy - 3.6 + Math.sin(a) * (ry - 0.1);
          const col = a > 1.6 && a < 2.8 ? BR[5] : a > 0.7 ? BR[4] : BR[2];
          px(x, y, col);
          px(x, y + 1, BR[1]);
        }
      }, IN_BR);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const dx = Math.round(Math.sin(ph) * 2);
    const wheelRot = Math.sin(ph) * 1.15;
    const cx = 34 + dx;
    const shine = -30 + ((f % 48) / 48) * 68;

    // Back center leg
    brassPost(cx, 19, 49, true);

    // Back casters
    wheel(cx - 11, 51, wheelRot, true);
    wheel(cx + 11, 51, wheelRot, true);

    // Curved tall brass handle rising on the back-left & right sides
    part(() => {
      for (let i = 0; i <= 50; i++) {
        const a = Math.PI + (i / 50) * Math.PI;
        const hx = cx + Math.cos(a) * 19.5;
        const hy = 17 + Math.sin(a) * 7.8;
        const c = a < Math.PI * 1.45 ? BR[5] : a < Math.PI * 1.75 ? BR[4] : BR[3];
        disc(hx, hy, 1.35, (x, y) => (y < hy ? c : BR[1]));
      }
      // Small brass grip band centered on arch top
      for (let x = -5; x <= 5; x++) {
        px(cx + x, 9, x < 0 ? BR[5] : BR[4]);
        px(cx + x, 10, BR[3]);
        px(cx + x, 11, BR[1]);
      }
      // Finial rings joining handle to upper tier
      rect(cx - 21, 17, 4, 2, BR[4]);
      rect(cx + 17, 17, 4, 2, BR[3]);
    }, K);

    // Lower circular glass shelf + gallery
    glassTier(cx, 44, 18.5, 6.4, shine - 10, false);

    // Main side vertical brass legs
    brassPost(cx - 19, 17, 52, false);
    brassPost(cx + 19, 17, 52, false);

    // Upper circular glass shelf + gallery rail
    glassTier(cx, 25, 18.5, 6.4, shine, true);

    // Decorative brass collar joints on front posts
    for (const py of [25, 44]) {
      rect(cx - 21, py - 1, 4, 3, BR[4]); px(cx - 20, py - 1, BR[5]);
      rect(cx + 17, py - 1, 4, 3, BR[3]); px(cx + 18, py - 1, BR[4]);
    }

    // Front casters (slightly lower & wider perspective)
    wheel(cx - 18, 56, wheelRot, false);
    wheel(cx + 18, 56, wheelRot, false);

    // Rim highlight sweep & twinkles
    twinkle(f, 6, cx - 10, 23, BR[5]);
    twinkle(f, 22, cx + 11, 28, GL[4]);
    twinkle(f, 34, cx - 4, 46, GL[4]);
    twinkle(f, 14, cx + 18, 22, BR[5]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    // Final dark outer silhouette outline
    const out = main.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = K;
      }
    }
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) out[g[1] * S + g[0]] = g[2];
    }
    screen.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return circular_bar_cart_brass_16bit;
},
function(){
const chelsea_elastic_boot_16bit = (() => {
  // サイドゴアの黒革チェルシーブーツ 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#120e1a");
  const W = rgb("#ffffff");
  const LEATH = ["#181724", "#27273b", "#3d3f59", "#5c6282", "#8e98bf", "#d2dcfa"].map(rgb);
  const IN_L = rgb("#0e0c16");
  const SOLE = ["#1c1211", "#33201b", "#4e3128", "#6d4636"].map(rgb);
  const WELT = rgb("#9d6a42");
  const GORE = ["#222230", "#323447", "#444760"].map(rgb);
  const LIN = ["#3a1f16", "#6b3c25", "#9c603a", "#c48454"].map(rgb);
  const TAB = ["#1d1d2b", "#35374d", "#585e7c", "#98a2c7"].map(rgb);
  const STAR_C = rgb("#dce8ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 9) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 1, 0][t];
    glints.push([x, y, W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? STAR_C : W;
      glints.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    // Playful bounce/wag for the heel pull tab ("ぴょこんと揺れ")
    const wagEnv = Math.max(0, Math.sin(ph));
    const wag = Math.sin(ph * 4) * (1.2 + wagEnv * 2.1);
    const frontWag = -Math.sin(ph * 4 + 0.6) * 0.7;
    const shineX = 33 + ((f % 48) / 48) * 34 - 4;

    // Back heel pull tab loop (animated wag)
    part(() => {
      const tipX = 11 + wag * 0.9;
      const tipY = 10 + Math.abs(wag) * 0.45 - wagEnv * 1.4;
      seg(15, 20, tipX, tipY + 1, TAB[1], 1.7);
      seg(18, 20, tipX + 3.5, tipY, TAB[2], 1.4);
      ell(tipX + 1.8, tipY + 0.4, 2.3, 1.8, TAB[2]);
      // Inner loop opening hole
      px(tipX + 1.8, tipY + 1.5, 0);
      px(tipX + 2.2, tipY + 2.5, 0);
      px(tipX + 1.6, tipY + 0.2, TAB[3]);
      px(tipX + 0.6, tipY + 0.8, TAB[3]);
    }, K);

    // Front subtle pull tab
    part(() => {
      const fx = 33.5 + frontWag * 0.6;
      const fy = 12.5 - Math.abs(frontWag) * 0.5;
      seg(32, 19, fx, fy, TAB[1], 1.5);
      seg(35, 19, fx + 2.5, fy + 1.5, TAB[2], 1.2);
      px(fx + 0.5, fy, TAB[3]);
    }, K);

    // Inner ankle leather lining peeking out of collar
    part(() => {
      ell(24, 19.5, 9.2, 4.2, (x, y, u, v) => {
        if (v > 0.2) return LIN[0];
        if (u < -0.2) return LIN[1];
        if (u < 0.35) return LIN[2];
        return LIN[3];
      });
    }, K);

    // Heavy stacked leather sole & chunky Chelsea block heel
    part(() => {
      // Heel block (left)
      poly([[9, 49], [25, 49], [25, 58], [10, 58]], (x, y) => {
        if (y >= 56) return SOLE[0];
        if (y % 3 === 0) return SOLE[1];
        return x < 16 ? SOLE[2] : SOLE[1];
      });
      // Midsole & toe outsole sweeping smoothly to front right
      poly([[9, 48], [26, 48], [32, 50], [56, 50], [59, 53], [56, 56], [30, 55], [24, 52], [9, 52]], (x, y) => {
        if (y >= 54) return SOLE[0];
        if (y === 50 && x > 28 && x < 57) return SOLE[3];
        if (y === 51 && x > 29 && x < 56) return SOLE[2];
        return SOLE[1];
      });
      // Welt stitching dashes along upper sole edge
      for (let x = 11; x <= 55; x += 3) {
        const wy = x < 26 ? 49 : x < 31 ? 50 : 51;
        px(x, wy, WELT);
      }
      // Slight glossy arch underside curve shadow
      for (let x = 25; x <= 30; x++) px(x, 54, SOLE[0]);
    }, K);

    // Main black calfskin boot body
    part(() => {
      poly([
        [14, 18], [15, 21], [23, 22], [33, 20], [34, 18],
        [36, 29], [39, 36], [46, 39], [54, 42], [59, 46],
        [59, 50], [55, 51], [31, 51], [24, 49], [9, 49],
        [9, 42], [11, 34], [13, 25]
      ], (x, y) => {
        // Sculpted upper-left lighting across ankle shaft, heel counter & vamp
        const dx = (x - 42) / 18, dy = (y - 44) / 11;
        const toeCurve = Math.exp(-(dx * dx * 0.8 + (dy + 0.15) * (dy + 0.15) * 1.4));
        const rimLeft = x < 17 ? (17 - x) / 6 : 0;
        const lowShadow = y > 47 ? 0.3 : 0;
        let l = 0.25 + 0.22 * (1 - y / 52) + rimLeft * 0.38 + toeCurve * 0.44 - lowShadow;
        if (x > 48 && y > 44) l -= 0.15;
        if (y < 23 && x > 18 && x < 31) l -= 0.18;
        if (l > 0.78) return LEATH[3];
        if (l > 0.56) return LEATH[2];
        if (l > 0.33) return LEATH[1];
        return LEATH[0];
      });

      // Rounded almond toe cap fullness
      ell(51, 46.2, 8.2, 4.4, (x, y, u, v, d) => {
        if (v < -0.15 && u > -0.65 && u < 0.55) {
          const band = (x + y * 0.8) - (shineX + 38);
          if (Math.abs(band) < 2.2 && d < 0.65) return LEATH[5];
          if (Math.abs(band - 3.6) < 1.2 && d < 0.72) return LEATH[4];
          return u < 0.15 && v < -0.35 ? LEATH[3] : LEATH[2];
        }
        return v > 0.45 ? LEATH[0] : LEATH[1];
      });

      // Curved heel counter leather seam + highlight ridge
      ell(15, 43.2, 6.2, 6.2, (x, y, u, v, d) => {
        if (d > 0.8 && u > 0.25 && v < 0.6) return LEATH[0];
        if (u < -0.25 && v < 0.15) return LEATH[3];
        if (u < 0.05 && v < 0.4) return LEATH[2];
        return LEATH[1];
      });

      // Glossy diagonal specular highlight along front ankle shin
      seg(31, 22, 34, 34, LEATH[4]);
      seg(32, 23, 35, 33, LEATH[3]);
      seg(15, 22, 13, 35, LEATH[3]);

      // Iconic curved patent reflection along toe & vamp
      seg(39, 39, 51, 43.5, LEATH[4], 0.6);
      seg(43, 41.2, 53, 44.5, LEATH[5]);
      seg(48, 43.5, 55, 46, LEATH[4]);
      // Animated sweeping sheen along leather vamp/toe
      for (let x = 35; x <= 57; x++) {
        const yBase = 36 + (x - 35) * 0.46;
        if (Math.abs(x - shineX) < 3.0 && x > 36 && x < 57) {
          px(x, Math.round(yBase), LEATH[5]);
          px(x, Math.round(yBase + 1), LEATH[4]);
        }
      }
      // Collar rim lip
      for (let x = 14; x <= 34; x++) {
        const y = 20 + Math.sin((x - 14) / 20 * Math.PI) * 2.2;
        px(x, Math.round(y), LEATH[3]);
        px(x, Math.round(y + 1), LEATH[1]);
      }
    }, K);

    // Classic ribbed side-gore elastic panel (U-shaped insert)
    part(() => {
      poly([[19, 21.5], [29, 21.0], [29.5, 35.5], [26.8, 39.2], [22.2, 39.2], [18.5, 35.5]], (x, y) => {
        const rib = (x - 19) % 2 === 0;
        const depth = y < 24 || x < 20 || x > 28 ? 0 : 1;
        if (!depth) return GORE[0];
        return rib ? GORE[2] : GORE[1];
      });
      // Soft leather piping sheen flanking gore panel
      seg(18, 22, 18, 35, LEATH[3]);
      seg(30, 21.5, 30, 35, LEATH[2]);
    }, IN_L);

    // Tiny stitching curve on side counter behind gore
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const sx = 18 + Math.sin(t * Math.PI * 0.5) * 14;
      const sy = 38 + Math.cos(t * Math.PI * 0.5) * 9;
      if (i % 2 === 0) px(sx, sy, LEATH[3]);
    }

    // Crisp specular star sparkles on toe & pull tab
    twinkle(f, 16, 52, 43);
    twinkle(f, 38, 44, 41);
    twinkle(f, 4, Math.round(13 + wag * 0.8), 11);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chelsea_elastic_boot_16bit;
},
function(){
const african_mbira_gourd_16bit = (() => {
  // ひょうたん共鳴器付きの親指楽器 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#261414");
  const W = rgb("#ffffff");
  const GOURD = ["#4a2008", "#75360e", "#a85416", "#d47d24", "#f0aa42", "#ffd97d"].map(rgb);
  const BOARD = ["#361a0e", "#592d19", "#7d4326", "#a25d36", "#c47d4e"].map(rgb);
  const STEEL = ["#4c566b", "#7786a1", "#a9b9d1", "#dce6f5", "#f8fbff"].map(rgb);
  const BRIDGE = ["#2c170e", "#4e2c1a", "#784629", "#a3653e"].map(rgb);
  const HOLE = ["#1c0c09", "#2e1610"].map(rgb);
  const BEAD = ["#8c4b14", "#cc8229", "#f5be58", "#fff0a8"].map(rgb);
  const IN_WOOD = rgb("#3b1c0e");
  const SPARK = rgb("#fff09c");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    glints.push([Math.round(x), Math.round(y), W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      glints.push([Math.round(x) - k, Math.round(y), c], [Math.round(x) + k, Math.round(y), c]);
      glints.push([Math.round(x), Math.round(y) - k, c], [Math.round(x), Math.round(y) + k, c]);
    }
  }

  function vibrate(f, hit) {
    const d = (f - hit + 48) % 48;
    if (d >= 16) return { dx: 0, dy: 0, glow: 0 };
    if (d < 2) return { dx: 0, dy: 2 - d, glow: 2 };
    const amp = Math.max(0, 1 - (d - 2) / 14);
    return {
      dx: Math.round(Math.sin((d - 2) * 2.5) * 1.6 * amp),
      dy: 0,
      glow: d < 8 ? 1 : 0
    };
  }

  function scene(f) {
    const cx = 34, cy = 35;

    // Outer plump calabash gourd resonator bowl
    part(() => {
      ell(cx, cy + 2, 25.5, 23.5, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = -0.5 * u - 0.58 * v + 0.64 * z;
        // Subtle natural gourd meridian ribs
        const rib = Math.sin(u * 9.5) * 0.04;
        const val = l + rib;
        if (val > 0.78) return GOURD[5];
        if (val > 0.54) return GOURD[4];
        if (val > 0.28) return GOURD[3];
        if (val > 0.04) return GOURD[2];
        if (val > -0.22) return GOURD[1];
        return GOURD[0];
      });
      // Thick cut gourd bowl rim face
      ell(cx, cy - 1.5, 22.8, 19.8, (x, y, u, v, d) => {
        if (d < 0.78) return GOURD[0];
        const l = -0.4 * u - 0.55 * v;
        if (l > 0.45) return GOURD[5];
        if (l > 0.1) return GOURD[4];
        if (l > -0.2) return GOURD[3];
        return GOURD[2];
      });
      // Dark interior resonator cavity behind the wooden board
      ell(cx, cy - 0.8, 20.1, 17.3, HOLE[0]);
      // Soft glossy highlight curve on lower-left gourd belly
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * 0.68 + i * 0.045;
        px(cx + Math.cos(a) * 20.5, cy + 4 + Math.sin(a) * 19, GOURD[4]);
      }
      // Classic small dark gourd neck stem bump at bottom right? Keep symmetrical & charming bowl!
      ell(cx, cy - 21.5, 3.6, 2.2, (x, y, u, v) => v < 0 ? GOURD[4] : GOURD[2]);
    }, K);

    // Carved hardwood mbira soundboard nestled snugly inside the gourd opening
    part(() => {
      poly([
        [cx - 16, cy - 15], [cx + 16, cy - 15],
        [cx + 18, cy - 4], [cx + 16, cy + 12],
        [cx - 16, cy + 12], [cx - 18, cy - 4]
      ], (x, y) => {
        const grain = Math.sin(x * 0.9 + Math.sin(y * 0.35) * 1.4);
        const lit = -0.025 * (x - cx) - 0.03 * (y - cy);
        const v = lit + grain * 0.12;
        if (v > 0.38) return BOARD[4];
        if (v > 0.12) return BOARD[3];
        if (v > -0.15) return BOARD[2];
        if (v > -0.4) return BOARD[1];
        return BOARD[0];
      });
      // Bevel highlight on upper edge of board
      for (let x = cx - 15; x <= cx + 15; x++) px(x, cy - 14, BOARD[4]);
      // Sound hole in lower center of soundboard
      ell(cx, cy + 5.5, 5.2, 4.2, (x, y, u, v, d) => d > 0.72 ? HOLE[1] : HOLE[0]);
      // Decorative row of brass buzz beads along lower rim of board
      for (const bx of [cx - 12, cx - 8.5, cx + 8.5, cx + 12]) {
        ell(bx, cy + 9.2, 1.5, 1.5, (x, y, u, v) => u + v < -0.3 ? BEAD[3] : u + v < 0.3 ? BEAD[2] : BEAD[0]);
      }
      // Subtle burnt-wood triangle borders on sides
      px(cx - 14, cy - 7, BOARD[0]); px(cx - 13, cy - 6, BOARD[0]); px(cx - 12, cy - 7, BOARD[0]);
      px(cx + 14, cy - 7, BOARD[0]); px(cx + 13, cy - 6, BOARD[0]); px(cx + 12, cy - 7, BOARD[0]);
    }, IN_WOOD);

    // Wooden backrest bar & gleaming metal clamp holding tines
    part(() => {
      rect(cx - 16, cy - 11, 33, 3, BRIDGE[2]);
      rect(cx - 16, cy - 11, 33, 1, BRIDGE[3]);
      rect(cx - 16, cy - 8, 33, 2, BRIDGE[1]);
      // Steel pressure bar with screws
      rect(cx - 15, cy - 6, 31, 2, STEEL[2]);
      rect(cx - 15, cy - 6, 31, 1, STEEL[4]);
      for (const sx of [cx - 13, cx + 13]) {
        px(sx, cy - 10, BEAD[2]); px(sx + 1, cy - 10, BEAD[0]);
      }
    }, K);

    // 7 gleaming silver metal tines fanned cleanly over the soundboard & hole
    // Middle two (indices 3 and 4) pluck energetically!
    const vLeft = vibrate(f, 4);
    const vRight = vibrate(f, 28);
    const lengths = [13, 17, 21, 24, 22, 18, 14];
    const xs = [-12.6, -8.5, -4.3, -0.3, 3.8, 7.9, 12.1];

    // Draw outer static tines first, then plucked center two on top
    const order = [0, 6, 1, 5, 2, 3, 4];
    for (const i of order) {
      let tx = cx + xs[i];
      let ty0 = cy - 12;
      let len = lengths[i];
      let glow = 0;
      if (i === 3) { tx += vLeft.dx; ty0 += vLeft.dy; glow = vLeft.glow; }
      if (i === 4) { tx += vRight.dx; ty0 += vRight.dy; glow = vRight.glow; }

      // Subtle vibration ghost bars when ringing
      if (glow > 0 && i === 3 && vLeft.dx !== 0) {
        glints.push([Math.round(tx - vLeft.dx * 2), Math.round(ty0 + len - 2), STEEL[3]]);
      }
      if (glow > 0 && i === 4 && vRight.dx !== 0) {
        glints.push([Math.round(tx - vRight.dx * 2), Math.round(ty0 + len - 2), STEEL[3]]);
      }

      part(() => {
        const w = 2.0;
        for (let dy = 0; dy <= len; dy++) {
          const isTip = dy >= len - 2;
          const isClamped = dy >= 5 && dy <= 7;
          let cL = glow ? STEEL[4] : STEEL[3];
          let cR = glow ? STEEL[3] : STEEL[1];
          if (isClamped) { cL = STEEL[2]; cR = STEEL[0]; }
          if (isTip) { cL = STEEL[4]; cR = STEEL[3]; }
          if (glow === 2) { cL = W; cR = SPARK; }
          px(tx - 0.5, ty0 + dy, cL);
          px(tx + 0.5, ty0 + dy, cR);
        }
        // Rounded shiny tine tip
        px(tx, ty0 + len + 1, glow ? W : STEEL[4]);
      }, K);
    }

    // Little sound-wave resonance arcs right beside plucked tips
    const drawWave = (wx, wy, hit) => {
      const d = (f - hit + 48) % 48;
      if (d < 2 || d > 13) return;
      const spread = 3 + Math.floor((d - 2) * 0.45);
      const col = d < 6 ? W : SPARK;
      glints.push([Math.round(wx - spread), Math.round(wy - 2), col]);
      glints.push([Math.round(wx - spread - 1), Math.round(wy), col]);
      glints.push([Math.round(wx - spread), Math.round(wy + 2), col]);
      glints.push([Math.round(wx + spread), Math.round(wy - 2), col]);
      glints.push([Math.round(wx + spread + 1), Math.round(wy), col]);
      glints.push([Math.round(wx + spread), Math.round(wy + 2), col]);
    };
    drawWave(cx - 0.2, cy + 12, 4);
    drawWave(cx + 3.2, cy + 11, 28);

    // Metallic twinkles on gourd rim & vibrating tines
    twinkle(f, 5, cx - 1, cy + 12, SPARK);
    twinkle(f, 29, cx + 4, cy + 11, SPARK);
    twinkle(f, 18, cx - 16, cy - 12, GOURD[5]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return african_mbira_gourd_16bit;
},
function(){
const traditional_soy_brewery_16bit = (() => {
  // 大きな木桶が覗く黒壁の醤油蔵 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#18121e");
  const W = rgb("#ffffff");
  const ROOF = ["#1a1d2b", "#292f42", "#3e4861", "#5b698a", "#8595b8", "#b4c3df"].map(rgb);
  const PLAS = ["#8f94a3", "#b8bdc9", "#dce0e8", "#f3f5f8", "#ffffff"].map(rgb);
  const YAKI = ["#16131a", "#231e28", "#352e3c", "#4b4254", "#63576e"].map(rgb);
  const DARK = ["#0f090b", "#1c1112", "#2b1a19"].map(rgb);
  const CEDAR = ["#4d2511", "#783c1a", "#a35828", "#cc793a", "#e89e58"].map(rgb);
  const HOOP = ["#332210", "#593e1e", "#825d2d", "#aa7e40"].map(rgb);
  const SOY = ["#1a0908", "#33110c", "#541e12"].map(rgb);
  const NOREN = ["#5e0d1a", "#8f1727", "#c42b30", "#e64e45", "#ff7a6b"].map(rgb);
  const STONE = ["#3c404a", "#585e6b", "#787f8f", "#9da4b3", "#c4cbd6"].map(rgb);
  const IN_K = rgb("#1d1624");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const gleamX = 12 + ((f % 48) / 48) * 46;

    // Stone plinth foundation base
    part(() => {
      rect(10, 54, 48, 5, (x, y) => {
        if (y === 54) return STONE[4];
        if (y === 58) return STONE[0];
        if (x % 10 === 0 || (y === 56 && (x + 5) % 10 === 0)) return STONE[0];
        return x < 29 ? STONE[3] : x < 46 ? STONE[2] : STONE[1];
      });
    }, K);

    // Main storehouse body: white shikkui plaster upper wall + charred yakisugi black plank lower wall
    part(() => {
      // Upper thick white plaster frieze
      rect(12, 25, 44, 10, (x, y) => {
        if (y <= 27) return PLAS[0]; // shadow under eaves
        if (x < 15 || x > 52) return PLAS[1];
        return y < 31 ? PLAS[3] : PLAS[4];
      });
      // Lower charred cedar vertical boards (yakisugi) - prominent black walls!
      rect(12, 35, 44, 19, (x, y) => {
        const plank = (x - 12) % 3;
        if (plank === 0) return YAKI[0];
        if (y < 37) return YAKI[1];
        if (plank === 1) return x < 34 ? YAKI[3] : YAKI[2];
        return x < 30 ? YAKI[4] : YAKI[2];
      });
      // Slim white plaster stepped kura border framing corners
      rect(12, 25, 3, 29, (x) => x === 12 ? PLAS[3] : x === 14 ? PLAS[1] : PLAS[2]);
      rect(53, 25, 3, 29, (x) => x === 55 ? PLAS[0] : x === 53 ? PLAS[3] : PLAS[1]);
      // Subtle timber trim rail dividing plaster and yakisugi
      rect(15, 34, 38, 2, (x, y) => y === 34 ? YAKI[4] : YAKI[0]);

      // Small upper-left & upper-right traditional kura vent shutter accents
      for (const wx of [16, 46]) {
        rect(wx, 28, 6, 4, YAKI[0]);
        rect(wx + 1, 29, 4, 2, YAKI[3]);
        px(wx + 2, 29, YAKI[4]); px(wx + 3, 30, YAKI[1]);
      }
      // Side small wooden barrel rack / sign accents on black yakisugi wall
      rect(16, 40, 4, 9, YAKI[0]); rect(17, 41, 2, 7, YAKI[3]);
      rect(48, 40, 4, 9, YAKI[0]); rect(49, 41, 2, 7, YAKI[2]);
    }, K);

    // Wide open kura doorway interior with white plaster recessed frame
    part(() => {
      // Heavy outer white plaster doorway surround (classic dojo-zukuri look!)
      rect(22, 31, 24, 23, (x, y) => {
        if (y === 31) return PLAS[4];
        if (x === 22 || x === 45) return PLAS[2];
        return PLAS[3];
      });
      // Deep shadowed doorway cavity
      rect(24, 34, 20, 20, (x, y) => y < 38 ? DARK[0] : x < 26 || x > 41 ? DARK[1] : DARK[2]);
      // Wooden sliding door edge tucked right
      rect(42, 34, 2, 20, YAKI[1]);
      rect(43, 35, 1, 18, YAKI[3]);
    }, IN_K);

    // Huge traditional cedar wooden soy-brewing barrel (kioke) unmistakably peeking out!
    part(() => {
      const bx = 34, by = 50;
      // Barrel top rim & glossy dark soy liquid surface peeking inside
      ell(bx, by - 8, 8.2, 3.0, (x, y, u, v, d) => {
        if (d > 0.72) return CEDAR[4];
        const gl = Math.abs(u * 6 + v * 2 - Math.sin(ph) * 1.4) < 0.7;
        return gl ? SOY[2] : (v < 0 ? SOY[0] : SOY[1]);
      });
      // Curved barrel staves tapering slightly toward bottom
      for (let y = by - 7; y <= by + 3; y++) {
        const t = (y - (by - 7)) / 10;
        const hw = 8.4 - t * 1.3;
        for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
          const u = (x - bx) / hw;
          const seam = (x - bx + 12) % 3 === 0;
          if (seam) { px(x, y, CEDAR[0]); continue; }
          if (u < -0.55) px(x, y, CEDAR[2]);
          else if (u < -0.1) px(x, y, CEDAR[4]);
          else if (u < 0.35) px(x, y, CEDAR[3]);
          else if (u < 0.7) px(x, y, CEDAR[1]);
          else px(x, y, CEDAR[0]);
        }
      }
      // Two thick braided bamboo hoops encircling the kioke
      for (const hy of [by - 4, by + 1]) {
        const t = (hy - (by - 7)) / 10;
        const hw = 8.6 - t * 1.3;
        for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
          const u = (x - bx) / hw;
          const weave = (x + hy) % 2 === 0;
          px(x, hy, u < -0.1 ? (weave ? HOOP[3] : HOOP[2]) : (weave ? HOOP[1] : HOOP[0]));
          px(x, hy + 1, u < 0 ? HOOP[1] : HOOP[0]);
        }
      }
    }, K);

    // Doorstep threshold stone slab
    rect(23, 53, 22, 2, STONE[3]);
    px(23, 53, STONE[4]); px(44, 53, STONE[1]);

    // Red split noren curtain swaying gently across the top of the doorway!
    part(() => {
      // Wooden curtain rod
      rect(22, 33, 24, 2, HOOP[2]);
      px(22, 33, HOOP[3]); px(45, 33, HOOP[0]);
      // Three distinct crimson fabric panels rippling in the breeze
      const panels = [24, 31, 38];
      for (let p = 0; p < 3; p++) {
        const px0 = panels[p];
        const phase = ph - p * 0.75;
        for (let row = 0; row < 9; row++) {
          const fRatio = row / 8;
          const sway = Math.round(Math.sin(phase - fRatio * 0.8) * (0.35 + fRatio * 1.7));
          const billow = Math.sin(phase - fRatio * 0.5) * fRatio;
          for (let col = 0; col < 5; col++) {
            const x = px0 + col + sway;
            const y = 35 + row;
            // Clean white geometric brewery crest circle on middle panel, tiny bar on sides
            if (p === 1 && row >= 2 && row <= 5 && col >= 1 && col <= 3) {
              const dx = col - 2.0, dy = row - 3.5;
              const dist = dx * dx + dy * dy;
              if (dist >= 0.8 && dist <= 2.6) { px(x, y, W); continue; }
            }
            if ((p === 0 || p === 2) && row === 4 && col >= 1 && col <= 3) {
              px(x, y, PLAS[4]); continue;
            }
            // Subtle sunlit fabric shading as panel ripples outward
            if (row === 0) px(x, y, NOREN[0]);
            else if (row === 8) px(x, y, billow > 0.2 ? NOREN[3] : NOREN[1]);
            else if (col === 0) px(x, y, billow > 0 ? NOREN[4] : NOREN[2]);
            else if (col === 4) px(x, y, NOREN[1]);
            else px(x, y, billow > 0.25 ? NOREN[3] : billow < -0.3 ? NOREN[1] : NOREN[2]);
          }
        }
      }
    }, K);

    // Heavy iconic Japanese kawara tiled gable roof overhanging solidly (56px wide -> ~82%!)
    part(() => {
      // Main sloped tile roof silhouette
      poly([[7, 26], [13, 13], [55, 13], [61, 26]], (x, y) => {
        const rib = (x % 4);
        const row = (y - 13) % 4;
        if (rib === 0) return ROOF[0];
        if (y >= 24) return ROOF[1];
        // Subtle light sweep along tile ridge sheen
        const sheen = Math.abs(x - gleamX) < 3.2 && y < 22;
        if (sheen && rib === 2) return ROOF[5];
        if (row === 0) return ROOF[1];
        if (rib === 1) return ROOF[3];
        if (rib === 2) return ROOF[4];
        return ROOF[2];
      });
      // Thick heavy roof ridge beam across top
      rect(11, 9, 46, 5, (x, y) => {
        if (y === 9) return ROOF[5];
        if (y === 10) return ROOF[4];
        if (y === 13) return ROOF[0];
        return x % 6 === 0 ? ROOF[1] : ROOF[2];
      });
      // Iconic white plaster decorative end-caps (onigawara accents)
      for (const ex of [10, 53]) {
        rect(ex, 8, 5, 6, (x, y) => y === 8 ? PLAS[4] : x === ex ? PLAS[3] : PLAS[1]);
        px(ex + 2, 11, ROOF[3]);
      }
      // Curved eaves trim medallions along bottom edge of roof
      for (let x = 9; x <= 57; x += 4) {
        px(x, 26, ROOF[4]); px(x + 1, 26, ROOF[2]); px(x + 2, 26, ROOF[0]);
      }
      // Small subtle white gable plaster crest centered on ridge
      ell(34, 11.2, 2.8, 2.0, (x, y, u, v) => v < 0 ? PLAS[4] : PLAS[2]);
      px(34, 11, ROOF[3]);
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return traditional_soy_brewery_16bit;
},
function(){
const spring_petal_stone_step_16bit = (() => {
  // 花びらが積もる古い苔石段 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const airPetals = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#201824");
  const W = rgb("#ffffff");
  const ST = ["#323640", "#4d5361", "#6d7585", "#949cae", "#bac2cf", "#dde3ed"].map(rgb);
  const EARTH = ["#2b2220", "#453630", "#614c42"].map(rgb);
  const MOSS = ["#1e4022", "#326630", "#519140", "#7ec056", "#b2e37d"].map(rgb);
  const PET = ["#ad4b6c", "#d97598", "#f7a8c2", "#ffd6e4", "#fff5f9"].map(rgb);
  const IN_M = rgb("#1b331d");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  // Deterministic rock grain noise
  function hash(x, y) { return ((x * 73 + y * 139) ^ (x * y * 7)) & 31; }

  // Draw one step (tread + front riser + right cutaway)
  function step(xL, xR, yTop, depth, rise, dipSeed) {
    const treadDip = (x) => Math.round(Math.sin(((x - xL) / (xR - xL)) * Math.PI) * 1.4);
    // Front riser face
    part(() => {
      for (let x = xL; x <= xR; x++) {
        const dip = treadDip(x);
        const y0 = yTop + depth + dip;
        const y1 = yTop + depth + rise;
        for (let y = y0; y <= y1; y++) {
          const h = hash(x + dipSeed, y);
          let col = y === y0 ? ST[3] : y >= y1 - 1 ? ST[0] : (h < 7 ? ST[1] : h > 24 ? ST[3] : ST[2]);
          if (y === y0 + 1 && x > xL + 4 && x < xR - 4) col = ST[2];
          // Weathering vertical crack
          if ((x === xL + 14 && y >= y0 + 2 && y <= y0 + 6) || (x === xR - 13 && y >= y0 + 3 && y <= y0 + 7)) col = ST[0];
          px(x, y, col);
        }
      }
      // Right cutaway bevel shadow
      for (let k = 0; k < 5; k++) {
        const x = xR + k;
        const y0 = yTop + depth - k * 1.3;
        const y1 = yTop + depth + rise - k * 1.2;
        for (let y = Math.round(y0); y <= Math.round(y1); y++) {
          px(x, y, k > 3 ? ST[0] : (hash(x, y) < 10 ? ST[0] : ST[1]));
        }
      }
    }, K);

    // Gently worn flat stone tread top
    part(() => {
      for (let y = yTop; y <= yTop + depth + 1; y++) {
        const t = (y - yTop) / depth;
        const shift = Math.round((1 - t) * 5);
        for (let x = xL + shift; x <= xR + shift; x++) {
          const rx = x - shift;
          const dip = treadDip(rx);
          if (y + dip > yTop + depth + 1) continue;
          const h = hash(x + dipSeed * 3, y);
          const nearBack = t < 0.25;
          const nearFront = t > 0.78;
          let col = nearBack ? ST[2] : nearFront ? ST[5] : (h < 5 ? ST[2] : h > 25 ? ST[4] : ST[3]);
          if (rx === xL + 2 || rx === xR - 2) col = ST[2];
          // Subtle worn footpath hollow slightly lighter-smooth in center
          if (Math.abs(rx - 33) < 10 && t > 0.25 && t < 0.85 && h > 16) col = ST[4];
          px(x, y + dip, col);
        }
      }
    }, K);
  }

  function mossClump(cx, cy, rx, ry) {
    part(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        if (d > 0.78 && hash(x, y) < 12) return 0;
        const h = hash(x, y);
        const lit = -0.45 * u - 0.65 * v + (h - 15) / 50;
        if (lit > 0.55) return MOSS[4];
        if (lit > 0.25) return MOSS[3];
        if (lit > -0.1) return MOSS[2];
        if (lit > -0.4) return MOSS[1];
        return MOSS[0];
      });
    }, IN_M);
  }

  function petalHeap(cx, cy, rx, ry, seed) {
    for (let i = 0; i < 11; i++) {
      const a = (i * 2.3 + seed) % (Math.PI * 2);
      const r = ((i * 7 + seed * 3) % 10) / 10;
      const px0 = cx + Math.cos(a) * rx * r;
      const py0 = cy + Math.sin(a) * ry * r;
      const c = i % 4 === 0 ? PET[4] : i % 4 === 1 ? PET[3] : i % 4 === 2 ? PET[2] : PET[1];
      px(px0, py0, c);
      px(px0 + 1, py0, i % 3 === 0 ? PET[4] : PET[2]);
      if (i % 2 === 0) px(px0, py0 + 1, PET[1]);
    }
  }

  function flyingPetal(x, y, spin, col) {
    x = Math.round(x); y = Math.round(y);
    const mode = Math.floor(spin) % 4;
    const c1 = col || PET[3], c2 = PET[4], c0 = PET[1];
    if (mode === 0) {
      airPetals.push([x, y, c1], [x + 1, y, c2], [x, y + 1, c1], [x - 1, y + 1, c0]);
    } else if (mode === 1) {
      airPetals.push([x, y, c2], [x + 1, y + 1, c1], [x + 2, y + 1, c0]);
    } else if (mode === 2) {
      airPetals.push([x, y, c2], [x, y + 1, c1], [x - 1, y, c0]);
    } else {
      airPetals.push([x, y, c2], [x + 1, y, c1], [x - 1, y + 1, c1], [x, y + 1, c0]);
    }
  }

  function scene(f) {
    const t = f / 48;

    // Ground/earth plinth under cutaway steps
    part(() => {
      poly([[5, 53], [56, 53], [61, 47], [61, 51], [54, 58], [7, 58]], (x, y) => {
        if (y >= 56) return EARTH[0];
        return hash(x, y) > 18 ? EARTH[2] : EARTH[1];
      });
    }, K);

    // Three softly worn ancient stone steps climbing back-up
    step(11, 53, 21, 9, 9, 1);
    step(8, 53, 33, 9, 9, 5);
    step(5, 53, 45, 9, 8, 9);

    // Soft velvety moss patches tucked on worn step corners & risers
    mossClump(16, 29, 4.5, 2.5);
    mossClump(51, 28, 3.8, 2.6);
    mossClump(13, 41, 5.2, 2.9);
    mossClump(49, 43, 4.8, 2.7);
    mossClump(10, 52, 5.8, 3.0);
    mossClump(52, 53, 4.5, 2.4);
    // Tiny vertical moss tufts draped down riser cracks
    mossClump(22, 34, 2.2, 3.0);
    mossClump(42, 46, 2.0, 2.8);

    // Cherry-blossom pink petal drifts nestled in step corners & crevices
    petalHeap(47, 26, 6, 2.6, 1);
    petalHeap(19, 27, 4.5, 2.0, 3);
    petalHeap(16, 39, 6.2, 2.8, 5);
    petalHeap(44, 39, 5.5, 2.4, 7);
    petalHeap(46, 51, 6.8, 2.8, 9);
    petalHeap(15, 51, 5.0, 2.3, 11);

    // Stray single petals scattered delicately across center worn stone
    const singles = [[29, 26], [34, 37], [28, 49], [36, 51], [31, 29], [25, 39]];
    for (let i = 0; i < singles.length; i++) {
      const [sx, sy] = singles[i];
      px(sx, sy, PET[4]); px(sx + 1, sy, PET[2]); px(sx, sy + 1, PET[1]);
    }

    // Drifting spring petals rising gracefully in a soft curved breeze!
    const breeze = [
      { ox: 18, oy: 41, dx: 24, dy: -26, phase: 0.0, col: PET[3] },
      { ox: 14, oy: 48, dx: 30, dy: -29, phase: 0.2, col: PET[4] },
      { ox: 41, oy: 39, dx: 14, dy: -23, phase: 0.4, col: PET[2] },
      { ox: 26, oy: 30, dx: 24, dy: -16, phase: 0.58, col: PET[3] },
      { ox: 33, oy: 49, dx: 22, dy: -28, phase: 0.78, col: PET[4] },
      { ox: 21, oy: 26, dx: 22, dy: -13, phase: 0.92, col: PET[2] }
    ];
    for (const b of breeze) {
      const u = (t + b.phase) % 1;
      // Graceful fade-in lift then swirl right-upward
      if (u > 0.05 && u < 0.95) {
        const px1 = b.ox + u * b.dx + Math.sin(u * Math.PI * 3.5) * 3.2;
        const py1 = b.oy + u * b.dy - Math.sin(u * Math.PI) * 3.0;
        flyingPetal(px1, py1, u * 16 + b.phase * 7, b.col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); airPetals.length = 0; cur = main;
    scene(f);
    // Crisp dark berry outline around drifting petals so they pop over stone & transparency
    const out = main.slice();
    const pEdge = rgb("#823452");
    for (const p of airPetals) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = p[0] + a, y = p[1] + b;
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && !out[y * S + x]) out[y * S + x] = pEdge;
      }
    }
    for (const p of airPetals) {
      if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) out[p[1] * S + p[0]] = p[2];
    }
    screen.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spring_petal_stone_step_16bit;
},
function(){
const heat_conduction_wax_rod_16bit = (() => {
  // 熱が伝わる銅棒とろう玉実験 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const sparks = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#241520");
  const W = rgb("#ffffff");
  const COP = ["#4a1a10", "#7d3118", "#b35027", "#de793d", "#f7ac68", "#ffe4b8"].map(rgb);
  const HOT = ["#7a101c", "#c21d24", "#ed4726", "#ff8433", "#ffd059", "#fff7b8"].map(rgb);
  const WAX = ["#8f96ad", "#bcc4d6", "#e1e6f0", "#f7f9fc", "#ffffff"].map(rgb);
  const WAX_H = ["#cf7c76", "#f2aba0", "#ffd4cc"].map(rgb);
  const FL = ["#d4261f", "#f76322", "#ffaa2b", "#ffeb6e", "#fffbe0"].map(rgb);
  const LAMP_GL = ["#4f788f", "#7ca6bd", "#b2d4e6", "#dff2fa", "#ffffff"].map(rgb);
  const LAMP_CAP = ["#4c5261", "#788094", "#aab2c4", "#e1e6f0"].map(rgb);
  const IRON = ["#1f222e", "#32374a", "#4b526b", "#6f7894"].map(rgb);
  const FUEL = ["#3c8db3", "#5eb2d4", "#98dcf2"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    // Heat wave sweeps cleanly from left end (x=11) rightward past all 4 beads (x=22,31,40,49)
    const heatFront = 11 + (f / 42) * 48; // reaches ~59 at f=42, wraps calmly

    // Right-side lab stand holding the horizontal copper rod
    part(() => {
      // Heavy iron base plate
      poly([[46, 52], [59, 52], [60, 56], [45, 56]], (x, y) => {
        if (y === 52) return IRON[3];
        if (y === 56) return IRON[0];
        return x < 53 ? IRON[2] : IRON[1];
      });
      // Vertical steel retort post
      rect(54, 17, 4, 35, (x, y) => x === 54 ? IRON[3] : x === 55 ? IRON[2] : x === 56 ? IRON[1] : IRON[0]);
      // Top cap finial
      rect(53, 15, 6, 2, IRON[3]);
      // Horizontal clamp collar gripping the copper rod at x=51..58
      rect(51, 23, 8, 9, (x, y) => {
        if (y === 23) return IRON[3];
        if (y === 31) return IRON[0];
        return x < 55 ? IRON[2] : IRON[1];
      });
      // Clamp thumbscrew on far right
      rect(59, 26, 2, 3, IRON[3]);
    }, K);

    // Alcohol spirit lamp positioned beneath left end of copper rod (x=13)
    part(() => {
      // Rounded glass lamp reservoir
      poly([[7, 50], [10, 44], [16, 44], [19, 50], [19, 56], [7, 56]], (x, y) => {
        if (y >= 49 && y <= 55) {
          // Pale blue alcohol fuel inside
          const wave = Math.sin(x * 0.6 + ph) * 0.4;
          if (y > 50 + wave) {
            if (x < 10) return FUEL[2];
            if (x < 15) return FUEL[1];
            return FUEL[0];
          }
        }
        if (x === 8 || x === 9) return LAMP_GL[4];
        if (x === 10) return LAMP_GL[3];
        if (x > 16) return LAMP_GL[0];
        return LAMP_GL[2];
      });
      // Glass thick bottom rim
      rect(8, 55, 10, 1, LAMP_GL[3]);
      // Metal collar & wick holder nozzle
      rect(10, 41, 6, 4, (x) => x === 10 ? LAMP_CAP[3] : x === 11 ? LAMP_CAP[2] : x === 15 ? LAMP_CAP[0] : LAMP_CAP[1]);
      // Short charred wick
      rect(12, 39, 2, 2, IRON[0]);
    }, K);

    // Lively flickering alcohol flame heating left end of copper rod
    part(() => {
      const sway = Math.sin(ph * 4) * 1.1;
      const stretch = Math.sin(ph * 6) * 0.9;
      for (let y = Math.round(28 - stretch * 0.4); y <= 40; y++) {
        const t = (40 - y) / 12; // 0 bottom, 1 top touching rod
        const halfW = Math.sin(Math.min(1, t * 0.92) * Math.PI) * 3.8 + (1 - t) * 1.2;
        const cx = 13 + sway * t * 0.9;
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const d = Math.abs(x - cx) / (halfW + 0.1);
          if (d < 0.25 && t > 0.12 && t < 0.62) px(x, y, FL[4]);
          else if (d < 0.5 && t > 0.08 && t < 0.78) px(x, y, FL[3]);
          else if (d < 0.78 && t < 0.9) px(x, y, FL[2]);
          else px(x, y, FL[1]);
        }
      }
      // Rising heat glow dots licking rod sides
      if (f % 4 < 2) sparks.push([10, 27 - (f % 3), FL[3]]);
      if (f % 6 < 3) sparks.push([16, 26 - (f % 4), FL[2]]);
    }, rgb("#8f1a18"));

    // Horizontal gleaming copper rod with traveling crimson thermal pulse!
    part(() => {
      const y0 = 25, h = 6;
      for (let x = 8; x <= 54; x++) {
        // Thermal intensity from flame spreading rightward
        const dFront = heatFront - x;
        let heat = 0;
        if (dFront >= 0 && dFront < 22) {
          heat = Math.max(0, 1 - Math.abs(dFront - 6) / 14);
        }
        // Keep left tip continuously warm right over flame
        const tipWarm = x < 19 ? Math.max(0, 1 - Math.abs(x - 13) / 6.5) * 0.85 : 0;
        const hVal = Math.min(1, Math.max(heat, tipWarm));
        const ramp = hVal > 0.62 ? HOT : COP;
        const isWarmMid = hVal > 0.25 && hVal <= 0.62;

        for (let dy = 0; dy < h; dy++) {
          let col;
          if (dy === 0) col = isWarmMid ? HOT[4] : ramp[3];
          else if (dy === 1) col = isWarmMid ? HOT[5] : ramp[5];
          else if (dy === 2) col = isWarmMid ? HOT[3] : ramp[4];
          else if (dy === 3) col = isWarmMid ? HOT[2] : ramp[2];
          else if (dy === 4) col = isWarmMid ? HOT[1] : ramp[1];
          else col = ramp[0];
          // Extra glowing red edge when heat front passes directly
          if (heat > 0.55 && (dy === 4 || dy === 5)) col = HOT[3];
          if (heat > 0.78 && dy === 2) col = HOT[5];
          // Crisp end-cap bevels
          if (x === 6) col = ramp[2];
          px(x, y0 + dy, col);
        }
      }
      // Subtle shiny copper heat sparkle dots riding the thermal front
      const fx = Math.round(Math.min(52, Math.max(12, heatFront - 2)));
      if (f < 42) {
        sparks.push([fx, 23, FL[3]]);
        sparks.push([fx - 2, 24, FL[2]]);
        sparks.push([fx, 26, W]);
      }
    }, K);

    // 4 evenly spaced white wax balls hanging below the copper rod
    const beads = [22, 31, 40, 49];
    const triggers = [8, 17, 26, 35]; // staggered left -> right!
    for (let i = 0; i < 4; i++) {
      const bx = beads[i];
      const d = (f - triggers[i] + 48) % 48;
      let shakeX = 0, dropY = 0, warm = 0, hide = false;
      if (d >= 0 && d < 5) {
        // Shiver/wobble as wax softens from approaching heat
        shakeX = (d % 2 === 0 ? 1 : -1) * (d < 3 ? 1 : 0);
        warm = 1;
      } else if (d >= 5 && d < 13) {
        // Drops smoothly ("ぽとりと揺れ")!
        const dt = d - 5;
        dropY = Math.min(25, Math.round(dt * dt * 0.48));
        warm = dt < 4 ? 1 : 0;
        if (dropY >= 24) hide = true;
      } else if (d >= 13 && d < 40) {
        // Tiny residual wax stub remains hanging, waiting for loop reset cleanly
        hide = true;
      }
      // Always keep a cute tiny warm melted wax nub stuck right beneath the rod
      part(() => {
        rect(bx - 1, 31, 3, 2, warm ? WAX_H[1] : WAX[2]);
        px(bx, 31, warm ? WAX_H[2] : WAX[4]);
      }, K);

      if (!hide) {
        const cy = 34.5 + dropY;
        const cx = bx + shakeX;
        // Soft glossy falling wax ball
        part(() => {
          // Tear-stretch slightly when falling fast
          const ry = dropY > 2 ? 3.5 : 2.9;
          const rx = dropY > 2 ? 2.5 : 2.9;
          ell(cx, cy, rx, ry, (x, y, u, v, d2) => {
            if (warm && v < -0.2) return WAX_H[1];
            const lit = -0.45 * u - 0.55 * v + 0.55 * Math.sqrt(Math.max(0, 1 - d2));
            if (lit > 0.72) return WAX[4];
            if (lit > 0.42) return WAX[3];
            if (lit > 0.12) return WAX[2];
            if (lit > -0.18) return WAX[1];
            return WAX[0];
          });
          px(cx - 1, cy - 1, W);
        }, K);
      }
      // Tiny splat gleam when bead hits ground level!
      if (d >= 12 && d <= 15) {
        const sy = 56;
        sparks.push([bx - 3, sy - 1, WAX[3]], [bx + 3, sy - 1, WAX[3]], [bx, sy - 2, W]);
      }
    }

    // Small heat-arrow shimmer wisps flowing gently rightward above the rod
    for (let k = 0; k < 3; k++) {
      const wx = 14 + ((f * 1.4 + k * 15) % 40);
      const wy = 20 + Math.round(Math.sin(wx * 0.35 + ph) * 1.3);
      if (wx > 14 && wx < 52) {
        sparks.push([Math.round(wx), wy, FL[2]]);
        sparks.push([Math.round(wx) - 1, wy + 1, FL[1]]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); sparks.length = 0; cur = main;
    scene(f);
    for (const s of sparks) {
      if (s[0] > 1 && s[1] > 1 && s[0] < S - 2 && s[1] < S - 2) main[s[1] * S + s[0]] = s[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heat_conduction_wax_rod_16bit;
},
function(){
const street_chestnut_roaster_16bit = (() => {
  // 焼き栗鍋を混ぜる冬の屋台おじさん 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const mist = [];
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#21141e");
  const W = rgb("#ffffff");
  const CAP = ["#262a38", "#3e455c", "#5c6685", "#818eb0", "#abb6d4"].map(rgb);
  const SKIN = ["#a85c42", "#d18464", "#f0ae8d", "#ffd4ba", "#ffe8d9"].map(rgb);
  const CHEEK = rgb("#eb7d7a");
  const HAIR = ["#3d302e", "#5e4c46", "#877168"].map(rgb);
  const COAT = ["#1f2636", "#313b52", "#475573", "#647599"].map(rgb);
  const SCARF = ["#610e1c", "#9e1c2b", "#d43339", "#f55f56", "#ff968a"].map(rgb);
  const IRON = ["#18161f", "#2b2836", "#423e52", "#625d78", "#8e88a6"].map(rgb);
  const NUT = ["#3d1b0c", "#6b3116", "#994c1f", "#c9702c", "#f0a24f", "#ffd480"].map(rgb);
  const WOOD = ["#3b2011", "#63381e", "#8f542d", "#ba7743", "#dea062"].map(rgb);
  const EMBER = ["#cc291f", "#f76d22", "#ffd04d"].map(rgb);
  const SPAT = ["#5c6678", "#8e9cb2", "#c8d5e8", "#f0f7ff"].map(rgb);
  const MIST_C = rgb("#f5f7ff");
  const MIST_OUT = rgb("#9389ad");
  const AROMA = rgb("#ffe378");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (r <= 0) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
      const sx = Math.round(x + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([sx, Math.round(y - k)]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k)]);
    }
  }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t >= 9) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][t];
    glints.push([x, y, W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? AROMA : W;
      glints.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.65);
    const stir = Math.sin(ph * 2);
    const stirLift = Math.cos(ph * 2);
    const scarfWag = Math.round(Math.sin(ph * 2 - 0.5) * 1.8);
    const blink = (f >= 20 && f <= 23);

    // Vendor body torso standing behind pan (left-center)
    part(() => {
      // Winter navy wool coat torso & shoulders
      poly([[8, 52 + bob], [10, 34 + bob], [18, 30 + bob], [31, 30 + bob], [36, 36 + bob], [38, 52 + bob]], (x, y) => {
        if (x < 14) return COAT[3];
        if (x < 21) return COAT[2];
        if (x > 33) return COAT[0];
        return COAT[1];
      });
      // Cozy apron strap & pocket glint
      rect(14, 38 + bob, 16, 12, (x, y) => (x === 14 ? COAT[0] : (x < 22 ? COAT[2] : COAT[1])));
      rect(18, 35 + bob, 2, 5, SCARF[2]);
    }, K);

    // Warm cheerful vendor head + flat cap + red scarf!
    part(() => {
      const hx = 23, hy = 22 + bob;
      // Round ears peeking gently
      ell(hx - 9, hy + 1, 2.2, 2.8, SKIN[1]);
      ell(hx + 9, hy + 1, 2.2, 2.8, SKIN[0]);
      // Sideburn hair tufts under flat cap
      rect(hx - 9, hy - 3, 2, 5, HAIR[1]);
      rect(hx + 7, hy - 3, 2, 5, HAIR[0]);
      // Warm round face
      ell(hx, hy, 9.2, 8.6, (x, y, u, v, d) => {
        const l = -0.4 * u - 0.45 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.72) return SKIN[4];
        if (l > 0.45) return SKIN[3];
        if (l > 0.12) return SKIN[2];
        return SKIN[1];
      });
      // Cozy rosy winter cheeks
      ell(hx - 5.2, hy + 2.2, 2.1, 1.4, CHEEK);
      ell(hx + 5.2, hy + 2.2, 2.1, 1.4, CHEEK);
      // Warm gentle nose
      ell(hx + 0.5, hy + 1.0, 1.8, 1.5, SKIN[1]);
      px(hx, hy + 0.4, SKIN[4]);
      // Friendly eyes (happy blinking arcs!)
      if (blink) {
        px(hx - 4, hy - 1, K); px(hx - 3, hy - 2, K); px(hx - 2, hy - 1, K);
        px(hx + 2, hy - 1, K); px(hx + 3, hy - 2, K); px(hx + 4, hy - 1, K);
      } else {
        rect(hx - 4, hy - 2, 2, 3, K); px(hx - 4, hy - 2, W);
        rect(hx + 2, hy - 2, 2, 3, K); px(hx + 2, hy - 2, W);
      }
      // Expressive bushy eyebrows
      rect(hx - 5, hy - 5, 3, 1, HAIR[1]);
      rect(hx + 2, hy - 5, 3, 1, HAIR[0]);
      // Charming thick mustache & warm smile
      poly([[hx - 4, hy + 3.8], [hx + 4.5, hy + 3.8], [hx + 5.5, hy + 5.5], [hx + 1, hy + 5], [hx - 5, hy + 5.5]], (x, y) => y < hy + 4.5 ? HAIR[2] : HAIR[1]);
      px(hx - 1, hy + 6, K); px(hx, hy + 6, K); px(hx + 1, hy + 6, K);
    }, K);

    // Classic woolen flat cap (hunting hat) perched jauntily
    part(() => {
      const cx = 23, cy = 12 + bob;
      // Curved tweed crown sloping neatly forward
      poly([[cx - 10, cy + 3], [cx - 9, cy - 3], [cx + 2, cy - 5], [cx + 12, cy - 1], [cx + 12, cy + 3]], (x, y) => {
        const tweed = ((x + y) % 3 === 0) ? -1 : 0;
        if (y < cy - 2) return CAP[4 + tweed];
        if (y < cy + 1) return CAP[3 + tweed];
        return CAP[2 + tweed];
      });
      // Iconic projecting curved visor brim shading eyes slightly
      poly([[cx - 8, cy + 2], [cx + 13, cy + 2], [cx + 15, cy + 4.5], [cx + 10, cy + 5.5], [cx - 6, cy + 4]], (x, y) => {
        if (y <= cy + 3) return CAP[2];
        return CAP[0];
      });
      // Soft top sheen ridge
      seg(cx - 6, cy - 2, cx + 6, cy - 2, CAP[4]);
    }, K);

    // Bright crimson red winter scarf wrapped snugly around neck with fluttering tail!
    part(() => {
      const sy = 31 + bob;
      // Fluttering scarf tail on the left swaying in winter breeze
      poly([
        [9 + scarfWag, sy + 9], [14 + scarfWag, sy + 9],
        [17, sy + 2], [11, sy + 1]
      ], (x, y) => {
        if (y > sy + 7 && x % 2 === 0) return SCARF[4]; // cute tiny fringe tassels
        if (x < 13 + scarfWag * 0.5) return SCARF[3];
        return SCARF[1];
      });
      // Neck wrap loop with cozy soft rib lines
      poly([[11, sy - 2], [33, sy - 2], [34, sy + 5], [10, sy + 5]], (x, y) => {
        if (y <= sy - 1) return SCARF[3];
        if (y >= sy + 4) return SCARF[0];
        if ((x + y) % 6 === 0) return SCARF[1];
        return x < 24 ? SCARF[3] : SCARF[2];
      });
      // Knotted scarf bulge highlight
      ell(15, sy + 2, 3.2, 3.0, (x, y, u, v) => u + v < 0 ? SCARF[4] : SCARF[2]);
    }, K);

    // Compact wooden street-stall counter base + glowing charcoal ember rim
    part(() => {
      poly([[9, 49], [59, 49], [57, 60], [11, 60]], (x, y) => {
        if (y === 49) return WOOD[4];
        if (y >= 58) return WOOD[0];
        if ((y === 53 || y === 56) && x > 11 && x < 57) return WOOD[1];
        return x < 30 ? WOOD[3] : WOOD[2];
      });
      // Subtle ember grate glowing warmly under the iron chestnut pan!
      rect(31, 52, 18, 4, (x, y) => {
        const glow = ((x + Math.floor(f / 3)) % 4);
        if (glow === 0) return EMBER[2];
        if (glow === 1 || glow === 2) return EMBER[1];
        return EMBER[0];
      });
      // Small wooden cart bar detail
      rect(11, 51, 3, 8, WOOD[1]);
      rect(54, 51, 3, 8, WOOD[0]);
    }, K);

    // Iconic wide round cast-iron chestnut roasting pan (right-center foreground)
    part(() => {
      const px0 = 40, py0 = 44;
      // Outer deep iron bowl walls
      ell(px0, py0 + 2.5, 19.5, 9.2, (x, y, u, v) => {
        if (v < -0.1) return IRON[1];
        if (u < -0.3) return IRON[3];
        if (u < 0.35) return IRON[2];
        return IRON[0];
      });
      // Thick beveled cast-iron lip rim
      ell(px0, py0 - 1.5, 19.2, 8.2, (x, y, u, v, d) => {
        if (d < 0.72) return IRON[0];
        const l = -0.45 * u - 0.55 * v;
        if (l > 0.45) return IRON[4];
        if (l > 0.1) return IRON[3];
        if (l > -0.25) return IRON[2];
        return IRON[1];
      });
      // Side iron loop handles
      rect(19, 43, 3, 3, IRON[3]); px(19, 43, IRON[4]);
      rect(58, 43, 3, 3, IRON[1]); px(59, 43, IRON[2]);

      // Plump mound of glossy roasted chestnuts inside the pan!
      ell(px0, py0 - 1.2, 16.0, 6.2, NUT[0]);
      const nuts = [
        [-11, 0], [-6, -2], [-1, 1], [5, -1], [10, 0],
        [-8, 2], [-3, 3], [3, 2], [8, 2], [-4, -3], [2, -3], [7, -3],
        [0, 0], [-12, -1], [12, -1]
      ];
      for (let i = 0; i < nuts.length; i++) {
        const shiftX = (i % 3 === 0) ? Math.round(stir * 1.1) : 0;
        const shiftY = (i % 2 === 0 && Math.abs(stir) > 0.4) ? -1 : 0;
        const nx = px0 + nuts[i][0] + shiftX;
        const ny = py0 - 1.0 + nuts[i][1] + shiftY;
        ell(nx, ny, 2.7, 2.2, (x, y, u, v) => {
          if (u + v < -0.55) return NUT[4];
          if (u + v < -0.1) return NUT[3];
          if (v > 0.45) return NUT[0];
          return NUT[2];
        });
        // Glossy roasted highlight & warm split golden peek on a few chestnuts
        px(nx - 1, ny - 1, i % 3 === 0 ? NUT[5] : NUT[4]);
        if (i === 2 || i === 5 || i === 10) px(nx + 1, ny, NUT[5]);
      }
    }, K);

    // Vendor arm + hand holding flat spatula actively stirring the chestnuts!
    part(() => {
      const tipX = 41 + stir * 7.5;
      const tipY = 43 + stirLift * 1.6;
      const handX = 29 + stir * 3.0;
      const handY = 39 + bob + stirLift * 1.1;

      // Wooden handle & shiny metal spatula blade angled into the chestnuts
      seg(handX - 2, handY - 1, handX + 5, handY + 2, WOOD[3], 1.1);
      seg(handX + 4, handY + 1.5, tipX, tipY, SPAT[2], 1.0);
      // Wide flat angled steel spatula scoop blade peeking out of chestnuts
      poly([[tipX - 3, tipY - 1], [tipX + 3, tipY - 1], [tipX + 4, tipY + 2], [tipX - 2, tipY + 2]], (x, y) => {
        if (y <= tipY - 1) return SPAT[3];
        if (x > tipX + 1) return SPAT[0];
        return SPAT[2];
      });
      // Cozy sleeve extending from shoulder
      seg(19, 36 + bob, handX - 2, handY, COAT[2], 3.1);
      seg(19, 35 + bob, handX - 2, handY - 1, COAT[3], 1.2);
      // Warm mitten/hand gripping handle
      ell(handX, handY, 3.0, 2.7, (x, y, u, v) => u + v < -0.2 ? SKIN[3] : SKIN[2]);
    }, K);

    // Soft puffy white steam rising steadily from the sizzling pan!
    steam(33, 35, 22, f, 0);
    steam(42, 33, 25, f, 2);
    steam(50, 35, 20, f, 4);

    // Cozy golden aroma sparkles floating gently above the roasted chestnuts!
    twinkle(f, 6, 36, 26);
    twinkle(f, 22, 51, 28);
    twinkle(f, 36, 44, 18);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; glints.length = 0; cur = main;
    scene(f);
    const out = main.slice();
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = MIST_OUT;
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = MIST_C;
    for (const g of glints) if (inner(g[0], g[1])) out[g[1] * S + g[0]] = g[2];
    screen.set(out);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_chestnut_roaster_16bit;
},
function(){
const tin_acrobat_wheel_toy_16bit = (() => {
  // 鉄輪の中で回るブリキの曲芸車 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const sparks = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#21121d");
  const W = rgb("#ffffff");
  const RED = ["#590d1b", "#8f1628", "#c92a31", "#ed5347", "#ff8d78", "#ffd4c9"].map(rgb);
  const BRASS = ["#613a0c", "#9e6619", "#d9a032", "#f7d463", "#fff5b8"].map(rgb);
  const YEL = ["#6e4308", "#a86d0e", "#e0a51d", "#ffd542", "#fff29c"].map(rgb);
  const WIN = ["#3b6e9e", "#6da6d6", "#b5dff7", "#f2fbff"].map(rgb);
  const TIRE = ["#191822", "#2f2c3d", "#4a455e"].map(rgb);
  const HUB = ["#b0b7c7", "#f0f4fa"].map(rgb);
  const IN_RED = rgb("#470b16");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t >= 7) return;
    const r = [0, 1, 2, 2, 1, 1, 0][t];
    sparks.push([Math.round(x), Math.round(y), W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      sparks.push([Math.round(x) - k, Math.round(y), c], [Math.round(x) + k, Math.round(y), c]);
      sparks.push([Math.round(x), Math.round(y) - k, c], [Math.round(x), Math.round(y) + k, c]);
    }
  }

  // Inverse-mapped rotated pixel sprite for crisp gap-free yellow tin car inside the ring!
  function drawTinCar(carX, carY, ang, wheelRot) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    part(() => {
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -14; dx <= 14; dx++) {
          // Local car coordinates: +lx = front of car, +ly = downward toward tires
          const lx = dx * ca - dy * sa;
          const ly = dx * sa + dy * ca;
          const wx = carX + dx, wy = carY + dy;

          // Wheels (two circular rubber tires hugging inner track at ly = 3.5)
          const w1x = lx + 5.6, w1y = ly - 3.6;
          const w2x = lx - 5.6, w2y = ly - 3.6;
          const d1 = w1x * w1x + w1y * w1y;
          const d2 = w2x * w2x + w2y * w2y;
          if (d1 <= 8.5 || d2 <= 8.5) {
            const d = d1 <= 8.5 ? d1 : d2;
            const ox = d1 <= 8.5 ? w1x : w2x;
            const oy = d1 <= 8.5 ? w1y : w2y;
            if (d < 2.2) px(wx, wy, Math.sin(Math.atan2(oy, ox) + wheelRot) > 0 ? HUB[1] : HUB[0]);
            else px(wx, wy, oy < -0.5 ? TIRE[2] : oy < 1.2 ? TIRE[1] : TIRE[0]);
            continue;
          }

          // Headlight on nose (+lx)
          if (lx >= 9.6 && lx <= 11.4 && ly >= -1.8 && ly <= 0.4) {
            px(wx, wy, ly < -0.7 ? W : BRASS[3]);
            continue;
          }
          // Tiny chrome bumpers
          if ((lx >= 10.0 && lx <= 11.6 && ly >= 1.2 && ly <= 2.6) || (lx <= -10.0 && lx >= -11.4 && ly >= 1.2 && ly <= 2.6)) {
            px(wx, wy, HUB[1]);
            continue;
          }
          // Rounded vintage cabin roof (slightly taller & clearer!)
          const inCab = lx >= -7.2 && lx <= 4.0 && ly >= -8.6 && ly <= -2.0 &&
            !(lx < -5.2 && ly < -6.6) && !(lx > 2.2 && ly < -6.6);
          if (inCab) {
            // Side sky-blue glass windows
            if (ly >= -7.2 && ly <= -2.6 && ((lx >= -5.4 && lx <= -1.2) || (lx >= 0.0 && lx <= 3.0))) {
              if (lx + ly < -6.2 || (lx >= 0 && lx + ly < -3.2)) px(wx, wy, WIN[3]);
              else if (ly < -4.6) px(wx, wy, WIN[2]);
              else px(wx, wy, WIN[1]);
              continue;
            }
            if (ly < -7.4) px(wx, wy, YEL[4]);
            else if (ly < -4.8) px(wx, wy, YEL[3]);
            else px(wx, wy, YEL[2]);
            continue;
          }

          // Main lower rounded yellow tinplate body
          const inBody = lx >= -10.2 && lx <= 10.4 && ly >= -2.5 && ly <= 3.2 &&
            !(lx > 8.2 && ly < -1.0) && !(lx < -8.8 && ly < -1.0);
          if (inBody) {
            // Classic tin stripe trim along mid-body
            if (ly >= 0.2 && ly <= 1.2) {
              px(wx, wy, lx > 0 ? RED[3] : RED[2]);
              continue;
            }
            if (ly < -1.2) px(wx, wy, YEL[4]);
            else if (ly < 0.3) px(wx, wy, YEL[3]);
            else if (ly < 2.2) px(wx, wy, YEL[2]);
            else px(wx, wy, YEL[0]);
          }
        }
      }
    }, K);
  }

  function scene(f) {
    const cx = 34, cy = 34;
    const ph = (f / 48) * Math.PI * 2;
    // Gear ring rolls counter-clockwise while car surges forward on the bottom-right track!
    const ringRot = ph; // 1 full clean revolution over 48 frames (12 teeth repeat seamlessly)
    const carAngle = Math.PI * 0.5 + Math.sin(ph * 2) * 0.55; // dynamic climbing swing along bottom inside!

    // Back inner curved shadow track & big red rotating toothed gear ring
    part(() => {
      const teeth = 12;
      for (let y = 5; y <= 63; y++) {
        for (let x = 5; x <= 63; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          const a = Math.atan2(dy, dx);
          // Outer rotating trapezoidal gear teeth
          const ta = (((a - ringRot) * teeth) / (Math.PI * 2) % 1 + 1) % 1;
          const isTooth = ta > 0.2 && ta < 0.72;
          const outerR = isTooth ? 27.6 : 24.4;
          const innerR = 18.0;
          if (r > outerR || r < innerR) continue;

          // Upper-left consistent metallic light on rotating ring!
          const nx = dx / (r || 1), ny = dy / (r || 1);
          const rimLit = -0.52 * nx - 0.58 * ny;

          // Inner brass-cream track rail groove where the tin car tires run
          if (r < 19.8) {
            if (r < 18.6) px(x, y, rimLit > 0.1 ? BRASS[1] : BRASS[0]);
            else px(x, y, rimLit > 0.35 ? BRASS[4] : rimLit > -0.1 ? BRASS[3] : BRASS[2]);
            continue;
          }

          // Tooth bevel shading
          if (r > 24.4) {
            if (rimLit > 0.45) px(x, y, RED[4]);
            else if (rimLit > 0.05) px(x, y, RED[3]);
            else if (rimLit > -0.4) px(x, y, RED[2]);
            else px(x, y, RED[0]);
            continue;
          }

          // Glossy concentric raised rib on ring body
          if (r >= 20.6 && r <= 23.6) {
            // Sweeping static specular highlight arcs on upper-left & lower-right
            const spec = (rimLit > 0.62 && r > 21.4 && r < 22.8);
            if (spec) px(x, y, RED[5]);
            else if (rimLit > 0.45) px(x, y, RED[4]);
            else if (rimLit > 0.05) px(x, y, RED[3]);
            else if (rimLit > -0.35) px(x, y, RED[2]);
            else px(x, y, RED[1]);
          } else {
            px(x, y, rimLit > 0.15 ? RED[1] : RED[0]);
          }
        }
      }

      // Vintage tinplate rivets rotating solidly around the red ring face!
      for (let i = 0; i < 12; i++) {
        const ra = ringRot + (i / 12) * Math.PI * 2;
        const rx = Math.round(cx + Math.cos(ra) * 22.1);
        const ry = Math.round(cy + Math.sin(ra) * 22.1);
        px(rx, ry, BRASS[3]);
        px(rx - 1, ry, IN_RED);
      }
    }, K);

    // Little dynamic motion speed arcs inside the ring behind the racing yellow car!
    for (let k = 1; k <= 3; k++) {
      const a0 = carAngle - 0.55 - k * 0.18;
      const rad = 11.5 + k * 2.0;
      const sx = cx + Math.cos(a0) * rad;
      const sy = cy + Math.sin(a0) * rad;
      sparks.push([Math.round(sx), Math.round(sy), k === 1 ? W : BRASS[3]]);
      sparks.push([Math.round(sx + Math.sin(a0)), Math.round(sy - Math.cos(a0)), BRASS[2]]);
    }

    // Yellow tin car racing energetically around the inner bottom track!
    const trackR = 12.1; // wheel bottom sits cleanly at ~trackR + 6.4 = 18.5
    const carX = cx + Math.cos(carAngle) * trackR;
    const carY = cy + Math.sin(carAngle) * trackR;
    // Car local +y points radially outward toward track contact (ang = carAngle - PI/2)
    drawTinCar(carX, carY, carAngle - Math.PI * 0.5, ph * 6);

    // Retro tin-toy specular glints
    twinkle(f, 8, 17, 17, RED[5]);
    twinkle(f, 26, Math.round(carX + 3), Math.round(carY - 3), YEL[4]);
    twinkle(f, 40, 49, 49, BRASS[4]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); sparks.length = 0; cur = main;
    scene(f);
    for (const s of sparks) {
      if (s[0] > 1 && s[1] > 1 && s[0] < S - 2 && s[1] < S - 2) main[s[1] * S + s[0]] = s[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_acrobat_wheel_toy_16bit;
},
function(){
const woven_coaster_stack_16bit = (() => {
  // 色違いが重なる布編みコースター 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const glints = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#211624");
  const W = rgb("#ffffff");
  const BLU = ["#162952", "#234480", "#3a69bd", "#6a99e0", "#a8cbff"].map(rgb);
  const ECR = ["#6e5a45", "#9c8366", "#c9b595", "#e8dcc4", "#fffaf0"].map(rgb);
  const RED = ["#591220", "#911e2e", "#cc353b", "#eb6159", "#ff9d8f"].map(rgb);
  const STITCH = rgb("#fff4df");
  const ST_BLU = rgb("#dceaff");
  const IN_B = rgb("#172647");
  const IN_E = rgb("#5e4b38");
  const IN_R = rgb("#591420");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function twinkle(f, at, x, y, col) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 2, 1, 1, 0, 0][t];
    glints.push([Math.round(x), Math.round(y), W]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      glints.push([Math.round(x) - k, Math.round(y), c], [Math.round(x) + k, Math.round(y), c]);
      glints.push([Math.round(x), Math.round(y) - k, c], [Math.round(x), Math.round(y) + k, c]);
    }
  }

  // Draw one chunky spiral-sewn cotton-rope coaster (3/4 view)
  function drawCoaster(cx, cy, rx, ry, thick, ramp, stitchCol, innerEdge, tilt = 0) {
    part(() => {
      // Side thickness cylindrical wall (braided thick cotton rope rim)
      for (let dy = thick; dy >= 0; dy--) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const u = (x - cx) / rx;
          if (Math.abs(u) > 1.0) continue;
          const yBot = Math.round(cy + dy + Math.sqrt(Math.max(0, 1 - u * u)) * ry + u * tilt);
          const braid = Math.sin(x * 1.1 + dy * 1.3);
          let col;
          if (dy === thick) col = ramp[0];
          else if (u < -0.35) col = braid > 0.2 ? ramp[3] : ramp[2];
          else if (u < 0.25) col = braid > 0.2 ? ramp[2] : ramp[1];
          else col = braid > 0.3 ? ramp[1] : ramp[0];
          // Crisp sewing whip-stitches binding the outer coil
          if (dy === Math.floor(thick * 0.5) && (Math.abs(x - cx) % 6 === 0)) col = stitchCol;
          px(x, yBot, col);
        }
      }
      // Top spiral-coiled cotton rope surface
      for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy - u * tilt) / ry;
          const d = Math.hypot(u, v);
          if (d > 1.0) continue;

          const ang = Math.atan2(v, u);
          // True Archimedean spiral parameter across 5 chunky rope coils!
          const spiral = d * 4.7 + ang / (Math.PI * 2);
          const frac = spiral - Math.floor(spiral); // 0..1 across width of one rope strand
          const ridge = Math.sin(frac * Math.PI); // 0 at groove seam, 1 at rounded rope crown
          const twist = Math.sin(ang * 22 + d * 14); // cotton yarn twist diagonal grain

          // Overall upper-left illumination across the round coaster
          const lit = -0.38 * u - 0.32 * v + ridge * 0.72 + twist * 0.08;
          let col;
          if (frac < 0.14 || frac > 0.92) col = ramp[0]; // crisp dark coil groove!
          else if (lit > 0.76) col = ramp[4];
          else if (lit > 0.52) col = ramp[3];
          else if (lit > 0.25) col = ramp[2];
          else col = ramp[1];

          // Iconic pale cotton zigzag stitches locking the spiral coils radially!
          const onGroove = frac < 0.19;
          const onSpoke = Math.abs(Math.sin(ang * 4)) < 0.12 && d > 0.24 && d < 0.94;
          if (onGroove && onSpoke) col = stitchCol;

          px(x, y, col);
        }
      }
      // Cute tucked rope-end tab peeking slightly on right rim!
      px(cx + rx - 1, cy + 1 + tilt, ramp[2]);
      px(cx + rx, cy + 2 + tilt, ramp[1]);
      px(cx + rx - 2, cy + 2 + tilt, stitchCol);
    }, K);
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    // Top red coaster floats lightly up and down with subtle gentle sway & tilt!
    const floatY = Math.round(Math.sin(ph) * 3.5);
    const floatX = Math.round(Math.cos(ph) * 1.2);
    const tilt = Math.sin(ph) * 0.85;

    // 1. Bottom coaster: rich cobalt/indigo blue braided rope
    drawCoaster(36, 46, 22, 9.2, 5, BLU, ST_BLU, IN_B, 0);

    // 2. Middle coaster: warm natural ecru/cream braided rope
    drawCoaster(31, 36, 22, 9.2, 5, ECR, STITCH, IN_E, 0);

    // Crisp subtle air-gap shadow crease on middle coaster beneath floating top coaster!
    const shadRx = Math.max(8, 17 - Math.round(Math.max(0, -floatY) * 1.4));
    for (let x = 31 - shadRx; x <= 31 + shadRx; x++) {
      const u = (x - 31) / shadRx;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 5.2);
      for (let y = 36 - Math.floor(dy * 0.6); y <= 36 + Math.floor(dy * 0.5); y++) {
        if ((x + y) % 2 === 0) px(x, y, ECR[1]);
      }
    }

    // 3. Top coaster: lively crimson red braided rope floating gracefully!
    drawCoaster(34 + floatX, 20 + floatY, 21.5, 9.0, 5, RED, STITCH, IN_R, tilt);

    // Airy lightness motion puffs / sparkle glints framing the floating top coaster
    twinkle(f, 10, 11, 22 + floatY, W);
    twinkle(f, 26, 56, 20 + floatY, RED[4]);
    twinkle(f, 38, 22, 14 + floatY, STITCH);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); glints.length = 0; cur = main;
    scene(f);
    for (const g of glints) {
      if (g[0] > 1 && g[1] > 1 && g[0] < S - 2 && g[1] < S - 2) main[g[1] * S + g[0]] = g[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return woven_coaster_stack_16bit;
},
function(){
const spinning_top_arena_16bit = (() => {
  // 木製対戦皿のコマ対決 12fps・48フレーム
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const fx = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#21141a");
  const W = rgb("#ffffff");
  const BOWL = ["#381e0f", "#5e361a", "#875229", "#b5773c", "#de9e59", "#f7cc88"].map(rgb);
  const FLOOR = ["#61361a", "#8c5328", "#b8753c", "#dc9b5c", "#f2c185"].map(rgb);
  const RED = ["#570c1b", "#961829", "#d42e33", "#f55f53", "#ffa494"].map(rgb);
  const BLU = ["#102352", "#1d4594", "#3472db", "#6dabff", "#d4eaff"].map(rgb);
  const GOLD = ["#8a540c", "#d6941f", "#ffe169"].map(rgb);
  const SILV = ["#5c6980", "#9db0cc", "#e6f0ff"].map(rgb);
  const PEG = ["#3b4152", "#8e99ad", "#ffffff"].map(rgb);
  const SPARK = ["#ff4a26", "#ff9e2b", "#ffed66", "#ffffff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function drawTop(tx, ty, ramp, stripe, f, phase) {
    const wobble = Math.sin(f * 1.9 + phase) * 0.6;
    part(() => {
      // Metal tip spinning beneath body
      px(tx, ty + 1, PEG[1]);
      px(tx, ty, PEG[2]);
      px(tx - 1, ty, PEG[0]);
      // Conical lacquered lower hull tapering cleanly to tip
      for (let dy = -6; dy <= -1; dy++) {
        const t = (dy + 6) / 5; // 0 wide shoulder, 1 narrow tip
        const hw = Math.max(1.0, (1 - t * 0.72) * 8.4);
        for (let x = Math.floor(tx - hw); x <= Math.ceil(tx + hw); x++) {
          const u = (x - tx) / hw;
          // High-speed horizontal spin highlight flicker!
          const dash = Math.sin(u * 4 + f * 2.1 + phase) > 0.6;
          if (dy === -5) {
            px(x, ty + dy, u < -0.2 ? stripe[2] : u < 0.35 ? stripe[1] : stripe[0]);
          } else if (dash && u > -0.6 && u < 0.25 && dy > -5) {
            px(x, ty + dy, ramp[4]);
          } else if (u < -0.28) {
            px(x, ty + dy, ramp[3]);
          } else if (u < 0.28) {
            px(x, ty + dy, ramp[2]);
          } else {
            px(x, ty + dy, ramp[0]);
          }
        }
      }
      // Wide glossy spinning top upper disc face
      ell(tx + wobble * 0.4, ty - 7.5, 8.6, 3.8, (x, y, u, v, d) => {
        if (d > 0.72 && d < 0.9) return stripe[v < 0 ? 2 : 1];
        if (d > 0.38 && d < 0.56) {
          const spinFlash = Math.sin(Math.atan2(v, u) * 2 + f * 2.6 + phase) > 0.35;
          return spinFlash ? W : stripe[1];
        }
        const l = -0.45 * u - 0.5 * v;
        if (l > 0.35) return ramp[4];
        if (l > 0.05) return ramp[3];
        if (l > -0.3) return ramp[2];
        return ramp[1];
      });
      // Upright turned wooden center knob handle
      const kx = tx + wobble * 0.6;
      ell(kx, ty - 11.2, 2.1, 3.4, (x, y, u, v) => {
        if (v < -0.4 && u < 0) return ramp[4];
        if (u < 0.1) return ramp[3];
        return ramp[0];
      });
      px(kx - 1, ty - 13, W);
    }, K);
    // Tiny speed motion blur ticks orbiting close around top shoulders
    const side = (f % 2 === 0) ? 1 : -1;
    fx.push([Math.round(tx - 9 * side), Math.round(ty - 8), W]);
    fx.push([Math.round(tx + 9 * side), Math.round(ty - 6), stripe[2]]);
  }

  function burst(cx, cy, age) {
    // Explosive jagged collision spark burst!
    const rays = [
      [0, -1], [0.7, -0.7], [1, -0.1], [0.7, 0.7],
      [-0.7, -0.7], [-1, 0], [-0.7, 0.6], [0.25, -0.95]
    ];
    for (let i = 0; i < rays.length; i++) {
      const len = 3 + age * 1.45 + (i % 2) * 1.5;
      const sx = cx + rays[i][0] * len;
      const sy = cy + rays[i][1] * len;
      const mx = cx + rays[i][0] * (len * 0.55);
      const my = cy + rays[i][1] * (len * 0.55);
      const col = age < 3 ? SPARK[3] : age < 5 ? SPARK[2] : age < 7 ? SPARK[1] : SPARK[0];
      fx.push([Math.round(sx), Math.round(sy), col]);
      if (age < 6) fx.push([Math.round(mx), Math.round(my), age < 3 ? SPARK[3] : SPARK[2]]);
    }
    if (age < 4) {
      for (let d = -2; d <= 2; d++) {
        fx.push([Math.round(cx + d), Math.round(cy), SPARK[3]]);
        fx.push([Math.round(cx), Math.round(cy + d), SPARK[3]]);
      }
    }
  }

  function scene(f) {
    const cx = 34, cy = 38;
    const ph = (f / 48) * Math.PI * 2;

    // 1. Shallow turned-wood battle arena bowl
    part(() => {
      // Curved underside wall of wooden bowl
      ell(cx, cy + 5.0, 27.5, 13.8, (x, y, u, v) => {
        if (v < -0.15) return BOWL[1];
        const ring = Math.sin(y * 1.35) * 0.14;
        const l = -0.52 * u - 0.18 * v + ring;
        if (l > 0.45) return BOWL[4];
        if (l > 0.12) return BOWL[3];
        if (l > -0.22) return BOWL[2];
        if (l > -0.52) return BOWL[1];
        return BOWL[0];
      });
      // Beveled thick wood rim lip
      ell(cx, cy, 27.5, 13.6, (x, y, u, v, d) => {
        if (d < 0.78) return BOWL[0];
        const l = -0.42 * u - 0.52 * v;
        if (l > 0.42) return BOWL[5];
        if (l > 0.12) return BOWL[4];
        if (l > -0.22) return BOWL[3];
        return BOWL[1];
      });
      // Shallow concave wooden arena floor with concentric battle rings!
      ell(cx, cy + 1.0, 24.4, 11.4, (x, y, u, v, d) => {
        const ring = Math.abs(d - 0.22) < 0.045 || Math.abs(d - 0.56) < 0.035;
        const grain = Math.sin(y * 1.6 + Math.sin(x * 0.12) * 1.5) * 0.12;
        if (ring) return FLOOR[0];
        const l = 0.28 * u + 0.35 * v + grain; // concave inner wall light catches bottom-right!
        if (v < -0.55) return FLOOR[0];
        if (v < -0.2) return FLOOR[1];
        if (l > 0.45) return FLOOR[4];
        if (l > 0.12) return FLOOR[3];
        return FLOOR[2];
      });
      // Center cross battle mark in arena
      px(cx, cy + 1, FLOOR[0]);
      px(cx - 2, cy + 1, FLOOR[0]); px(cx + 2, cy + 1, FLOOR[0]);
      px(cx, cy, FLOOR[0]); px(cx, cy + 2, FLOOR[0]);
    }, K);

    // 2. Orbit dynamics with 2 explosive clashes per 48-frame loop (at f=12 and f=36)!
    const cycle = (f % 24) / 24; // 0..1 per clash cycle
    // Orbiting angle sweeping briskly around bowl
    const ang = ph * 2 + 0.45;
    // Distance collapses smoothly down to clash point at cycle=0.5 (f=12, 36), then bounces sharply outward!
    let radX, radY;
    if (cycle < 0.5) {
      const k = 1 - cycle * 2;
      radX = 7.4 + k * 7.8;
      radY = 1.4 + k * 4.4;
    } else {
      const k = (cycle - 0.5) * 2;
      const bounce = Math.sin(Math.min(1, k * 1.2) * Math.PI * 0.5);
      radX = 7.4 + bounce * 8.4;
      radY = 1.4 + bounce * 4.6;
    }

    const rx = cx + Math.cos(ang) * radX;
    const ry = cy + 3.0 + Math.sin(ang) * radY;
    const bx = cx - Math.cos(ang) * radX;
    const by = cy + 3.0 - Math.sin(ang) * radY;

    // Ground contact shadow dots inside the shallow dish
    ell(rx, ry + 1, 5.2, 2.0, FLOOR[0]);
    ell(bx, by + 1, 5.2, 2.0, FLOOR[0]);

    // Orbit speed trail arcs skimming the wooden floor
    for (let k = 1; k <= 4; k++) {
      const ta = ang - k * 0.14;
      fx.push([Math.round(cx + Math.cos(ta) * radX), Math.round(cy + 3.0 + Math.sin(ta) * radY), k < 2 ? W : RED[3]]);
      fx.push([Math.round(cx - Math.cos(ta) * radX), Math.round(cy + 3.0 - Math.sin(ta) * radY), k < 2 ? W : BLU[3]]);
    }

    // Painter's order: back top first, front top second!
    if (ry < by) {
      drawTop(rx, ry, RED, GOLD, f, 0);
      drawTop(bx, by, BLU, SILV, f, 1.7);
    } else {
      drawTop(bx, by, BLU, SILV, f, 1.7);
      drawTop(rx, ry, RED, GOLD, f, 0);
    }

    // Explosive sparks on impact moments (f=12..19 and f=36..43)!
    const d1 = (f - 12 + 48) % 48;
    const d2 = (f - 36 + 48) % 48;
    if (d1 < 8) burst(cx, cy - 3, d1);
    if (d2 < 8) burst(cx, cy - 3, d2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); fx.length = 0; cur = main;
    scene(f);
    for (const s of fx) {
      if (s[0] > 1 && s[1] > 1 && s[0] < S - 2 && s[1] < S - 2) main[s[1] * S + s[0]] = s[2];
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinning_top_arena_16bit;
}
]);
