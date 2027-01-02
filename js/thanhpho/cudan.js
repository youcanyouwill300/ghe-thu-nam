// Cư dân có tên trong phố: mỗi người một dáng, một chỗ đứng, một giọng. Lời thoại ở content/_cu-dan.json. Và kẻ trộm.
import { T, U, R, kep } from '../ba-d/nen.js';
import { DienVien } from '../ba-d/dienvien.js';
import { Khoi, DamDong } from '../ba-d/do.js';
import { nho } from '../ba-d/nha.js';
import { taoXe } from '../ba-d/xe.js';
import { getJSON, esc } from '../util.js';
import { P } from './pho.js';
const Đ = Math.PI;
// o: hình dáng; d: thế đứng; at: [khối i, khối j, x, z, hướng]; vong: đi quanh khối [i, j], v: tốc độ; chay: chạy bộ
const DANG = {
  batu: { o: { nu: 1, gia: 1, toc: '#c9c6c0', ao: '#8a5a7a', quan: '#3a3340', mu: 'rong', mau_mu: '#d8c39a', beo: 1, cao: .9 }, d: 'lung', at: [1, 0, -2, -22.3, Đ] },
  ongcau: { o: { gia: 1, toc: '#b9b9b9', rau: '#b9b9b9', ao: '#6a6a58', quan: '#3b3a36', mu: 'noi', mau_mu: '#4a4a40', kinh: 1, xach: 'gay' }, d: 'dung', at: [1, 0, 20, -22.3, Đ] },
  hung: { o: { phanquang: '#f07a28', that: '#2b2622', ao: '#3f8f8a', quan: '#3d4654', mu: 'bh', mau_mu: '#f0c03a', beo: 1, cao: 1.03 }, d: 'chong', at: [1, 0, -21.6, -22.4, Đ] },
  thaylich: { o: { gia: 1, toc: '#8d8d8d', vest: 1, ao: '#5a4a38', quan: '#3b342c', kinh: 1, rau: '#9a9a9a', xach: 'sach' }, d: 'doc', at: [0, -1, 3, 22.3, 0] },
  ongnghi: { o: { vest: 1, ao: '#1f2f4a', quan: '#1f2a3c', toc: '#4a4038', beo: 1 }, d: 'tui', at: [0, -1, -9, 22.3, 0] },
  ngoc: { o: { nu: 1, kinh: 1, ao: '#8a5ac0', vay: '#3a3446', xach: 'sach', toc: '#2a1d18' }, d: 'doc', at: [0, -1, 21, -22.3, Đ] },
  khoa: { o: { ao: '#f2f0ea', quan: '#1b1d22', ram: 1, day: 1, xach: 'dt' }, d: 'chup', at: [0, -1, -6, -22.4, Đ] },
  tri: { o: { kinh: 1, ao: '#2f5d7c', quan: '#2b2f38', xach: 'dt' }, d: 'khoanh', at: [0, 0, 3, 19.5, 0] },
  may: { o: { nu: 1, ao: '#e87fc0', quan: '#2f63c8', that: '#c83a8a', mu: 'noi', mau_mu: '#c8302a', toc: '#5a3a26' }, d: 'nghe', at: [0, 0, 8, -20.5, .6] },
  an: { o: { ao: '#d8433a', ngan: 1, quan: '#2f5fb0', mu: 'luoi', mau_mu: '#d8433a', balo: '#2b2f38', that: '#2b2622' }, d: 'tui', at: [0, 0, 21, 3, -Đ / 2] },
  lala: { o: { nu: 1, kieu: 'bui', ao: '#e86a9a', vay: '#f4f0ea', ram: 1, day: 1, xach: 'dt', toc: '#a8703a' }, d: 'chup', at: [0, 0, -12.5, 0, -Đ / 2], dam: 11 },
  tan: { o: { nu: 1, ao: '#7f8f6a', quan: '#4a4438', toc: '#3a2a20', xach: 'tui', kinh: 1 }, d: 'dung', at: [0, 1, -5, -22.4, Đ] },
  duy: { o: { ao: '#3a3f45', quan: '#2b3a55', mu: 'len', mau_mu: '#4f6a5a', rau: '#2a1d18', xach: 'micro' }, d: 'chup', at: [0, 1, 7, -22.3, Đ] },
  bian: { o: { ao: '#3b3a33', quan: '#2b2a26', mu: 'rong', mau_mu: '#2f2d28', ram: 1, rau: '#5a5148' }, d: 'khoanh', at: [-1, 0, 2, -22.5, Đ] },
  vy: { o: { nu: 1, ao: '#b8323a', vay: '#b8323a', day: 1, toc: '#1b1310' }, d: 'chong', at: [-1, 0, 18, -22.3, Đ] },
  sau: { o: { choang: '#fbfaf6', ao: '#f4f2ec', quan: '#f0eee6', tapde: '#b3262b', mu: 'cao', mau_mu: '#ffffff', rau: '#1b1512', beo: 1 }, d: 'chong', at: [-1, 0, -5.5, -22.7, Đ] },
  tuan: { o: { yem: '#2f63b8', ngan: 1, ao: '#d9534a', quan: '#2f63b8', mu: 'rong', mau_mu: '#e6c26a' }, d: 'lung', at: [-1, 0, 3, 22.3, 0] },
  bsmai: { o: { nu: 1, choang: '#f6f8f8', ongnghe: 1, ao: '#4fb3ae', quan: '#3f8f94', toc: '#241a16', xach: 'coc' }, d: 'coc', at: [-1, -1, 2, 22.3, 0] },
  phong: { o: { ao: '#f1efe9', yem: '#4a3428', quan: '#4a3428', no: '#a3202a', toc: '#1b1512', rau: '#1b1512' }, d: 'tui', at: [1, 1, 3, -22.6, Đ] },
  taiba: { o: { gia: 1, phanquang: '#e8c62a', ao: '#8a93a0', quan: '#4a4a48', mu: 'luoi', mau_mu: '#e0702a', toc: '#8d8d8d', beo: 1 }, d: 'khoanh', at: [-1, 1, 4, -23, Đ] },
  ben: { o: { ao: '#3aa6a0', quan: '#c8b48a', mu: 'rong', mau_mu: '#e9e1cf', balo: '#a3552f', day: 1, toc: '#b08a5a', da: '#eac4a4', cao: 1.06 }, d: 'chup', vong: [0, 0], v: 1.05 },
  han: { o: { nu: 1, vest: 1, ao: '#3a3f4a', quan: '#2a2d35', xach: 'dt', toc: '#1b1512' }, d: 'dung', vong: [0, -1], v: 2.1 },
  bao: { o: { ao: '#2f9a8a', quan: '#1b2326', mu: 'len', mau_mu: '#1b2326' }, d: 'chong', vong: [1, 0], v: 3.3, chay: 1 },
  thu: { o: { nu: 1, ao: '#2b4fa8', quan: '#22387a', mu: 'thuyen', mau_mu: '#1b2a4a', cauvai: '#e0b040', caravat: '#15171b', that: '#15171b' }, d: 'khoanh', vong: [0, 1], v: 1.35 },
};
let loi; const docLoi = () => (loi ||= getJSON('content/_cu-dan.json').then(l => Object.fromEntries(l.map(x => [x.id, x]))));
export const layLoi = docLoi;

