// Bản đồ thành phố 3D. Một thế giới, năm lối tô màu theo giao diện. Vẽ bằng three.js, mọi công trình dựng bằng khối cơ bản.
import * as T from '../vendor/three-0.188.0.min.js';
import { hash, cap } from './kingdom.js';

/* ---------- bảng màu theo giao diện ---------- */
const MAU = {
  dem: { sky: ['#070d19', '#22365c'], fog: '#101d33', hemi: ['#86a5dc', '#26344a', 1.75], sun: ['#b9ccff', 1.7, [-60, 80, 50]], sea: ['#0a1a30', '#17345a', '#4f7fb8'], land: '#28453f', land2: '#1d3531', sand: '#5b5a55', rock: '#3b475c', snow: '#a9bad6', road: '#141c2a', line: '#ffb066', tree: ['#2f6152', '#24493f'], wall: ['#8494b3', '#a3aec4', '#6b7c9e', '#b9a79a'], roof: ['#38506f', '#564a63', '#2f5a66'], glass: '#ffc26b', glow: 1, night: 1, c: { sales: '#ff6d4d', marketing: '#5fa0ff', taxes: '#4fcf9b', social: '#e27fc6' } },
  nang: { sky: ['#6cc0f2', '#e9f7ff'], fog: '#d4eefc', hemi: ['#ffffff', '#b8d48a', 1.9], sun: ['#fff0cf', 2.5, [50, 90, 40]], sea: ['#3fb3de', '#7fd8ee', '#ffffff'], land: '#a9cc88', land2: '#94bd76', sand: '#f6e3b0', rock: '#b9b4a6', snow: '#ffffff', road: '#8d97a3', line: '#ffffff', tree: ['#5a9c66', '#83b46a'], wall: ['#fffaf0', '#ffe9c7', '#ffffff', '#fbd9c5'], roof: ['#ef7f5a', '#4f9fd8', '#e9a93b'], glass: '#8fd0f0', glow: 0, c: { sales: '#ef5d43', marketing: '#2f86d6', taxes: '#2f9d63', social: '#c2559f' } },
  trinh: { sky: ['#2f6f7a', '#ffc27a'], fog: '#e8a873', hemi: ['#ffe6c4', '#7d8656', 2.1], sun: ['#ffbd73', 3.3, [-80, 50, 30]], sea: ['#175a66', '#3a939a', '#ffe0ac'], land: '#a3b05a', land2: '#8ea04c', sand: '#e0b878', rock: '#8a6a52', snow: '#ffe7cb', road: '#6d5a45', line: '#f3d9a6', tree: ['#4c6b34', '#2f5a3e'], wall: ['#f0d6a8', '#d9b27c', '#c9d0b4', '#e8c39a'], roof: ['#a2432b', '#2f6d6b', '#7a5230'], glass: '#ffd98a', glow: .45, c: { sales: '#c8452c', marketing: '#2c7f9c', taxes: '#5b8a2f', social: '#a5487a' } },
  gon: { sky: ['#f4f5f7', '#ffffff'], fog: '#f6f7f9', hemi: ['#ffffff', '#b9c2d0', 1.95], sun: ['#ffffff', 1.75, [80, 62, -20]], sea: ['#e3e7ec', '#eceff3', '#ffffff'], land: '#f3f4f6', land2: '#e9ebef', sand: '#ffffff', rock: '#d3d8df', snow: '#ffffff', road: '#cfd5dd', line: '#ffffff', tree: ['#d5dbe2', '#c4ccd6'], wall: ['#ffffff', '#f4f6f9', '#e9edf2', '#ffffff'], roof: ['#dfe4ea', '#cbd3dd', '#eef1f5'], glass: '#a9b6c6', glow: 0, clay: 1, c: { sales: '#1546e0', marketing: '#1546e0', taxes: '#1546e0', social: '#1546e0' } },
  sac: { sky: ['#5b21d6', '#ff8fb8'], fog: '#e583c0', hemi: ['#ffd9f4', '#6a3bd0', 1.7], sun: ['#ffe28a', 2.3, [70, 60, -40]], sea: ['#19b9d1', '#5fe3e0', '#ffffff'], land: '#ff9ccb', land2: '#f57fb8', sand: '#ffe58f', rock: '#8a5bf0', snow: '#fff3c4', road: '#6b2bd6', line: '#ffe14d', tree: ['#19c39b', '#ffcf3d'], wall: ['#fff6fb', '#ffd9ec', '#d7f7f3', '#fff0b8'], roof: ['#ff5b3a', '#5b34e6', '#12b5a6'], glass: '#7a4df5', glow: .15, c: { sales: '#ff4b2b', marketing: '#2947ff', taxes: '#00a878', social: '#e0218a' } },
};
const R = n => { let s = n >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296); };

/* ---------- hộp dựng hình ---------- */
class Kit {
  constructor(pal) { this.P = pal; this.v = []; this.c = []; this.gv = []; this.o = [0, 0, 0, 1, 0, 1]; this.col = new T.Color(); this.tint = 1; }
  at(x, y, z, r = 0, s = 1) { this.o = [x, y, z, Math.cos(r), Math.sin(r), s]; return this; }
  pt(p, a) { const [x, y, z, c, s, k] = this.o; a.push(x + (p[0] * c + p[2] * s) * k, y + p[1] * k, z + (-p[0] * s + p[2] * c) * k); }
  tri(a, b, c, col, glass) { if (glass) { this.pt(a, this.gv); this.pt(b, this.gv); this.pt(c, this.gv); return this; } this.pt(a, this.v); this.pt(b, this.v); this.pt(c, this.v); this.col.set(col); for (let i = 0; i < 3; i++) this.c.push(this.col.r, this.col.g, this.col.b); return this; }
  quad(a, b, c, d, col, g) { this.tri(a, b, c, col, g); return this.tri(a, c, d, col, g); }
  box(x, y, z, w, h, d, col, top) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], col); this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], col);
    this.quad([b, y, f], [b, y, e], [b, t, e], [b, t, f], col); this.quad([a, y, e], [a, y, f], [a, t, f], [a, t, e], col);
    this.quad([a, t, f], [b, t, f], [b, t, e], [a, t, e], top || col); return this;
  }
  roof(x, y, z, w, h, d, col, o = .25) { // mái dốc hai bên, sống mái theo z
    const a = x - w / 2 - o, b = x + w / 2 + o, e = z - d / 2 - o, f = z + d / 2 + o, t = y + h;
    this.quad([a, y, f], [x, t, f], [x, t, e], [a, y, e], col); this.quad([x, t, f], [b, y, f], [b, y, e], [x, t, e], col);
    this.tri([a, y, f], [b, y, f], [x, t, f], col); this.tri([b, y, e], [a, y, e], [x, t, e], col); return this;
  }
  tru(x, y, z, r, h, col, n = 10, r2 = r, top) { // trụ, nón, chóp
    const q = i => [Math.cos(i * 2 * Math.PI / n), Math.sin(i * 2 * Math.PI / n)];
    for (let i = 0; i < n; i++) {
      const [a, b] = q(i), [c, d] = q(i + 1), A = [x + a * r, y, z + b * r], B = [x + c * r, y, z + d * r], C = [x + c * r2, y + h, z + d * r2], D = [x + a * r2, y + h, z + b * r2];
      if (r2 > .01) { this.quad(B, A, D, C, col); this.tri(D, [x, y + h, z], C, top || col); } else this.tri(B, A, [x, y + h, z], col);
    } return this;
  }
  vom(x, y, z, r, col, n = 10) { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 6, b = (k + 1) * Math.PI / 6; this.tru(x, y + r * Math.sin(a), z, r * Math.cos(a), r * (Math.sin(b) - Math.sin(a)), col, n, k === 2 ? 0 : r * Math.cos(b)); } return this; }
  cua(x, y, z, w, h, d, tang, cot, cao = .5) { // cửa sổ bốn mặt
    const dy = h / tang, k = .03;
    for (let r = 0; r < tang; r++) for (let s = 0; s < 4; s++) {
      const L = s % 2 ? d : w, n = Math.max(1, Math.round(cot * L / Math.max(w, d)));
      for (let i = 0; i < n; i++) {
        const u = -L / 2 + (i + .5) * L / n, ww = L / n * .28, y0 = y + dy * (r + .5) - dy * cao / 2, y1 = y0 + dy * cao, f = (s < 2 ? 1 : -1), off = (s % 2 ? w : d) / 2 + k;
        const p = s % 2 ? (a, b) => [x + f * off, b, z - f * a] : (a, b) => [x + f * a, b, z + f * off];
        this.quad(p(u - ww, y0), p(u + ww, y0), p(u + ww, y1), p(u - ww, y1), 0, 1);
      }
    } return this;
  }
  geo(v, c) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
}

