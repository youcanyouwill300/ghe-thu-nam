// Mở nhà: ba căn phòng nâng cả toà nhà lên khỏi mặt đất. Phòng nào xong thì sáng đèn, có người ở.
// Trệt: đã học ý chính. Hai: làm bài tập đạt 60. Ba: đã dùng ngoài đời và kể lại.
import { T, kep } from '../ba-d/nen.js';
import { Khoi, DamDong } from '../ba-d/do.js';
import { nho } from '../ba-d/nha.js';
import { P, xoa } from './pho.js';
const W = 11, D = 8, H = 3.5, S = 1.42, KE = .55, SAN = ['#b98a5a', '#a9744a', '#c79a6b'], TUONG = ['#e7c9a5', '#ecd9b4', '#c9d6cf', '#d9c3b8', '#cfd6de'];
const DO = [
  (k, c) => { k.bo(1.6, 0, .3, 4.2, 1.05, .8, '#8a5a3a', .05); k.bo(1.6, 1.05, .3, 4.4, .07, 1, '#efe6d6', .03); for (let i = 0; i < 4; i++) k.cau(.2 + i * .5, 1.24, .3, .14, ['#d98a4a', '#c8503a', '#e8c25a', '#8fae5c'][i]); k.bo(3.1, 1.12, .3, .5, .45, .4, '#2b3034', .05); for (let j = 0; j < 3; j++) { k.hop(1.4, 1.1 + j * .62, -3.55, 5.4, .06, .5, '#8a5a3a'); for (let i = 0; i < 11; i++) k.bo(-1 + i * .48, 1.16 + j * .62, -3.55, .3, .28 + (i * 7 % 3) * .06, .28, ['#c8503a', '#e8b04a', '#4f7f78', '#efe6d6', '#8f4a45'][(i + j * 2) % 5], .04); } k.trong(q => nho.banGhe(q, 0, 0, .4), -3.4, 0, 1.2); k.bo(-3.4, 1.3, -3.72, 2.4, 1.5, .08, c, .03); },
  (k, c) => { k.bo(0, .7, -.3, 4, .09, 1.6, '#a9744a', .04); for (const [a, b] of [[-1.7, -.9], [1.7, -.9], [-1.7, .3], [1.7, .3]]) k.tru(a, 0, b, .06, .06, .7, '#2b3034', 'kim', 6); for (const a of [-1.1, 1.1]) for (const [z, l, h] of [[-1.6, -1.88, .7], [1, 1.28, .5]]) { k.bo(a, .42, z, .6, .08, .6, c, .04); k.bo(a, .5, l, .6, h, .08, c, .04); k.tru(a, 0, z, .05, .05, .42, '#2b3034', 'kim', 6); } k.hop(-.6, .8, -.3, .4, .01, .55, '#fff'); k.hop(.5, .8, -.1, .4, .01, .55, '#fff'); k.bo(0, 1.1, -3.72, 3.6, 1.6, .08, '#f4f2ec', .03); for (let i = 0; i < 4; i++) k.hop(-1.2 + i * .8, 1.3, -3.66, .4, .3 + i * .26, .02, i === 3 ? c : '#7f8f9c'); k.tru(4.4, 0, -2.8, .3, .24, .6, '#c9b79c', 'dac', 12); for (let i = 0; i < 7; i++) k.cau(4.4 + Math.sin(i * 2) * .3, .9 + i * .13, -2.8 + Math.cos(i * 2) * .3, .28, i % 2 ? '#4b7a45' : '#5d8f4a'); },
  (k, c) => { k.bo(-2.4, .72, -1.4, 2.4, .08, 1, '#c79a6b', .03); for (const a of [-3.5, -1.3]) k.hop(a, 0, -1.4, .08, .72, .9, '#2b3034', { vl: 'kim' }); k.bo(-2.4, .86, -1.7, 1, .62, .06, '#1b232b', .02); k.hop(-2.4, .9, -1.655, .9, .52, .01, '#9fd2ea', { vl: 'sang' }); k.bo(-2.4, .42, -.5, .6, .1, .6, c, .04); k.tru(-2.4, 0, -.5, .06, .2, .42, '#2b3034', 'kim', 8); k.bo(2.4, .1, -2.4, 3, .4, 1.2, c, .14); k.bo(2.4, .5, -2.86, 3, .6, .3, c, .12); for (const a of [.95, 3.85]) k.bo(a, .3, -2.4, .3, .5, 1.2, c, .1); k.bo(2.4, .1, -.7, 1.5, .28, .7, '#a9744a', .04); k.hop(2.2, .02, -1, 4.4, .03, 3.4, '#d9c3a0'); k.bo(-2.4, 1.7, -3.72, 1.8, 1.1, .06, '#efe6d6', .02); k.hop(-2.4, 1.8, -3.68, 1.6, .9, .02, '#4f7f98'); k.tru(4.7, 0, -.4, .04, .04, 1.7, '#2b3034', 'kim', 6); k.gan(new T.ConeGeometry(.34, .36, 14, 1, true), '#f4d9a2', 'sang', 4.7, 1.8, -.4); },
];
const DO0 = q => { q.bo(-2, 0, -1.8, 2.4, 1.2, 1.4, '#d8d3c8', .3); q.bo(1.8, 0, -2, 3, .9, 1.6, '#d8d3c8', .34); q.thanh([3.6, 0, 1], [4.4, 2.8, -1], .05, '#a9744a', 'dac').thanh([4.4, 0, 1], [4.9, 2.8, -1], .05, '#a9744a', 'dac'); for (let i = 0; i < 5; i++) q.thanh([3.7 + i * .16, .4 + i * .5, .7 - i * .35], [4.5 + i * .1, .4 + i * .5, .7 - i * .35], .035, '#a9744a', 'dac'); q.tru(-3.6, 0, 1.2, .28, .24, .5, '#c8c2b4', 'dac', 12); };
const NG = [[[1.2, -.7, 0, 2], [1.6, 1.4, Math.PI, 2], [-3.4, .1, 0, 1]], [[-1.1, -1.55, 0, 1], [1.1, -1.55, 0, 1], [1.1, .95, Math.PI, 1]], [[-2.4, -.45, Math.PI, 1], [2.6, -2.3, 0, 1]]];
const CAO = 3 * (H + KE) * S;
export const xongTang = b => [true, b.best >= 60, !!b.viec?.xong];