// toi: chỗ người chơi đứng (Vector3); toiDa: số người dựng đủ nét cùng lúc
export async function taoCuDan({ san, pho, W, toi, toiDa = 8, trom }) {
  const L = await docLoi(), N = [], r = R(Date.now() & 0xffff), nhan = [], K = new Khoi(), xeDau = [], can = [];
  for (const [id, a] of Object.entries(DANG)) { const [i, j] = a.at || a.vong; if (!L[id] || !pho.oo.has(i + ',' + j)) continue; const n = { id, a, ...L[id], x: 0, z: 0, h: 0, p: r() * 4, pha: 0, y: .16 }; if (a.at) { n.x = i * P + a.at[2]; n.z = j * P + a.at[3]; n.h = a.at[4]; if (!i && !j && pho.que) n.y = .06; } N.push(n); const e = san.nhanDan(esc(n.ten), () => { const d = Math.hypot(n.x - toi.x, n.z - toi.z); return n.hien && d < 15 && d > .8 && toi.y < 100 && !n.an ? new T.Vector3(n.x, n.y + 2.05, n.z) : null; }, 'nq nct'); n.nh = e; nhan.push(e); }
  const tim = id => N.find(n => n.id === id);
  /* đồ nghề đứng cạnh người */
  const o = (i, j, x, z) => [i * P + x, .16, j * P + z], xe = (id, c, x, z, h, them) => { const q = taoXe(id, c); q.g.position.set(x, .04, z); q.g.rotation.y = h; them?.(q); W.add(q.g); xeDau.push(q); can.push([x, z, Math.abs(Math.cos(h)) > .7 ? q.W / 2 : q.L / 2, Math.abs(Math.cos(h)) > .7 ? q.L / 2 : q.W / 2]); };
  if (tim('taiba')) xe('sedan', '#e8b21e', -P + 4, P - 27.2, Đ / 2, q => { const k = new Khoi(); k.bo(0, 1.46, -.3, .55, .17, .2, '#fff3c0', .04, 'sangxe'); q.g.add(k.xong()); }); if (tim('phong')) xe('muitran', '#7a2f2a', P + 8, P - 27.2, Đ / 2); if (tim('khoa')) xe('hyper', '#d8a12c', -11.5, -P - 27.2, Đ / 2);
  if (tim('may')) K.trong(k => { for (const [a, b] of [[-.4, .2], [.4, .2], [0, -.45]]) k.thanh([a, 0, b], [a * .2, 1.7, 0], .022, '#8a6238', 'dac'); k.bo(0, .85, .1, .95, .75, .04, '#fbf8f0', .01); k.cau(-.15, 1.3, .125, .16, '#e8b04a', 'dac', 1); k.hop(0, .95, .124, .8, .22, .005, '#4f7f8f'); k.hop(.2, 1.1, .126, .3, .18, .005, '#a3568f'); k.bo(0, .8, .14, 1, .04, .12, '#8a6238', .01); }, 8.75, .1, -19.5, .6 + Đ);
  if (tim('duy')) K.trong(k => { k.bo(0, 0, 0, .5, .12, 1.15, '#1b1b1d', .05); k.hop(0, .1, 0, .42, .03, 1.05, '#7a2f38'); k.trong(q => q.bo(0, 0, 0, .5, .1, 1.15, '#1b1b1d', .05), -.3, .12, 0, 0, 1, 0); for (let i = 0; i < 7; i++) k.tru(-.12 + (i % 3) * .11, .13, -.3 + i * .09, .025, .025, .008, '#d8b25a', 'kim', 10); k.bo(1.2, 0, .5, .5, .62, .32, '#23262b', .03); k.tru(1.2, .3, .665, .16, .16, .01, '#3a4046', 'dac', 18); }, ...o(0, 1, 7.4, -23.6));
  if (tim('hung')) { K.trong(k => { for (const a of [-1.4, 1.5]) { k.gan(new T.ConeGeometry(.17, .6, 14), '#e8622a', 'dac', a, .32, 0); k.tru(a, .25, 0, .125, .1, .1, '#fff', 'dac', 14); k.bo(a, 0, 0, .42, .04, .42, '#e8622a', .01); } k.bo(2.4, 0, .6, .7, .36, .36, '#c2432f', .03); k.hop(2.4, .36, .6, .4, .05, .05, '#2b3036', { vl: 'kim' }); for (let i = 0; i < 4; i++) k.bo(-2.5, i * .13, .7, .75, .12, .42, '#cfc8ba', .05); }, ...o(1, 0, -21.6, -23.2)); }
  if (tim('an')) K.trong(k => nho.ghe(k, 0, 0, -Đ / 2), 22.3, .06, 4.6);
  /* đám đông quanh người nổi tiếng */
  const ll = tim('lala'), dam = ll && new DamDong(ll.a.dam, { hat: 21 }); if (dam) { W.add(dam.g); K.trong(k => { k.tru(0, 0, 0, .02, .02, 1.5, '#2b3036', 'kim', 6); for (let i = 0; i < 3; i++) k.thanh([0, .3, 0], [Math.sin(i * 2.1) * .4, 0, Math.cos(i * 2.1) * .4], .015, '#2b3036'); k.vong(0, 1.72, 0, .24, .035, '#fff6e6', 'sang', 0); }, -13.6, ll.y, -1.5, -Đ / 2); }
  W.add(K.xong());

  /* kẻ trộm: rình một món của người chơi, tới gần thì bỏ chạy, để lâu thì phá */
  const tr = { x: 0, z: 0, h: 0, pha: 0, tt: 'nghi', cho: trom?.co ? 5 : Infinity, dv: null, nh: null }; tr.nh = san.nhanDan('', () => (tr.tt === 'rinh' || tr.tt === 'chay') && toi.y < 100 && Math.hypot(tr.x - toi.x, tr.z - toi.z) < 40 ? new T.Vector3(tr.x, 2.25, tr.z) : null, 'nq ntr'); tr.nh.e.textContent = 'Kẻ trộm'; nhan.push(tr.nh);
  function rinh(muc) { const l = muc || trom?.chon(toi); if (!l) { tr.cho = 60; return; } tr.l = l; const s = l.ry ? -1 : 1, w = l.to ? 23.4 : 10.2; tr.x = l.x + 3 * s; tr.z = l.z + w * s; tr.h = l.ry ? 0 : Đ; tr.tt = 'rinh'; tr.con = 80; if (!tr.dv) { tr.dv = new DienVien({ tron: 1, ten: 'trom', mu: 'len', mau_mu: '#1b1b1f', ao: '#2a2b30', quan: '#1d1f24', balo: '#3a3a34', da: '#d9a67c' }).gop(); W.add(tr.dv.g); } tr.dv.g.visible = true; trom.bao?.('rinh', l); }
  const v3 = new T.Vector3(); let dem = 0;
  function them(dt, t, { nghi = false } = {}) {
    const xa = toi.y > 100; dem -= dt; if (dem <= 0) { dem = .4; const ds = N.map(n => [n, Math.hypot(n.x - toi.x, n.z - toi.z)]).sort((a, b) => a[1] - b[1]); ds.forEach(([n, g], k) => { n.hien = !xa && k < toiDa && g < 75; if (n.hien && !n.dv) { if (!n.cho) { n.cho = 1; setTimeout(() => { if (het) return; n.dv = new DienVien({ tron: 1, ten: n.id, ...n.a.o }).gop(); n.dv.d = n.a.d; W.add(n.dv.g); }, k * 30); } } if (n.dv) n.dv.g.visible = n.hien; }); }
    for (const n of N) { const g = Math.hypot(n.x - toi.x, n.z - toi.z), gan = g < 4.5 && !xa; let di = 0; if (n.ban && n.ban < t) n.ban = 0;
      if (n.a.vong && !(gan && !n.ban) && !n.noi) { di = 1; n.p = (n.p + dt * n.a.v / 48.8) % 4; const [x, z] = pho.via(n.p, 23.2), nx = n.a.vong[0] * P + x, nz = n.a.vong[1] * P + z; const h = [Đ / 2, 0, -Đ / 2, Đ][Math.floor(n.p)]; n.x = nx; n.z = nz; n.hd = h; n.pha += dt * n.a.v * (n.a.chay ? 3.1 : 4.2); }
      const h = n.noi || (gan && !n.ban && !n.a.dam) ? Math.atan2(toi.x - n.x, toi.z - n.z) : n.a.vong ? n.hd ?? 0 : n.h; n.g = n.g === undefined ? h : n.g + Math.atan2(Math.sin(h - n.g), Math.cos(h - n.g)) * Math.min(1, dt * 5);
      if (n.dv && n.hien) { n.dv.g.position.set(n.x, n.y, n.z); n.dv.g.rotation.y = n.g; n.dv.d = n.noi ? (n.a.o.xach === 'gay' ? 'dung' : 'nghe') : n.a.d; n.dv.m = n.noi ? n.noi.mat || 'vui' : n.a.o.gia && n.id === 'ongcau' ? 'cang' : 'thuong'; n.dv.moi(dt, t, { di, pha: di ? n.pha : undefined, chay: n.a.chay ? di : 0, noi: !!n.noi?.noi, nhin: g < 7 ? v3.set(toi.x, toi.y + 1.55, toi.z) : null }); } }
    if (dam) for (let i = 0; i < ll.a.dam; i++) { const a = ll.h + (i % 6 - 2.5) * .42 + (i > 5 ? .2 : 0), q = 2.5 + Math.floor(i / 6) * 1.1 + (i % 3) * .18; dam.dat(i, xa ? null : { x: ll.x + Math.sin(a) * q, y: ll.y, z: ll.z + Math.cos(a) * q, huong: a + Đ, nhip: t * 1.7 + i, di: 0, dang: (Math.floor(t / 3) + i) % 5 === 0 ? 4 : i % 3 === 1 ? 2 : (Math.floor(t / 2) + i) % 7 === 0 ? 3 : 0 }); }
    // trộm
    if (trom && !nghi) { const g = Math.hypot(tr.x - toi.x, tr.z - toi.z); if (tr.tt === 'nghi') { tr.cho -= dt; if (tr.cho <= 0) rinh(); } else if (tr.tt === 'rinh') { if (!xa) tr.con -= dt; if (g < (trom.lai?.() ? 7 : 4.2) && !xa) { tr.tt = 'chay'; tr.con = 26; tr.h = Math.atan2(tr.x - toi.x, tr.z - toi.z); trom.bao?.('duoi', tr.l); } else if (tr.con <= 0) { tr.tt = 'chay'; tr.con = 26; tr.h = tr.l.ry ? Đ : 0; trom.pha?.(tr.l); } } else if (tr.tt === 'chay') { tr.con -= dt; if (g < 12) { const a = Math.atan2(tr.x - toi.x, tr.z - toi.z); tr.h += Math.atan2(Math.sin(a - tr.h), Math.cos(a - tr.h)) * Math.min(1, dt * .9); } const v = g > 26 ? 4.2 : 5.7, nx = tr.x + Math.sin(tr.h) * v * dt, nz = tr.z + Math.cos(tr.h) * v * dt; if (trom.can?.(nx, nz)) tr.h += dt * 9; else { tr.x = nx; tr.z = nz; } tr.pha += dt * 15; if (tr.con <= 0) { tr.tt = 'nghi'; tr.cho = 12 + r() * 10; if (tr.dv) tr.dv.g.visible = false; } } }
    if (tr.dv?.g.visible) { const c = tr.tt === 'chay', bi = tr.tt === 'bi'; tr.dv.g.position.set(tr.x, .1, tr.z); tr.dv.g.rotation.y = tr.h; tr.dv.d = bi ? 'khoanh' : c ? 'dung' : 'len'; tr.dv.m = bi ? 'buon' : 'cang'; tr.dv.moi(dt, t, { di: c ? 1 : 0, pha: c ? tr.pha : undefined, chay: c ? 1 : 0 }); }
  }
  let het = false;
  return { N, them, can, trom: tr, rinh, gan: () => { let b = null, bd = 3.3; for (const n of N) { const d = Math.hypot(n.x - toi.x, n.z - toi.z); if (n.hien && d < bd) { bd = d; b = n; } } return b; }, dong() { het = true; nhan.forEach(n => n.bo()); } };
}