/* ---------- công trình ---------- */
// K: hộp dựng, m: { w tường, r mái, c màu khu, g vàng, d tối, n cây, h số ngẫu nhiên 0..1, l cấp 1..3 }
const cot = (K, x, z, n, gap, y, h, col) => { for (let i = 0; i < n; i++) K.tru(x + (i - (n - 1) / 2) * gap, y, z, .16, h, col, 6); };
const XAY = {
  // Thương Cảng
  cho: (K, m) => { K.box(0, 0, 0, 4.6, .16, 4.4, m.d); [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]].forEach(([x, z], i) => { K.box(x, .16, z, 1.5, .7, 1.1, m.w); [-.68, .68].forEach(a => K.box(x + a, .16, z, .08, 1.5, .08, m.d)); K.roof(x, 1.6, z, 1.7, .6, 1.4, i % 2 ? m.c : m.g); }); },
  kho: (K, m) => { for (let i = 0; i < m.l; i++) { const x = (i - (m.l - 1) / 2) * 1.9; K.box(x, 0, 0, 1.8, 1.9, 4.2, i % 2 ? m.w2 : m.w); K.roof(x, 1.9, 0, 1.8, 1, 4.2, m.r, .1); K.box(x, 0, 2.12, .9, 1.2, .06, m.c); } K.box(2.6, 0, 1.6, .7, .7, .7, m.g).box(2.6, .7, 1.6, .6, .6, .6, m.c); },
  dongho: (K, m) => { const h = 4 + m.l * 1.5; K.box(0, 0, 0, 2.6, 1.2, 2.6, m.w2); K.box(0, 1.2, 0, 1.7, h, 1.7, m.w).cua(0, 1.4, 0, 1.7, h - 1.6, 1.7, 3, 1); K.box(0, h + 1.2, 0, 2.1, .3, 2.1, m.c); for (const r of [0, 1, 2, 3]) { const s = Math.sin(r * Math.PI / 2), c = Math.cos(r * Math.PI / 2); K.box(s * .9, h - .1, c * .9, r % 2 ? .06 : 1, 1, r % 2 ? 1 : .06, m.g); } K.tru(0, h + 1.5, 0, 1.4, 2, m.r, 4, 0); },
  quan: (K, m) => { K.box(0, 0, 0, 3.8, 1.5, 3, m.w2).cua(0, .1, 0, 3.8, 1.4, 3, 1, 4); K.box(0, 1.5, 0, 4.1, 1.3 * m.l * .6 + .5, 3.3, m.w).cua(0, 1.6, 0, 4.1, 1.3 * m.l * .6 + .3, 3.3, m.l > 1 ? 2 : 1, 4); K.roof(0, 2 + 1.3 * m.l * .6, 0, 4.1, 1.6, 3.3, m.r); K.box(1.2, 2.6 + 1.3 * m.l * .6, -.6, .5, 1.6, .5, m.d); K.box(-2.3, 1.7, 1.2, .1, .9, 1, m.c); },
  cau: (K, m) => { K.box(0, 0, 0, 4.4, .3, 4.4, m.d); [-1.3, 1.3].forEach(x => { K.box(x, .3, 0, .4, 4.2 + m.l, .4, m.c); K.box(x, .3, 1.8, .3, 3, .3, m.c); }); K.box(0, 4.2 + m.l, .6, 3.2, .4, 6, m.c); K.box(0, 4.6 + m.l, -1, 1.2, .8, 1.2, m.w); K.box(0, 2.2, 3, .08, 2.2 + m.l, .08, m.d).box(0, 1.4, 3, 1.4, .8, .9, m.g); [[-1.2, -1.4, m.g], [.4, -1.5, m.r], [-.4, 1.2, m.w]].forEach(([x, z, c]) => K.box(x, .3, z, 1.4, .7, .8, c)); },
  daugia: (K, m) => { K.box(0, 0, 0, 4.8, .4, 4.2, m.w2); K.box(0, .4, -.3, 4, 2.4, 3, m.w).cua(0, .6, -.3, 4, 2, 3, 1, 4, .7); cot(K, 0, 1.6, 5, .95, .4, 2.4, m.w2); K.box(0, 2.8, .2, 4.6, .3, 4, m.c); K.roof(0, 3.1, .2, 4.4, 1 + m.l * .3, 3.8, m.r); },
  thuongquan: (K, m) => { const n = 2 + m.l; for (let i = 0; i < 3; i++) { const h = n * .9 + [.6, 0, 1.1][i]; K.box((i - 1) * 1.5, 0, 0, 1.46, h, 3, [m.w, m.c, m.w2][i]).cua((i - 1) * 1.5, .2, 0, 1.46, h - .3, 3, n, 2); K.roof((i - 1) * 1.5, h, 0, 1.46, 1.2, 3, m.r, .06); } },
  haidang: (K, m) => { const h = 5 + m.l * 1.3; K.tru(0, 0, 0, 2.2, .5, m.rock, 9, 1.9); for (let i = 0; i < 5; i++) K.tru(0, .5 + i * h / 5, 0, 1.15 - i * .1, h / 5, i % 2 ? m.c : m.w, 12, 1.05 - i * .1); K.tru(0, h + .5, 0, 1, .2, m.d, 12); K.tru(0, h + .7, 0, .5, .9, m.g, 8); K.tru(0, h + 1.6, 0, .85, .8, m.c, 12, 0); K.box(2, 0, 1.4, 1.5, 1, 1.3, m.w).roof(2, 1, 1.4, 1.5, .7, 1.3, m.r); },
  // Phố Đèn
  bien: (K, m) => { const h = 3.4 + m.l * 1.4; K.box(0, 0, -.4, 3.2, h, 2.6, m.w2).cua(0, .2, -.4, 3.2, h - .3, 2.6, 2 + m.l, 4); [-1.4, 1.4].forEach(x => K.box(x, h, .6, .14, 2.6, .14, m.d)); K.box(0, h + .7, .7, 4.4, 2.3, .2, m.d); K.box(-.9, h + .95, .84, 1.6, 1.8, .08, m.c).box(1.1, h + 1.7, .84, 1.6, .5, .08, m.g).box(1, h + 1.05, .84, 1.2, .35, .08, m.w); },
  dai: (K, m) => { const h = 7 + m.l * 1.6; K.box(0, 0, 0, 3, 1.2, 3, m.w).cua(0, .1, 0, 3, 1, 3, 1, 3); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { for (let i = 0; i < 5; i++) { const t = i / 5, w = 1.1 * (1 - t); K.box(a * w, 1.2 + t * h, b * w, .16, h / 5, .16, i % 2 ? m.w : m.c); } }); [.3, .55].forEach(t => K.box(0, 1.2 + h * t, 0, 2.3 * (1 - t) + .3, .14, 2.3 * (1 - t) + .3, m.d)); K.tru(0, 1.2 + h * .62, 0, .8, .5, m.w, 10, .5); K.box(0, h + .9, 0, .1, 1.6, .1, m.g); },
  rap: (K, m) => { K.box(0, 0, -.4, 4.4, 3 + m.l * .5, 3.4, m.w2); K.box(0, 0, 1.5, 3.4, 2.2, .6, m.d); K.box(0, 2.2, 1.8, 4, .5, 1.4, m.c); K.box(0, 2.75, 2.2, 3, .9, .2, m.g); K.box(1.7, 1, 1.6, .5, 4.4, .5, m.c).box(1.7, 5.4, 1.6, .7, .3, .7, m.g); K.vom(0, 3 + m.l * .5, -.6, 1.4, m.r); K.cua(0, .2, 1.5, 3.4, 1.8, .7, 1, 4, .6); },
  kinh: (K, m) => { const h = 6 + m.l * 2.2; K.box(0, 0, 0, 3.8, .8, 3.8, m.w2); K.box(-.4, .8, 0, 2.3, h, 2.3, m.w).cua(-.4, 1, 0, 2.3, h - .4, 2.3, 7 + m.l, 3, .62); K.box(1.1, .8, .5, 1.2, h * .6, 1.9, m.c).cua(1.1, 1, .5, 1.2, h * .6 - .4, 1.9, 5, 2, .6); K.box(-.4, h + .8, 0, 1.3, .5, 1.3, m.r); K.box(-.4, h + 1.3, 0, .1, 1.8, .1, m.g); },
  dudu: (K, m) => { K.box(0, 0, 0, 4.6, .3, 2.6, m.d); [-1, 1].forEach(s => { K.box(0, .3, s * .7, .3, 4.2, .2, m.w2); }); K.box(-2, .3, 1, .9, .8, .8, m.c).roof(-2, 1.1, 1, .9, .5, .8, m.g); },
  studio: (K, m) => { K.box(0, 0, 0, 4.4, 2, 3.6, m.w).cua(0, .1, 0, 4.4, 1.9, 3.6, 1, 3, .5); K.tru(-1, 2, 0, 1.5, 1 + m.l * .3, m.c, 12); K.box(1.3, 2, .4, 1.4, .9, 1.6, m.w2); K.box(1.3, 2.9, .4, .1, 1.2, .1, m.d); K.tru(1.3, 3.8, .4, .2, .5, m.g, 8, .8); K.box(0, .3, 1.84, 1.8, 1.2, .1, m.g); },
  xuong: (K, m) => { for (let i = 0; i < 3; i++) { K.box((i - 1) * 1.4, 0, 0, 1.4, 1.9, 3.8, m.w); K.quad([(i - 1) * 1.4 - .7, 1.9, 1.9], [(i - 1) * 1.4 + .7, 1.9, 1.9], [(i - 1) * 1.4 + .7, 2.9, 1.9], [(i - 1) * 1.4 - .7, 1.9, 1.9], m.r); K.quad([(i - 1) * 1.4 - .7, 1.9, 1.9], [(i - 1) * 1.4 + .7, 2.9, 1.9], [(i - 1) * 1.4 + .7, 2.9, -1.9], [(i - 1) * 1.4 - .7, 1.9, -1.9], m.r); K.quad([(i - 1) * 1.4 + .7, 1.9, 1.9], [(i - 1) * 1.4 + .7, 1.9, -1.9], [(i - 1) * 1.4 + .7, 2.9, -1.9], [(i - 1) * 1.4 + .7, 2.9, 1.9], m.w2); } K.cua(0, .2, 0, 4.2, 1.6, 3.8, 1, 5); [-1.4, 0].slice(0, m.l).forEach(x => K.tru(x, 0, -2.3, .36, 4.6 + m.l * .4, m.c, 8, .26)); },
  guong: (K, m) => { const h = 4 + m.l * 1.5; K.tru(0, 0, 0, 2.2, .5, m.w2, 14); for (let i = 0; i < 4; i++) { K.tru(0, .5 + i * h / 4, 0, 1.7 - i * .22, h / 4 - .16, m.w, 14); K.tru(0, .5 + (i + 1) * h / 4 - .16, 0, 1.85 - i * .22, .16, m.c, 14); } K.vom(0, h + .5, 0, .95, m.g); },
  // Phố Kho Bạc
  nganhang: (K, m) => { K.box(0, 0, 0, 5, .3, 4.4, m.w2).box(0, .3, 0, 4.7, .3, 4.1, m.w2); K.box(0, .6, -.4, 4, 2.6, 2.8, m.w).cua(0, .8, -.4, 4, 2.2, 2.8, 1, 4, .7); cot(K, 0, 1.5, 6, .76, .6, 2.6, m.w); K.box(0, 3.2, .1, 4.5, .35, 3.7, m.c); K.roof(0, 3.55, .1, 4.3, 1.1, 3.6, m.r, .1); if (m.l > 2) K.vom(0, 3.9, -.4, 1.2, m.g); },
  ketsat: (K, m) => { K.tru(0, 0, 0, 2.4, .5, m.w2, 16); K.tru(0, .5, 0, 2, 1.6 + m.l * .4, m.w, 16); K.vom(0, 2.1 + m.l * .4, 0, 2, m.c, 16); K.tru(0, 4 + m.l * .4, 0, .3, .9, m.g, 8, .1); K.box(0, .5, 1.95, 1.5, 1.7, .3, m.d); K.box(0, .9, 2.14, .9, .9, .1, m.g); },
  toaan: (K, m) => { K.box(0, 0, 0, 4.8, .5, 4, m.w2); K.box(0, .5, 0, 2.6, 2.6 + m.l * .4, 2.8, m.w); [-1.7, 1.7].forEach(x => K.box(x, .5, 0, 1.2, 1.9, 2.4, m.w2).cua(x, .6, 0, 1.2, 1.7, 2.4, 1, 3).box(x, 2.4, 0, 1.3, .2, 2.6, m.c)); cot(K, 0, 1.6, 4, .72, .5, 2.4 + m.l * .4, m.w); K.box(0, 2.9 + m.l * .4, .4, 2.9, .3, 3.2, m.c); K.tru(0, 3.2 + m.l * .4, 0, 1, .9, m.w, 12); K.vom(0, 4.1 + m.l * .4, 0, 1.05, m.g, 12); },
  luutru: (K, m) => { const n = 3 + m.l; for (let i = 0; i < n; i++) K.box((i % 2) * .16, i * .85, 0, 3.8 - i * .12, .8, 3 - i * .1, [m.w, m.c, m.w2][i % 3]); K.cua(.08, 0, 0, 3.9, n * .85, 3.1, n, 5, .4); K.box(0, n * .85, 0, 2, .3, 1.6, m.g); },
  thapbut: (K, m) => { const h = 6 + m.l * 1.6; K.box(0, 0, 0, 3.6, .4, 3.6, m.w2).box(0, .4, 0, 2.6, .5, 2.6, m.w); K.tru(0, .9, 0, 1.1, h, m.w, 4, .6); K.tru(0, h + .9, 0, .6, 1.1, m.g, 4, 0); K.box(0, 1.6, 0, 1.3, .3, 1.3, m.c); },
  buudien: (K, m) => { K.box(0, 0, 0, 4.2, 2, 3, m.c).cua(0, .1, 0, 4.2, 1.8, 3, 1, 5, .6); K.box(0, 2, 0, 4.5, .25, 3.3, m.w); K.box(0, 2.2, 0, 1.7, 1 + m.l * .6, 1.7, m.w).cua(0, 2.3, 0, 1.7, .9 + m.l * .5, 1.7, 1, 1); K.tru(0, 3.2 + m.l * .6, 0, 1.4, 1.2, m.r, 4, 0); K.box(1.9, 0, 2.1, .5, .9, .4, m.g); },
  congquan: (K, m) => { [-1.6, 1.6].forEach(x => { K.box(x, 0, 0, 1.3, 3.4 + m.l * .5, 2, m.w).cua(x, .3, 0, 1.3, 3, 2, 3, 2); K.tru(x, 3.4 + m.l * .5, 0, 1.1, 1.2, m.r, 4, 0); }); K.box(0, 2.3, 0, 2, .9, 1.6, m.c); K.box(0, 3.2, 0, 2, .25, 1.8, m.g); K.box(0, .7, 1.4, 1.8, .12, .12, m.c); },
  thapbac: (K, m) => { const n = 4 + m.l; let y = 0; for (let i = 0; i < n; i++) { const w = 3.8 - i * .42; K.box(0, y, 0, w, 1.15, w, i % 2 ? m.w2 : m.w).cua(0, y, 0, w, 1.15, w, 1, 4 - (i >> 1)); y += 1.15; K.box(0, y, 0, w + .2, .1, w + .2, m.c); y += .1; } K.tru(0, y, 0, .5, 1.6, m.g, 6, 0); },
  // Phố Bạn Hữu
  caphe: (K, m) => { K.box(-.6, 0, -.7, 3, 1.7, 2.4, m.w).cua(-.6, .1, -.7, 3, 1.5, 2.4, 1, 3, .6); K.box(-.6, 1.7, -.7, 3.3, .2, 2.7, m.c); if (m.l > 1) K.box(-.6, 1.9, -.9, 2.4, 1.3, 1.8, m.w2).cua(-.6, 1.9, -.9, 2.4, 1.2, 1.8, 1, 3).roof(-.6, 3.2, -.9, 2.4, .9, 1.8, m.r); [[-1.4, 1.5], [.4, 1.7], [1.8, .8]].forEach(([x, z], i) => { K.tru(x, 0, z, .4, .5, m.w2, 8); K.box(x, .5, z, .06, 1.1, .06, m.d); K.tru(x, 1.5, z, .85, .4, i % 2 ? m.g : m.c, 8, 0); }); },
  congvien: (K, m) => { K.tru(0, 0, 0, 2.7, .12, m.n, 18); K.tru(0, .12, 0, 1.3, .3, m.w2, 14, 1.3, m.sea); K.tru(0, .3, 0, .3, 1, m.w, 8); K.tru(0, 1.3, 0, .7, .15, m.w, 12); for (let i = 0; i < 4 + m.l * 2; i++) { const a = i * 2 * Math.PI / (4 + m.l * 2); K.tru(Math.cos(a) * 2.1, .1, Math.sin(a) * 2.1, .1, .5, m.d, 5); K.tru(Math.cos(a) * 2.1, .5, Math.sin(a) * 2.1, .5, 1.1, i % 3 ? m.n2 : m.c, 7, .1); } },
  nhahat: (K, m) => { for (let i = 0; i < 4; i++) K.tru(0, i * .35, -.3 * i, 2.6 - i * .5, .35, i % 2 ? m.w2 : m.w, 16); for (let i = 0; i < 2 + m.l; i++) { const s = 1 + i * .32; K.tri([-1.6 * s * .7, 1.2, .9 - i * .7], [1.6 * s * .7, 1.2, .9 - i * .7], [0, 2 + s * 1.7, .2 - i * .7], i % 2 ? m.c : m.w); K.tri([1.6 * s * .7, 1.2, .9 - i * .7], [-1.6 * s * .7, 1.2, .9 - i * .7], [0, 2 + s * 1.7, .2 - i * .7], i % 2 ? m.c : m.w); K.tri([0, 2 + s * 1.7, .2 - i * .7], [1.6 * s * .7, 1.2, .9 - i * .7], [0, 1.2, -1.4 - i * .3], m.w2); K.tri([-1.6 * s * .7, 1.2, .9 - i * .7], [0, 2 + s * 1.7, .2 - i * .7], [0, 1.2, -1.4 - i * .3], m.w2); } },
  thuvien: (K, m) => { K.box(0, 0, 0, 4.6, .3, 3.4, m.w2); const n = 6; for (let i = 0; i < n; i++) { const h = 2 + ((i * 7) % 5) * .35 + m.l * .4; K.box((i - 2.5) * .7, .3, 0, .64, h, 2.6, [m.c, m.w, m.g, m.r, m.w2, m.c][i]); K.box((i - 2.5) * .7, .3 + h * .7, 1.32, .5, .2, .04, m.w); } K.box(0, .3, 1.6, 1, 1.2, .2, m.d); },
  cauvong: (K, m) => { K.tru(0, 0, 0, 2.7, .1, m.sea, 18); for (let i = 0; i < 9; i++) { const t = i / 8 * Math.PI, x = -2.4 + i * .6, y = Math.sin(t) * (1.2 + m.l * .2); K.box(x, y * .7 + .1, 0, .66, .22, 1.4, m.w); [-.65, .65].forEach(z => K.box(x, y * .7 + .3, z, .1, .5, .1, m.c)); } [-.65, .65].forEach(z => K.tru(0, 1.1 + m.l * .15, z, .2, .6, m.g, 6)); },
  nhapho: (K, m) => { for (let i = 0; i < 4; i++) { const h = 1.6 + ((i * 3) % 4) * .35 + m.l * .4; K.box((i - 1.5) * 1.15, 0, 0, 1.12, h, 2.4, [m.w, m.c, m.w2, m.g][i]).cua((i - 1.5) * 1.15, .2, 0, 1.12, h - .3, 2.4, 2, 2); K.roof((i - 1.5) * 1.15, h, 0, 1.12, .8, 2.4, m.r, .05); } K.box(0, 0, 1.9, 4.6, .3, .3, m.n2); },
  khinhkhi: (K, m) => { K.tru(0, 0, 0, 2.6, .1, m.n, 16); for (let i = 0; i < m.l; i++) { const x = [0, -1.6, 1.5][i], z = [0, 1.1, 1.2][i], y = [3.2, 2.2, 2.6][i]; K.tru(x, y, z, .35, 1, m.c, 10, 1.1); K.vom(x, y + 1, z, 1.1, i % 2 ? m.g : m.c); K.box(x, y - .8, z, .4, .35, .4, m.d); [-.2, .2].forEach(a => K.box(x + a, y - .5, z, .03, .6, .03, m.d)); } K.box(-1.4, .1, -1.4, 1.2, .9, 1, m.w).roof(-1.4, 1, -1.4, 1.2, .6, 1, m.r); },
  coixay: (K, m) => { const h = 3.2 + m.l * .7; K.tru(0, 0, 0, 1.5, h, m.w, 8, .95); K.tru(0, h, 0, 1.15, 1, m.r, 8, 0); K.box(0, 0, 1.3, .7, 1.2, .3, m.d); K.tru(-2, 0, 1.4, .5, .5, m.g, 8).tru(-1.9, 0, .4, .5, .5, m.g, 8); K.cua(0, 1.6, 0, 1.6, 1, 1.6, 1, 1); },
};
export const KHU = { sales: ['cho', 'kho', 'dongho', 'quan', 'cau', 'daugia', 'thuongquan', 'haidang'], marketing: ['bien', 'dai', 'rap', 'kinh', 'dudu', 'studio', 'xuong', 'guong'], taxes: ['nganhang', 'ketsat', 'toaan', 'luutru', 'thapbut', 'buudien', 'congquan', 'thapbac'], social: ['caphe', 'congvien', 'nhahat', 'thuvien', 'cauvong', 'nhapho', 'khinhkhi', 'coixay'] };
const matOf = (P, s, h, l) => ({ w: P.wall[h % P.wall.length], w2: P.wall[(h >>> 3) % P.wall.length], r: l > 2 && !P.clay ? '#e2ab3c' : P.roof[(h >>> 5) % P.roof.length], c: P.c[s], g: P.clay ? '#c9d2de' : '#f0b83f', d: P.clay ? '#b4bfcc' : P.night ? '#222c40' : '#4c4a55', n: P.land2, n2: P.tree[0], rock: P.rock, sea: P.sea[1], l });
function lamNha(K, P, b, x, z, y = 0) {
  const h = hash(b.id), l = cap(b.best), k = XAY[b.k] ? b.k : KHU[b.s][b.o % 8]; K.at(x, y, z, [0, .5][h % 2] * Math.PI * (k === 'dudu' ? 0 : 1), 1.12); XAY[k](K, matOf(P, b.s, h, l));
  // Dân tới ở quanh công trình: cấp càng cao càng đông nhà
  const r = R(h), m = matOf(P, b.s, h >>> 2, 1), spots = [[-3.3, -3.3], [3.3, -3.3], [-3.3, 3.3], [3.3, 3.3], [0, -3.6], [3.6, 0], [-3.6, 0], [0, 3.6]];
  spots.slice(0, 2 + l * 2).forEach(([a, c], i) => { const w = .9 + r() * .5, q = .8 + r() * 1.1; K.at(x + a, y, z + c, r() > .5 ? 0 : Math.PI / 2); K.box(0, 0, 0, w, q, w, P.wall[(i + h) % P.wall.length]).cua(0, .1, 0, w, q - .1, w, 1, 2); K.roof(0, q, 0, w, .5, w, P.roof[(i + h) % P.roof.length], .08); });
}
export const CELL = 10, dirs = { sales: [1, 1], marketing: [1, -1], taxes: [-1, -1], social: [-1, 1] };
const ORDER = []; for (let s = 0; s < 14; s++) for (let i = 0; i <= s; i++) ORDER.push(i % 2 ? [i >> 1, s - (i >> 1)] : [s - (i >> 1), i >> 1]);
export const plot = (s, o) => { const [i, j] = ORDER[Math.min(o, ORDER.length - 1)], [a, b] = dirs[s]; return [a * (8.5 + i * CELL), b * (8.5 + j * CELL)]; };