export function taoMoNha(san, pho) {
  let v = null; const den = [0, 1, 2].map(() => { const l = new T.PointLight('#ffc27a', 0, 19, 1.5); san.s.add(l); return l; });
  function phong(b) {
    const g = new T.Group(), xong = xongTang(b), ng = new DamDong(8, { hat: b.h % 50, co: S }); let n = 0; g.position.set(b.x, 0, b.z); g.rotation.y = b.ry; g.add(ng.g); const tang = [];
    for (let f = 0; f < 3; f++) { const sang = xong[f], k = new Khoi(), c = sang ? TUONG[(b.h + f) % 5] : '#a8a39a'; k.sd = b.h % 97; k.hop(0, 0, 0, W + .3, .22, D + .3, '#e9e0cf'); k.hop(0, .22, 0, W - .3, .03, D - .3, sang ? SAN[f] : '#9a958c'); k.hop(0, .22, -D / 2 + .12, W, H - .22, .24, c); for (const s of [-1, 1]) k.hop(s * (W / 2 - .12), .22, 0, .24, H - .22, D, c); k.hop(0, H, 0, W + .3, .16, D + .3, '#e9e0cf'); for (const a of [-W / 2 + .2, W / 2 - .2]) for (const z of [D / 2 - .2, -D / 2 + .2]) k.tru(a, H + .16, z, .16, .16, KE, b.mau, 'dac', 8);
      k.trong(q => (sang ? DO[f](q, b.mau) : DO0(q)), 0, .25, 0); if (sang) for (const a of [-2.6, 2.6]) { k.tru(a, H - .5, -.2, .02, .02, .5, '#2b3034', 'kim', 5); k.cau(a, H - .56, -.2, .17, '#ffe0a8', 'sang'); }
      const G = k.xong(); G.scale.setScalar(S); G.position.y = f * (H + KE) * S; g.add(G); const h = new T.Mesh(new T.BoxGeometry(W * S, H * S, D * S)); h.userData.vat = { tang: f }; const nu = sang ? NG[f].map(q => ({ q, id: n++ })) : []; tang.push({ f, G, sang, h, nu }); }
    san.s.add(g); return { b, g, tang, ng };
  }
  const M = { mo: null,
    moRa(b, f) {
      if (v) bo(v, true); v = phong(b); v.m = 0; v.nha = pho.nha.get(b.id); v.y0 = .3; M.mo = b; const s = b.ry ? -1 : 1, kt = `${b.o[0]},${b.o[1] + s}`, kh = pho.khoi.get(kt); v.ngan = [kh?.g, ...[...pho.nha.values()].filter(q => q.b.o[0] + ',' + q.b.o[1] === kt).map(q => q.g)].filter(Boolean); v.chan = san.chon; san.chon = v.tang.map(t => t.h);
      f === undefined ? M.nhin() : M.vao(f);
    },
    nhin() { const b = v.b, doc = san.w / san.h < .8; san.bayToi(new T.Vector3(b.x, CAO * (doc ? .3 : .52), b.z), doc ? 54 : 50, b.ry + .2, 1.36, 1.6); },
    vao(f) { const b = v.b, doc = san.w / san.h < .8; san.bayToi(new T.Vector3(b.x, f * (H + KE) * S + (doc ? -.6 : 2.3), b.z), doc ? 27 : 25, b.ry + .1, 1.4, 1.1); M.chon?.(f); },
    dong() { if (!v) return; v.dong = true; M.mo = null; san.chon = v.chan; },
  };
  const bo = (x, ngay) => { san.s.remove(x.g); xoa(x.g); x.nha.g.position.y = x.y0; x.nha.g.visible = true; x.ngan.forEach(g => { g.scale.y = 1; g.visible = true; }); if (x === v) { if (ngay && !x.dong) san.chon = x.chan; v = null; } den.forEach(l => (l.intensity = 0)); };
  san.moi.push((dt, t) => {
    if (!v) return; v.m = kep(v.m + (v.dong ? -dt * 1.3 : dt * .75)); const k = v.m < .5 ? 2 * v.m * v.m : 1 - Math.pow(-2 * v.m + 2, 2) / 2; if (v.dong && v.m <= 0) return bo(v);
    v.g.position.y = -CAO * (1 - k) + .15; v.nha.g.position.y = v.y0 + CAO * k; v.ngan.forEach(g => { const q = 1 - kep(k * 1.6); g.scale.y = Math.max(.001, q); g.visible = q > .01; });
    for (const x of v.tang) { const y = v.g.position.y + x.G.position.y, l = den[x.f]; x.h.position.set(v.b.x, y + H * S / 2, v.b.z); x.h.updateMatrixWorld(); l.position.set(v.b.x, y + H * S * .74, v.b.z + (v.b.ry ? -1.4 : 1.4)); l.intensity = x.sang ? 90 * k : 0; for (const { q, id } of x.nu) v.ng.dat(id, { x: q[0] * S, y: x.G.position.y + .25 * S, z: q[1] * S, huong: q[2], dang: q[3], di: 0, nhip: t * 1.7 + id }); }
  });
  return M;
}