/* ---------- lâu đài giữa thành ---------- */
function lauDai(K, P, lv) {
  const m = { w: P.wall[0], w2: P.wall[1], r: P.roof[0], g: P.clay ? '#1546e0' : '#f0b83f', d: P.clay ? '#b4bfcc' : '#4a3a35', c: P.c.sales }; K.at(0, 0, 0, Math.PI / 4);
  if (!lv) { K.tru(0, 0, 0, 1.6, 2, m.w2, 6, 0); K.tru(2.2, 0, .6, 1, 1.4, m.w, 5, 0); K.box(-1.8, 0, 1.4, .8, .2, .8, m.d); return 2; }
  K.box(0, 0, 0, 7 + lv * .3, .4, 7 + lv * .3, m.w2);
  if (lv < 3) { K.box(0, .4, 0, 3.6, 1.6 + lv * .6, 2.8, m.w).cua(0, .5, 0, 3.6, 1.4 + lv * .6, 2.8, lv, 4); K.roof(0, 2 + lv * .6, 0, 3.6, 1.7, 2.8, m.r); if (lv > 1) K.box(2.2, .4, 0, 1.4, 4.4, 1.4, m.w2).tru(2.2, 4.8, 0, 1.2, 1.5, m.r, 4, 0); return 5; }
  const t = 2.6, h = 3 + lv * .5; [[-t, -t], [t, -t], [-t, t], [t, t]].forEach(([x, z]) => { K.tru(x, .4, z, .85, h + 1, m.w, 10); K.tru(x, h + 1.4, z, 1.1, 1.8, m.r, 10, 0); K.box(x, h + 3.1, z, .05, .8, .05, m.d).box(x + .28, h + 3.5, z, .5, .3, .04, m.g); });
  [[0, -t, 5.2, .5], [0, t, 5.2, .5], [-t, 0, .5, 5.2], [t, 0, .5, 5.2]].forEach(([x, z, w, d]) => K.box(x, .4, z, w, h - .6, d, m.w2));
  K.box(0, .4, 0, 3.2, h + .6, 3.2, m.w).cua(0, .8, 0, 3.2, h, 3.2, 3, 3); K.box(0, h + 1, 0, 2.2, 1.8, 2.2, m.w).cua(0, h + 1.1, 0, 2.2, 1.6, 2.2, 1, 2); K.vom(0, h + 2.8, 0, 1.35, m.g, 14);
  if (lv > 4) { K.tru(0, h + 3.8, 0, .5, 2.4 + lv * .3, m.w, 8, .3); K.tru(0, h + 6.2 + lv * .3, 0, .55, 1.6, m.g, 8, 0); } return h + 8;
}

/* ---------- đảo ---------- */
const bo = [[2, 9, .4], [3, 7, 2.1], [5, 4, 4.4], [9, 2, 1.2]];
const coast = a => 104 + bo.reduce((s, [k, b, p]) => s + b * Math.sin(k * a + p), 0);
const nz = (x, z) => Math.sin(x * .11 + z * .07) * Math.cos(z * .13 - x * .05) + .5 * Math.sin(x * .27 - z * .21);
function cao(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), c = coast(a), e = c - r; if (e < 0) return Math.max(-3, e * .4);
  const nui = Math.max(0, 1 - Math.hypot(x + 52, z + 62) / 34) * 26 + Math.max(0, 1 - Math.hypot(x + 78, z + 30) / 24) * 17 + Math.max(0, 1 - Math.hypot(x - 70, z + 52) / 18) * 9;
  return Math.min(1, e / 7) * .02 + (r > 62 ? Math.max(0, nz(x, z)) * Math.min(1, (r - 62) / 14) * Math.min(1, e / 12) * 2.2 : 0) + (nui > 0 ? nui * (.72 + .28 * nz(x * 2.2, z * 2.2)) * Math.min(1, e / 14) : 0);
}
function dao(P) {
  const v = [], c = [], N = 120, M = 46, C = [P.land, P.land2, P.sand, P.rock, P.snow].map(x => new T.Color(x)), pt = (i, j) => { const a = i * 2 * Math.PI / N, t = j / M, r = t * (coast(a) + 5), jx = (hash(i % N + ':' + j) % 100 / 100 - .5) * 1.4 * (j > 20 && j < M - 2 ? 1 : 0), x = Math.cos(a) * r + jx, z = Math.sin(a) * r - jx; return [x, cao(x, z), z]; };
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = pt(i, j), b = pt(i + 1, j), d = pt(i, j + 1), e = pt(i + 1, j + 1);
    for (const t of [[a, b, e], [a, e, d]]) { const y = (t[0][1] + t[1][1] + t[2][1]) / 3, x = t[0][0], z = t[0][2], k = coast(Math.atan2(z, x)) - Math.hypot(x, z) < 6 && y < .6 ? C[2] : y > 15 ? C[4] : y > 4 ? C[3] : (hash(i + ',' + j) % 3 ? C[0] : C[1]); t.forEach(p => { v.push(...p); c.push(k.r, k.g, k.b); }); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
const GL = `float bo(float a){return 104.${bo.map(([k, b, p]) => `+${b.toFixed(1)}*sin(${k.toFixed(1)}*a+${p.toFixed(1)})`).join('')};}`;

/* ---------- cảnh ---------- */
export function mountCity(el, K0, o = {}) {
  const P = MAU[o.ui] || MAU.nang, mini = !!o.mini, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl; try { gl = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: false }); } catch { el.classList.add('khong3d'); return null; }
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, mini ? 1.5 : 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  el.append(gl.domElement); gl.domElement.setAttribute('aria-hidden', 'true');
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 2, 900); S.fog = new T.Fog(P.fog, 170, 430);
  const sky = new T.Mesh(new T.SphereGeometry(420, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(P.sky[0]) }, b: { value: new T.Color(P.sky[1]) } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.12,.42,h)),1.);\n#include <colorspace_fragment>\n}' })); S.add(sky);
  S.add(new T.HemisphereLight(P.hemi[0], P.hemi[1], P.hemi[2]));
  const sun = new T.DirectionalLight(P.sun[0], P.sun[1]); sun.castShadow = true; sun.shadow.mapSize.set(mini ? 1024 : 2048, mini ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .12; Object.assign(sun.shadow.camera, { near: 1, far: 420 }); S.add(sun, sun.target);
  const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), glass = new T.MeshLambertMaterial({ color: P.glow ? '#1a1f2c' : P.glass, emissive: P.glass, emissiveIntensity: P.glow ? .55 + P.glow * .55 : 0, side: T.DoubleSide }), solid = c => new T.MeshLambertMaterial({ color: c, flatShading: true });
  if (P.glow && P.glow < 1) glass.color.set(P.glass);
  const add = (g, m, cast = true) => { const x = new T.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; S.add(x); return x; };
  add(dao(P), mat, false);
  const seaM = new T.ShaderMaterial({ transparent: false, uniforms: { t: { value: 0 }, a: { value: new T.Color(P.sea[0]) }, b: { value: new T.Color(P.sea[1]) }, c: { value: new T.Color(P.sea[2]) }, f: { value: new T.Color(P.fog) } }, vertexShader: 'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 q=viewMatrix*p;d=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: `uniform float t;uniform vec3 a,b,c,f;varying vec3 w;varying float d;${GL}
    float n(vec2 p){return sin(p.x*.31+t*.6)*sin(p.y*.27-t*.5)+.5*sin(p.x*.63-p.y*.41+t);}
    void main(){float r=length(w.xz),k=r-bo(atan(w.z,w.x)),v=n(w.xz);vec3 q=mix(b,a,smoothstep(0.,46.,k+v*3.));
    float s=smoothstep(.72,1.,sin(k*.55-t*1.1+v*.7))*smoothstep(17.,1.,k);q=mix(q,c,s*.55);q=mix(q,c,smoothstep(1.32,1.45,n(w.xz*1.9))*.22);
    gl_FragColor=vec4(mix(q,f,smoothstep(170.,430.,d)),1.);\n#include <colorspace_fragment>\n}` });
  const sea = new T.Mesh(new T.PlaneGeometry(900, 900), seaM); sea.rotation.x = -Math.PI / 2; sea.position.y = -.35; S.add(sea);

  /* phố, đường, nhà */
  const st = new Kit(P), rd = new Kit(P), anim = [], moi = o.moi && K0.nha.find(b => b.id === o.moi); let ext = 13;
  const rect = (x, z, w, d, col, y = .06) => rd.at(0, 0, 0).quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], col);
  const cells = new Set(), at = {};
  K0.nha.forEach(b => { const [x, z] = plot(b.s, b.o); at[b.id] = [x, z]; ext = Math.max(ext, Math.abs(x) + 5, Math.abs(z) + 5); cells.add(x + ',' + z); });
  const E1 = Math.min(ext, 88); rect(0, 0, E1 * 2, 3, P.road); rect(0, 0, 3, E1 * 2, P.road, .061); for (let i = 7; i < E1; i += 3) for (const s of [-1, 1]) { rect(s * i, 0, 1.2, .16, P.line, .09); rect(0, s * i, .16, 1.2, P.line, .09); }
  rd.at(0, .02, 0).tru(0, 0, 0, 7.6, .1, P.road, 28).tru(0, .1, 0, 6.2, .06, P.wall[2], 28);
  K0.nha.forEach(b => { const [x, z] = at[b.id]; [[x, z - 5, CELL, 1.1], [x, z + 5, CELL, 1.1], [x - 5, z, 1.1, CELL], [x + 5, z, 1.1, CELL]].forEach(a => rect(...a, P.road, .05)); rect(x, z, 8.7, 8.7, P.clay ? '#ffffff' : P.land2, .045); });
  // chỗ đất kế tiếp của từng khu: móng và cọc rào
  const cn = { sales: 0, marketing: 0, taxes: 0, social: 0 }; K0.nha.forEach(b => cn[b.s]++);
  const next = Object.keys(cn).map(s => ({ s, p: plot(s, cn[s]) }));
  next.forEach(({ s, p: [x, z] }) => { rect(x, z, 7, 7, P.sand, .05); st.at(x, 0, z); [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(([a, b]) => st.box(a, 0, b, .22, 1.1, .22, P.c[s])); [[0, -3, 6, .1], [0, 3, 6, .1], [-3, 0, .1, 6], [3, 0, .1, 6]].forEach(([a, b, w, d]) => st.box(a, .7, b, w, .1, d, P.c[s])); st.box(-1, 0, 1, 1.6, .5, .8, P.wall[1]).box(1.3, 0, -.6, .9, .8, .9, P.roof[0]); });
  lauDai(st, P, K0.bac.i);
  K0.nha.forEach(b => { if (b !== moi) lamNha(st, P, b, ...at[b.id]); });
  for (let i = 0; i < Math.min(24, K0.tuong); i++) { const s = i % 2 ? 1 : -1, d = 9 + (i >> 2) * 5, [x, z] = i % 4 < 2 ? [s * d, 2.3] : [2.3, s * d]; st.at(x, 0, z).box(0, 0, 0, .8, .7, .8, P.wall[1]).tru(0, .7, 0, .22, .9, P.clay ? '#1546e0' : '#d9a441', 6, .3).tru(0, 1.6, 0, .2, .3, P.clay ? '#1546e0' : '#d9a441', 6); }
  add(st.geo(rd.v, rd.c), mat, false); add(st.geo(st.v, st.c), mat); if (st.gv.length) add(st.geo(st.gv), glass, false);
  // bánh xe đu quay, cánh cối xay, đèn biển
  const quay = b => {
    const k = XAY[b.k] ? b.k : KHU[b.s][b.o % 8], [x, z] = at[b.id], g = new T.Group(), l = cap(b.best), r = [0, .5][hash(b.id) % 2] * Math.PI, kk = new Kit(P); g.scale.setScalar(1.12);
    if (k === 'dudu') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const c = new T.Mesh(new T.BoxGeometry(.12, 2.9, .08), solid(P.wall[0])); c.position.set(Math.sin(a) * 1.45, Math.cos(a) * 1.45, 0); c.rotation.z = -a; g.add(c); const d = new T.Mesh(new T.BoxGeometry(.6, .5, .6), solid(i % 2 ? P.c[b.s] : '#f0b83f')); d.position.set(Math.sin(a) * 2.9, Math.cos(a) * 2.9, 0); g.add(d); } g.add(new T.Mesh(new T.TorusGeometry(2.9, .09, 6, 32), solid(P.c[b.s]))); g.position.set(x, 4.9, z); anim.push(t => (g.rotation.z = t * .25)); }
    else if (k === 'coixay') { for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.BoxGeometry(.55, 2.7, .06), solid(i % 2 ? P.wall[0] : P.c[b.s])); c.position.set(Math.sin(i * Math.PI / 2) * 1.4, Math.cos(i * Math.PI / 2) * 1.4, 0); c.rotation.z = -i * Math.PI / 2; g.add(c); } const h = 3.2 + l * .7; g.position.set(x + Math.sin(r) * 1.35, h * 1.05, z + Math.cos(r) * 1.35); g.rotation.y = r; anim.push(t => (g.rotation.z = t * .9)); }
    else if (k === 'haidang') { const c = new T.Mesh(new T.ConeGeometry(2.4, 26, 16, 1, true), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: P.night ? .16 : .08, side: T.DoubleSide, depthWrite: false })); c.rotation.z = Math.PI / 2; c.position.x = 13; g.add(c); g.position.set(x, (6.2 + l * 1.3) * 1.12, z); anim.push(t => (g.rotation.y = t * .6)); }
    else if (k === 'dai' || k === 'kinh') { const c = new T.Mesh(new T.SphereGeometry(.22, 8, 6), new T.MeshBasicMaterial({ color: '#ff4a3d' })); g.add(c); g.position.set(x + (k === 'kinh' ? -.4 : 0), ((k === 'dai' ? 9.5 + l * 1.6 : 9.2 + l * 2.2)) * 1.12, z); anim.push(t => (c.visible = t % 1.6 < .8)); }
    else if (k === 'xuong') return khoi(x, 5.6, z - 2.4, '#e9edf2', .5);
    else return; S.add(g); return g;
  };
  // khói: vài quả cầu nhỏ bay lên rồi tan
  const khoi = (x, y, z, col, op, n = 6, s = 1) => { const m = new T.MeshLambertMaterial({ color: col, transparent: true, opacity: op, flatShading: true, depthWrite: false }), im = new T.InstancedMesh(new T.IcosahedronGeometry(.6 * s, 0), m, n), M = new T.Matrix4(); im.frustumCulled = false; S.add(im); anim.push(t => { for (let i = 0; i < n; i++) { const q = (t * .16 + i / n) % 1, k = Math.sin(q * Math.PI) * (1 + q); M.makeScale(k, k, k).setPosition(x + Math.sin(i * 9 + t * .4) * .5 * q * s + q * 1.6 * s, y + q * 5 * s, z + Math.cos(i * 7) * .4 * q * s); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; }); return im; };
  K0.nha.forEach(b => b !== moi && quay(b));

  /* cây */
  const near = (x, z) => { for (const b of K0.nha) { const [a, c] = at[b.id]; if (Math.abs(a - x) < 5.6 && Math.abs(c - z) < 5.6) return 1; } return next.some(n => Math.abs(n.p[0] - x) < 5 && Math.abs(n.p[1] - z) < 5); };
  const rn = R(77), spots = [], base = mini ? 420 : 760; let guard = 0; while (spots.length < base && guard++ < base * 6) { const a = rn() * 6.283, r = 12 + Math.sqrt(rn()) * 88, x = Math.cos(a) * r, z = Math.sin(a) * r, y = cao(x, z); if (coast(a) - r < 7 || y > 13 || Math.abs(x) < 3 || Math.abs(z) < 3 || near(x, z)) continue; if (nz(x * 1.7, z * 1.7) < -.1 && r < 60) continue; spots.push([x, y, z, .8 + rn() * 1]); }
  // mỗi thẻ ôn trồng một cây dọc đại lộ và quanh các khu phố
  K0.nha.forEach(b => { const [x, z] = at[b.id]; [[-4, -1.7], [4, 1.7], [-1.7, 4], [1.7, -4]].forEach(([a, c]) => spots.push([x + a, 0, z + c, .5])); });
  for (let i = 0; i < Math.min(K0.the, 160); i++) { const s = i % 2 ? 1 : -1, d = 8.5 + ((i >> 2) % 27) * 2.6, off = 2.1 + (Math.floor(i / 108) * .9); if (d > E1) continue; spots.push(i % 4 < 2 ? [s * d, 0, (i % 8 < 4 ? 1 : -1) * off, .55] : [(i % 8 < 4 ? 1 : -1) * off, 0, s * d, .55]); }
  const tg = [new T.ConeGeometry(1, 2.6, 6), new T.IcosahedronGeometry(1.05, 0)], half = [[], []]; spots.forEach((s, i) => half[i % 3 ? 0 : 1].push(s)); const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), V2 = new T.Vector3();
  half.forEach((l, i) => { const im = new T.InstancedMesh(tg[i], solid(P.tree[i]), l.length), th = new T.InstancedMesh(new T.CylinderGeometry(.14, .18, .8, 5), solid(P.clay ? '#c4ccd6' : '#6b4a35'), l.length); l.forEach(([x, y, z, s], j) => { im.setMatrixAt(j, M4.compose(V.set(x, y + (i ? 1.5 : 1.9) * s, z), Q.setFromEuler(new T.Euler(0, j, 0)), V2.set(s, s, s))); th.setMatrixAt(j, M4.compose(V.set(x, y + .35 * s, z), Q, V2.set(s, s, s))); }); im.castShadow = true; im.receiveShadow = true; S.add(im, th); });

  /* người, xe, thuyền, mây */
  const swarm = (geo, col, n, step) => { if (!n) return; const im = new T.InstancedMesh(geo, col.isMaterial ? col : solid(col), n); im.castShadow = false; im.frustumCulled = false; S.add(im); const E = new T.Euler(); anim.push(t => { for (let i = 0; i < n; i++) { const [x, y, z, r, s = 1] = step(i, t); im.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, r, 0)), V2.set(s, s, s))); } im.instanceMatrix.needsUpdate = true; }); return im; };
  const nx = K0.so, carC = [P.c.sales, P.c.marketing, '#f0b83f'], run = (i, t, sp, off) => { const L = E1 * 2 - 4, q = ((t * sp + i * 37.7) % L) - L / 2, dir = i % 4; if (Math.abs(q) < 7.2) { const a = (q / 7.2) * Math.PI / 2, rr = 6.9; return dir < 2 ? [Math.sin(a) * rr * (dir ? -1 : 1), .3, Math.cos(a) * rr * (dir ? -1 : 1), a * 1 + (dir ? Math.PI : 0) + Math.PI / 2 - Math.PI / 2] : [Math.cos(a) * rr * (dir > 2 ? 1 : -1), .3, Math.sin(a) * rr * (dir > 2 ? -1 : 1), 0]; } return dir === 0 ? [q, .3, off, 0] : dir === 1 ? [-q, .3, -off, Math.PI] : dir === 2 ? [-off, .3, q, Math.PI / 2] : [off, .3, -q, Math.PI / 2]; };
  carC.forEach((c, k) => swarm(new T.BoxGeometry(1.1, .5, .6), c, Math.min(9, Math.ceil(nx / 3)), (i, t) => run(i * 3 + k, t, 4 + k, .75)));
  if (P.night) swarm(new T.BoxGeometry(.12, .16, .5), new T.MeshBasicMaterial({ color: '#ffe6ae' }), Math.min(27, nx), (i, t) => { const [x, y, z, r] = run(i, t, 4 + i % 3, .75); return [x + Math.cos(r) * .6, y, z - Math.sin(r) * .6, r]; });
  const pp = K0.nha.flatMap(b => { const [x, z] = at[b.id]; return Array.from({ length: 1 + cap(b.best) }, (_, i) => [x, z, i]); }).slice(-110); for (let i = 0; i < 10 + K0.bac.i * 4; i++) pp.push([0, 0, i, 1]);
  const walk = (i, t) => { const [x, z, k, c] = pp[i], q = t * (.35 + (i % 5) * .05) + i * 2.4; if (c) return [Math.cos(q * .25 + i) * 5.6, .17, Math.sin(q * .25 + i) * 5.6, 0]; const u = ((q * .6) % 16 + 16) % 16, e = 4.3; return u < 4 ? [x - e + u / 4 * 2 * e, .05, z - e, 0] : u < 8 ? [x + e, .05, z - e + (u - 4) / 4 * 2 * e, 0] : u < 12 ? [x + e - (u - 8) / 4 * 2 * e, .05, z + e, 0] : [x - e, .05, z + e - (u - 12) / 4 * 2 * e, 0]; };
  swarm(new T.CylinderGeometry(.1, .16, .5, 6), P.clay ? '#1546e0' : P.c.social, pp.length, (i, t) => { const p = walk(i, t); p[1] += .28 + Math.abs(Math.sin(t * 6 + i)) * .04; return p; }); swarm(new T.SphereGeometry(.13, 6, 5), '#f2c9a4', pp.length, (i, t) => { const p = walk(i, t); p[1] += .66 + Math.abs(Math.sin(t * 6 + i)) * .04; return p; });
  const ship = (c1, c2) => { const k = new Kit(P); k.box(0, 0, 0, 3.4, .7, 1.3, c1).tri([1.7, 0, .65], [2.7, .7, 0], [1.7, .7, .65], c1).tri([1.7, .7, -.65], [2.7, .7, 0], [1.7, 0, -.65], c1).tri([1.7, .7, .65], [2.7, .7, 0], [1.7, .7, -.65], c1).box(0, .7, 0, .12, 3, .12, '#5a4030').quad([.1, 1, 0], [1.5, 1.1, 0], [.1, 3.5, 0], [.1, 1, 0], c2).quad([-.1, 1, 0], [-.1, 3.5, 0], [-1.5, 1.1, 0], [-.1, 1, 0], c2); return k.geo(k.v, k.c); };
  const boatM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }), sail = (g, n, sp, off, s) => swarm(g, boatM, n, (i, t) => { const a = t * sp + i * 6.283 / n + off, r = coast(a) + 13 + (i % 3) * 5; return [Math.cos(a) * r, -.35 + Math.sin(t * 1.4 + i) * .14, Math.sin(a) * r, -a - Math.PI / 2, s]; });
  sail(ship(P.clay ? '#cfd6df' : '#7b4a2f', P.wall[0]), 2 + Math.min(12, K0.tau), .011, .3, 1.5);
  const may = new T.MeshLambertMaterial({ color: P.night ? '#5d7198' : '#ffffff', transparent: true, opacity: P.night ? .4 : .88, flatShading: true }), nc = mini ? 5 : 8; swarm(new T.IcosahedronGeometry(3, 1), may, nc * 4, (i, t) => { const c = i >> 2, j = i % 4, q = c * 6.283 / nc + t * .006, r = 84 + (c * 37) % 34, x = Math.cos(q) * r, z = Math.sin(q) * r; return [x + j * 3.6 - 5, 26 + (c % 3) * 5 + (j % 2) * .9, z + (j % 2) * 2, 0, [.8, 1.15, 1, .6][j]]; });
  if (K0.nghi <= 1 && nx > 2) { const k = new Kit(P); k.tru(0, 0, 0, .5, 1.4, P.c.marketing, 12, 1.7).vom(0, 1.4, 0, 1.7, P.clay ? '#dfe6f5' : '#f0b83f', 12).box(0, -1.2, 0, .6, .5, .6, '#6b4a35'); swarm(k.geo(k.v, k.c), boatM, 2, (i, t) => [Math.cos(t * .05 + i * 3) * 26, 20 + i * 5 + Math.sin(t * .5 + i) * 1, Math.sin(t * .05 + i * 3) * 26, t * .1, 1.3]); }
  if (P.night) { const v = []; const r = R(5); for (let i = 0; i < 420; i++) { const a = r() * 6.283, h = .08 + r() * .9; v.push(Math.cos(a) * 400 * Math.sqrt(1 - h * h), 400 * h, Math.sin(a) * 400 * Math.sqrt(1 - h * h)); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); S.add(new T.Points(g, new T.PointsMaterial({ color: '#cfe0ff', size: 1.6, fog: false }))); }

  /* sự cố */
  const tam = e => { const l = K0.nha.filter(b => b.s === e.khu); return l.length ? at[l[e.seed % l.length].id] : plot(e.khu, 0); };
  const SUCO = {
    bao: (x, z) => { const m = new T.MeshLambertMaterial({ color: '#3d4658', transparent: true, opacity: .93, flatShading: true }); swarm(new T.IcosahedronGeometry(4, 1), m, 16, (i, t) => { const a = i * .39 + t * .25, r = 3 + (i % 4) * 3.2; return [x + Math.cos(a) * r, 19 + (i % 3), z + Math.sin(a) * r, 0, .8 + (i % 3) * .3]; }); const v = [], r = R(3); for (let i = 0; i < 260; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 13, h = r() * 18; v.push(x + Math.cos(a) * q, h, z + Math.sin(a) * q, x + Math.cos(a) * q - .2, h + 1.3, z + Math.sin(a) * q); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const L = new T.LineSegments(g, new T.LineBasicMaterial({ color: P.clay ? '#7c8ba0' : '#a9c8f2', transparent: true, opacity: .75 })); S.add(L); const p = g.attributes.position, li = new T.PointLight('#dfe9ff', 0, 90, 1); li.position.set(x, 14, z); S.add(li); const bolt = new Kit(P); bolt.at(x, 0, z); [[0, 17, 1], [1.2, 11, -.6], [-.4, 11, .3], [.9, 5, .8], [0, 0, 0]].reduce((a, b) => { bolt.quad([a[0] - .14, a[1], a[2]], [a[0] + .14, a[1], a[2]], [b[0] + .1, b[1], b[2]], [b[0] - .1, b[1], b[2]], '#fff6c9'); return b; }); const bm = new T.Mesh(bolt.geo(bolt.v), new T.MeshBasicMaterial({ color: '#fff3b8', side: T.DoubleSide })); S.add(bm); anim.push((t, dt) => { for (let i = 0; i < p.count; i += 2) { let y = p.getY(i) - 26 * dt; if (y < 0) y += 18; p.setY(i, y); p.setY(i + 1, y + 1.3); } p.needsUpdate = true; const f = t % 4.3; bm.visible = f < .1 || (f > .2 && f < .27); li.intensity = bm.visible ? 500 : 0; }); },
    chay: (x, z) => { const f = [['#ff5a1f', 1], ['#ffb42e', .68], ['#fff0a0', .38]]; f.forEach(([c, k]) => swarm(new T.ConeGeometry(.8, 2.6, 6), new T.MeshBasicMaterial({ color: c }), 18, (i, t) => [x + Math.cos(i * 2.4) * (1.4 + i % 4), 1.4 * k + (i % 5) * 1.7, z + Math.sin(i * 2.4) * (1.4 + i % 4), t + i, k * 1.5 * (1 + .28 * Math.sin(t * 9 + i * 3))])); const l = new T.PointLight('#ff8a3c', 90, 22, 1.4); l.position.set(x, 5, z); S.add(l); anim.push(t => (l.intensity = 70 + Math.sin(t * 11) * 25)); khoi(x, 4, z, '#3a3a40', .75, 14, 2.6); },
    lu: (x, z, e) => { const [a, b] = dirs[e.khu], w = 34, g = new T.PlaneGeometry(w, w, 14, 14), m = new T.Mesh(g, new T.MeshLambertMaterial({ color: P.sea[1], transparent: true, opacity: .78, flatShading: true })); m.rotation.x = -Math.PI / 2; m.position.set(a * (w / 2 + 2.5), .9, b * (w / 2 + 2.5)); S.add(m); const p = g.attributes.position; anim.push(t => { for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .5 + t * 1.6) * .16 + Math.cos(p.getY(i) * .6 + t) * .16); p.needsUpdate = true; }); swarm(ship('#7b4a2f', P.wall[0]), boatM, 4, (i, t) => [a * (8 + ((t * .8 + i * 8) % 26)), 1, b * (8.5 + i * 7), a > 0 ? 0 : Math.PI, .55]); },
    suong: (x, z, e) => { const [a, b] = dirs[e.khu]; swarm(new T.IcosahedronGeometry(4.6, 1), new T.MeshLambertMaterial({ color: P.night ? '#8b9bb8' : P.clay ? '#dfe4ea' : '#f4f6f8', transparent: true, opacity: .74, flatShading: true, depthWrite: false }), 22, (i, t) => [a * (6 + (i % 5) * 6.6 + Math.sin(t * .2 + i) * 2.4), 2 + (i % 3) * .9, b * (6 + Math.floor(i / 5) * 6.6 + Math.cos(t * .17 + i) * 2.4), i, .9 + (i % 3) * .25]); },
    rong: (x, z) => {
      const G = new T.Group(), c = P.clay ? '#5f6d80' : '#b3282d', c2 = P.clay ? '#8b98aa' : '#f0b83f', seg = []; for (let i = 0; i < 16; i++) { const s = new T.Mesh(new T.IcosahedronGeometry(i ? 1.25 * Math.sin(.35 + (1 - i / 16) * 1.5) : 1.15, 0), solid(i % 2 ? c : c2)); s.castShadow = true; G.add(s); seg.push(s); }
      const wing = s => { const k = new Kit(P); k.tri([0, 0, 0], [1.5, 0, s * 5.6], [-2.4, 0, s * 4.2], c2).tri([0, 0, 0], [-2.4, 0, s * 4.2], [-3, 0, 0], c); const m = new T.Mesh(k.geo(k.v, k.c), boatM); G.add(m); return m; }, w1 = wing(1), w2 = wing(-1), hd = new Kit(P); hd.box(1, -.3, 0, 1.6, .6, .8, c).tru(-.2, .6, .5, .16, 1.2, c2, 5, 0).tru(-.2, .6, -.5, .16, 1.2, c2, 5, 0).box(.5, .3, .42, .25, .25, .1, '#ffffff').box(.5, .3, -.42, .25, .25, .1, '#ffffff'); const h = new T.Mesh(hd.geo(hd.v, hd.c), boatM), fl = new T.Mesh(new T.ConeGeometry(.9, 5, 8, 1, true), new T.MeshBasicMaterial({ color: '#ff8a2e', transparent: true, opacity: .85, side: T.DoubleSide })); fl.rotation.z = Math.PI / 2; fl.position.x = 4.2; h.add(fl); G.add(h); S.add(G);
      const pos = t => { const a = t * .42; return [x + Math.cos(a) * 13, 13 + Math.sin(t * .9) * 2, z + Math.sin(a) * 13]; };
      anim.push(t => { seg.forEach((s, i) => s.position.set(...pos(t - i * .2))); const p = pos(t), q = pos(t + .1), an = Math.atan2(-(q[2] - p[2]), q[0] - p[0]); h.position.set(...p); h.rotation.y = an; const b = pos(t - .7), fp = Math.sin(t * 5) * .6; w1.position.set(...b); w2.position.set(...b); w1.rotation.set(-fp, an, 0, 'YXZ'); w2.rotation.set(fp, an, 0, 'YXZ'); fl.visible = t % 6 < 1.6; fl.scale.setScalar(.8 + Math.sin(t * 20) * .15); });
    },
    cuopbien: () => { const g = ship('#1b1b20', '#141418'), a0 = .75; swarm(g, boatM, 3, (i, t) => { const a = a0 + (i - 1) * .13 + Math.sin(t * .15 + i) * .03, r = coast(a) + 10 + i % 2 * 4; return [Math.cos(a) * r, -.2 + Math.sin(t * 1.3 + i) * .2, Math.sin(a) * r, -a - Math.PI / 2, 2.6]; }); const r = coast(a0) + 4; khoi(Math.cos(a0) * r, 0, Math.sin(a0) * r, '#f2f2f2', .8, 5, 1.6); },
    rung: (x, z, e) => { const [a, b] = dirs[e.khu], r = R(e.seed), l = Array.from({ length: 46 }, () => [a * (3 + r() * 30), b * (3 + r() * 30), 1.5 + r() * 1.7]); [[new T.ConeGeometry(1, 2.8, 6), P.tree[1], 1.4], [new T.IcosahedronGeometry(1.1, 0), P.tree[0], 1.1]].forEach(([g, c, y], k) => swarm(g, c, 23, (i, t) => { const [p, q, s] = l[i * 2 + k]; return [p + Math.sin(t + i) * .06, y * s, q, i, s]; })); },
    thienthach: (x, z) => { const k = new Kit(P); k.at(x + 1.5, 0, z + 1.5).tru(0, 0, 0, 4.2, .7, P.rock, 11, 2.9, '#2a2024'); add(k.geo(k.v, k.c), mat); const m = new T.MeshStandardMaterial({ color: '#3a2a28', emissive: '#ff5a1f', emissiveIntensity: .7, flatShading: true }), g = new T.Mesh(new T.IcosahedronGeometry(1.9, 0), m); g.position.set(x + 1.5, 1.5, z + 1.5); g.rotation.set(.5, .3, .2); g.castShadow = true; S.add(g); const l = new T.PointLight('#ff6a2e', 90, 26, 1.4); l.position.set(x + 1.5, 4, z + 1.5); S.add(l); anim.push(t => { m.emissiveIntensity = .6 + Math.sin(t * 2.4) * .35; l.intensity = 70 + Math.sin(t * 2.4) * 40; }); khoi(x + 1.5, 2.4, z + 1.5, '#5a5158', .6, 8, 1.8); },
  };
  (o.su || K0.cho).forEach(e => SUCO[e.k]?.(...tam(e), e));

  /* công trình mới mọc lên */
  if (moi) {
    const k = new Kit(P), [x, z] = at[moi.id]; lamNha(k, P, moi, 0, 0); const g = new T.Group(), a = new T.Mesh(k.geo(k.v, k.c), mat); a.castShadow = a.receiveShadow = true; g.add(a); if (k.gv.length) g.add(new T.Mesh(k.geo(k.gv), glass)); g.position.set(x, 0, z); S.add(g); const sp = quay(moi), bui = khoi(x, 0, z, P.sand, .8, 12, 1.4);
    const cut = new T.Plane(new T.Vector3(0, -1, 0), 0); gl.localClippingEnabled = true; const cm = mat.clone(), cg = glass.clone(); cm.clippingPlanes = cg.clippingPlanes = [cut]; cm.side = T.DoubleSide; g.children[0].material = cm; if (g.children[1]) g.children[1].material = cg;
    let done = still; anim.push((t, dt, T0) => { if (done) { cut.constant = 99; if (sp) sp.visible = true; bui.visible = false; return; } const q = Math.min(1, Math.max(0, (T0 - .7) / 3.2)); cut.constant = q * 15; if (sp) sp.visible = q > .7; gl.shadowMap.needsUpdate = true; if (T0 > 5) { done = true; o.xong?.(); } });
  }

  /* điều khiển máy quay */
  const V3 = (x, y, z) => new T.Vector3(x, y, z), foc = o.at ? at[o.at] : moi ? at[moi.id] : [0, 0]; const far0 = o.xa || Math.max(66, Math.min(230, ext * 2.7 + 26)) * (el.clientWidth < el.clientHeight * .8 ? 1.35 : 1);
  const C = { x: foc?.[0] || 0, z: foc?.[1] || 0, d: moi || o.at ? (o.xa || 46) : far0, a: o.goc ?? .72, e: o.cao ?? .62 }, G = { ...C };
  const place = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1, k = w / h < 1 ? 1 + (1 - w / h) * .75 : 1, d = C.d * k; cam.position.set(C.x + Math.sin(C.a) * Math.cos(C.e) * d, Math.sin(C.e) * d, C.z + Math.cos(C.a) * Math.cos(C.e) * d); cam.lookAt(C.x, moi || o.at ? 2.5 : 1.5, C.z); const s = Math.min(130, C.d * .62 + 12), q = sun.shadow.camera; if (Math.abs(q.right - s) > 4 || Math.hypot(sun.target.position.x - C.x, sun.target.position.z - C.z) > s * .12) { Object.assign(q, { left: -s, right: s, top: s, bottom: -s }); q.updateProjectionMatrix(); sun.target.position.set(C.x, 0, C.z); sun.position.set(C.x + P.sun[2][0] * 2, P.sun[2][1] * 2, C.z + P.sun[2][2] * 2); gl.shadowMap.needsUpdate = true; } };
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; const [l, r] = o.le?.(w) || [0, 0]; l || r ? cam.setViewOffset(w, h, (r - l) / 2, 0, w, h) : cam.clearViewOffset(); cam.updateProjectionMatrix(); place(); }; const ro = new ResizeObserver(size); ro.observe(el); size();
  const lim = () => { const r = Math.hypot(G.x, G.z); if (r > 95) { G.x *= 95 / r; G.z *= 95 / r; } G.d = Math.min(270, Math.max(22, G.d)); G.e = Math.min(1.25, Math.max(.28, G.e)); };
  const zoom = k => { G.d *= k; lim(); }, turn = k => { G.a += k; }, fly = (x, z, d = 40) => { G.x = x; G.z = z; G.d = d; lim(); };
  const off = [];
  if (!mini) {
    const dom = gl.domElement, pts = new Map(); let moved = 0, two = null; dom.style.touchAction = 'none'; dom.style.cursor = 'grab'; const on = (e, f, op) => { dom.addEventListener(e, f, op); off.push(() => dom.removeEventListener(e, f)); };
    on('pointerdown', e => { dom.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; two = null; });
    on('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), g = Math.atan2(a[1] - b[1], a[0] - b[0]); if (two) { G.d *= two[0] / d; G.a += g - two[1]; lim(); } two = [d, g]; return; }
      if (e.buttons === 2 || e.shiftKey) { G.a -= dx * .005; G.e += dy * .004; } else { const k = G.d / el.clientHeight * .62; G.x -= (dx * Math.cos(G.a) + dy * Math.sin(G.a) * 1.5) * k; G.z -= (-dx * Math.sin(G.a) + dy * Math.cos(G.a) * 1.5) * k; } lim(); });
    const up = e => { if (pts.has(e.pointerId) && pts.size === 1 && moved < 7) { const r = dom.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); let hit = null; for (const y of [1.5, 3, 0]) { const p = V3(0, 0, 0); if (!ray.ray.intersectPlane(new T.Plane(V3(0, 1, 0), -y), p)) continue; hit = K0.nha.find(b => Math.abs(at[b.id][0] - p.x) < 4.7 && Math.abs(at[b.id][1] - p.z) < 4.7) || next.find(n => Math.abs(n.p[0] - p.x) < 4 && Math.abs(n.p[1] - p.z) < 4); if (hit) break; } if (hit) { const q = hit.id ? at[hit.id] : hit.p; fly(q[0], q[1], Math.min(G.d, 52)); } o.pick?.(hit); } pts.delete(e.pointerId); two = null; };
    on('pointerup', up); on('pointercancel', e => { pts.delete(e.pointerId); two = null; }); on('contextmenu', e => e.preventDefault()); on('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.sign(e.deltaY) * .13)); }, { passive: false });
  }
  /* nhãn: chiếu toạ độ ra màn hình */
  const label = (x, y, z) => { V.set(x, y, z).project(cam); return V.z < 1 ? [(V.x + 1) / 2 * el.clientWidth, (1 - V.y) / 2 * el.clientHeight] : null; };
  let raf, last = 0, T0 = 0, tt = 3, dead = false, seen = true; const io = new IntersectionObserver(e => (seen = e[0].isIntersecting)); io.observe(el);
  const frame = now => { if (dead) return; raf = requestAnimationFrame(frame); if (!seen || document.hidden || now - last < (mini ? 33 : 15)) return; const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; T0 += dt; if (!still) tt += dt; if (o.quay && !still && !o.dung?.()) G.a += dt * o.quay; for (const k in C) C[k] += (G[k] - C[k]) * Math.min(1, dt * 7); place(); seaM.uniforms.t.value = tt; anim.forEach(f => f(tt, still ? 0 : dt, T0)); gl.render(S, cam); o.frame?.(label); };
  anim.forEach(f => f(tt, 0, 0)); gl.shadowMap.needsUpdate = true; raf = requestAnimationFrame(frame);
  const toi = e => { if (e.k === 'cuopbien') { const r = coast(.75) - 6; return fly(Math.cos(.75) * r, Math.sin(.75) * r, 70); } const [x, z] = tam(e); fly(x, z, e.k === 'rong' || e.k === 'lu' || e.k === 'rung' ? 74 : 60); };
  return { zoom, turn, fly, at, next, toi, top: () => { G.e = G.e > 1 ? .62 : 1.2; }, home: () => { Object.assign(G, { x: 0, z: 0, d: far0, e: .62 }); }, kill() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); off.forEach(f => f()); S.traverse(x => { x.geometry?.dispose(); [].concat(x.material || []).forEach(m => m.dispose()); }); gl.dispose(); gl.forceContextLoss(); gl.domElement.remove(); } };
}
