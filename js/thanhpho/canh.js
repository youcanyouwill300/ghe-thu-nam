// Một thành phố, ba cách ở trong đó: nhìn từ trên cao, xuống phố đi bộ (dibo.js), mở từng căn nhà (monha.js).
// Cùng một cảnh 3D cho cả ba nên chuyển qua lại là máy quay bay, không phải tải trang khác.
import { San, T, U, itChuyenDong, kep } from '../ba-d/nen.js';
import { Pho, caoDat } from './pho.js';
import { dungSuCo } from './suco.js';

// Mỗi giao diện một giờ trong ngày và một chất màu riêng
const SAC = {
  dem: { gio: 18.8, sat: 1.25, phoi: 1.16, phoiDem: 2.2, loe: .8, uot: .55 }, nang: { gio: 9.4, sat: 1.34, phoi: 1.16, phoiDem: 2, loe: .45 }, trinh: { gio: 16.7, sat: 1.22, phoi: 1.12, phoiDem: 2, loe: .6 },
  gon: { gio: 13.2, sat: .16, phoi: 1.3, phoiDem: 2.3, loe: .3, vi: .15 }, sac: { gio: 11.6, sat: 1.7, phoi: 1.2, phoiDem: 2, loe: .5, vi: .3 },
};
// Trời trong thành phố đi theo đồng hồ của máy đang xem
export const gioMay = (d = new Date()) => d.getHours() + d.getMinutes() / 60;
const XA = [112, 128, 170, 225, 265, 300, 335, 380];   // tầm nhìn toàn cảnh theo bậc

export function moThanhPho(el, K, o = {}) {
  const mini = o.mini, tinh = itChuyenDong(), S = { ...(SAC[o.ui] || SAC.trinh) }; if (o.V) S.gio = o.gio ?? gioMay(); else if (o.ui === 'gon' && matchMedia('(prefers-color-scheme: dark)').matches) Object.assign(S, { gio: 18.7 });
  let che = null;   // chế độ đang giữ quyền điều khiển: đi bộ
  const san = new San(el, { ten: o.ten || 'Thành phố của bạn', suong: .00062, aoR: 1.5, muc: mini ? 1 : undefined, nhip: mini ? 30 : 0, giu: true, toanTrang: !mini, le: o.le, ...S, dk: { minDistance: 20, maxDistance: 620, maxPolarAngle: 1.42 },
    bam: (k, e) => (che ? che.bam(k, e) : bam(k, e)), lia: k => (che ? null : lia(k)), cham: () => { quay = 0; } });
  let quay = tinh ? 0 : o.quay || 0; san.cs.classList.add('canh3'); if (mini) san.cs.style.pointerEvents = 'none';
  const nhe = mini || san.muc < 2, pho = new Pho(san, K, { V: o.V, xe: mini ? 34 : nhe ? 64 : 100, nguoi: mini ? 60 : nhe ? 130 : 220, cay: mini ? 260 : nhe ? 380 : 760, bang: !mini, tinh, moi: tinh ? null : o.moi, xong: o.xong }); pho.dung();
  if (o.V && o.gio === undefined) { let c = 0; san.moi.push(dt => { if ((c += dt) < 20) return; c = 0; if (!gioRieng.dat) { S.gio = gioMay(); san.gio(S.gio); } }); }
  const toi = dungSuCo(pho, san, o.su || K.cho, tinh), at = Object.fromEntries(pho.ds.map(b => [b.id, [b.x, b.z]])), nha = id => pho.nha.get(id);

  /* máy quay */
  const V = (x, y, z) => new T.Vector3(x, y, z), rong = Math.max(0, ...pho.ds.map(b => Math.hypot(b.x, b.z))), goc = .66;
  const xa0 = Math.max(XA[pho.bc] * .82, rong * 1.3 + 110), toanCanh = (lau = 1.4) => san.bayToi(V(0, 4, rong ? 8 : 4), o.xa ? o.xa * 2 : xa0, goc, pho.bc < 2 ? 1.05 : 1.08, lau);
  const toiNha = (b, lau = 1.4) => { const c = nha(b.id).cao; san.bayToi(V(b.x, Math.min(c * .45, 20), b.z), 36 + c * 1.3, b.ry + (b.i % 2 ? .5 : -.5), 1.2, lau); };
  const fly = (x, z, d = 110, lau = 1.4) => san.bayToi(V(x, 5, z), d, undefined, 1.05, lau);
  const giu = o.at || o.moi; if (giu && nha(giu)) { toiNha(nha(giu).b, .01); } else toanCanh(.01);
  san.moi.push((dt, t) => {
    if (quay && !san.bay && !che && !o.dung?.()) { const d = san.c.position.clone().sub(san.k.target).applyAxisAngle(V(0, 1, 0), dt * quay); san.c.position.copy(san.k.target).add(d); }
    const q = san.k.target, r = Math.hypot(q.x, q.z), m = o.V ? Math.max(rong + 120, 430) : rong + 120; if (!che && r > m) { const k = m / r, dx = q.x * (k - 1), dz = q.z * (k - 1); q.x += dx; q.z += dz; san.c.position.x += dx; san.c.position.z += dz; }
    if (!che) { const y = Math.max(0, caoDat(san.c.position.x, san.c.position.z)) + 2.5; if (san.c.position.y < y) san.c.position.y = y; }
  });

  /* ghim nổi trên nhà bài học và trên khu đất kế tiếp */
  const ghims = []; if (!mini) {
    const n = pho.ds.length + 4, g = new T.InstancedMesh(new T.OctahedronGeometry(1.5, 0), new T.MeshStandardMaterial({ roughness: .35, emissive: '#ffffff', emissiveIntensity: .12 }), n), M = new T.Matrix4(), Q = new T.Quaternion(), Y = V(0, 1, 0), c = new T.Color(), A = V(0, 0, 0), B = V(0, 0, 0); g.frustumCulled = false; for (let i = 0; i < n; i++) g.setColorAt(i, c.set('#fff')); san.s.add(g); ghims.push(g);
    const ds = [...pho.ds.map(b => ({ b, y: nha(b.id).cao, c: b.cap > 2 ? '#f0b23a' : b.mau })), ...pho.ke.map(b => ({ b, y: 4, c: '#ffffff' }))];
    san.moi.push((dt, t) => { g.visible = !che; if (che) return; const tt = tinh ? 0 : t; ds.forEach((d, i) => { A.set(d.b.x, d.y, d.b.z); const k = d.b === chon ? 0 : kep(san.c.position.distanceTo(A) / 170, .4, 1.5); M.compose(A.set(d.b.x, d.y + 3.6 * k + Math.sin(tt * 1.6 + i) * .4, d.b.z), Q.setFromAxisAngle(Y, tt * .8 + i), B.set(k, k * 1.4, k)); g.setMatrixAt(i, M); g.setColorAt(i, c.set(d.c)); }); g.instanceMatrix.needsUpdate = true; g.instanceColor.needsUpdate = true; });
  }
  const vong = new T.Mesh(new T.RingGeometry(12.6, 13.6, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color('#ffd27a').multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false })); vong.position.y = .5; san.s.add(vong); let vm = 0, chon = null, nhV = null; san.moi.push(dt => { vong.material.opacity += ((che ? 0 : vm) - vong.material.opacity) * Math.min(1, dt * 8); vong.visible = vong.material.opacity > .01; });
  const nh = mini ? null : san.nhanDan('', () => (che ? null : nhV), 'nhc'), ten = (chu, v) => { if (nh) { nh.e.textContent = chu; nhV = v; } };
  function lia(k) { if (chon || mini) return; if (k?.vat?.m) { const l = k.vat; vong.position.set(l.x, .5, l.z); vong.scale.setScalar(l.to ? 1.9 : 1); vm = .9; ten(o.tenLo?.(l) || l.m.ten, V(l.x, l.cao + 4, l.z)); } else if (k?.vat?.s) { vong.scale.setScalar(1); const b = k.vat; vong.position.set(b.x, .5, b.z); vm = .9; ten(b.p ? o.chuKe?.(b.s) || '' : b.ten, V(b.x, b.p ? 5 : nha(b.id).cao + 3, b.z)); } else { vm = 0; nhV = null; } }
  function bo() { chon = null; san.theo = null; vm = 0; nhV = null; }
  function dat(b, bay = true) { bo(); chon = b; vong.scale.setScalar(b.to ? 1.9 : 1); if (b.m) { vong.position.set(b.x, .5, b.z); vm = .9; ten(o.tenLo?.(b) || b.m.ten, V(b.x, b.cao + 4, b.z)); if (bay) san.bayToi(V(b.x, Math.min(b.cao * .4, 14), b.z), (b.to ? 74 : 42) + b.cao * .9, b.ry - .45, 1.15, 1.3); return; } vong.position.set(b.x, .5, b.z); vm = .9; if (b.p) { if (bay) fly(b.x, b.z, 74); } else { ten(b.ten, V(b.x, nha(b.id).cao + 3, b.z)); if (bay) toiNha(b); } }
  function bam(k, e) {
    if (mini) return o.pick?.(k?.vat || null); quay = 0;
    if (monha?.mo) { if (k?.vat?.tang !== undefined) return monha.vao(k.vat.tang); const b = monha.mo; dongNha(); return o.pick?.(b); }
    if (!k) { const co = !!chon; bo(); o.pick?.(null); const p = !co && e && san.dat(e); if (p && Math.hypot(p.x, p.z) < (o.V ? 420 : rong + 90)) { const s = san.c.position.clone().sub(san.k.target); san.bayToi(V(p.x, 4, p.z), Math.max(50, s.length() * .55), Math.atan2(s.x, s.z), 1.15, 1.2); } return; }
    if (k.vat) { dat(k.vat); return o.pick?.(k.vat); }
    bo(); chon = k; const { dong: D, i } = k, lay = () => { const v = D.vt[i]; return v ? V(v.x, (v.y || 0) + 1.3, v.z) : null; }, v = lay(); o.pick?.({ dan: D.loai || 'nguoi', i, nu: !D.loai && D.k[i] === 1, b: pho.ds.length ? pho.ds[(i * 7) % pho.ds.length] : null });
    if (v) { const s = san.c.position.clone().sub(san.k.target); san.bayToi(v, D.loai ? 26 : 13, Math.atan2(s.x, s.z), 1.2, 1.2); setTimeout(() => { if (chon === k) san.theo = lay; }, 1250); }
  }

  /* mở nhà và xuống phố: chỉ tải khi dùng tới */
  let monha = null; const gioRieng = { dat: false };
  async function moNha(id, tang) { const b = nha(id)?.b; if (!b) return null; if (che) await len(); const m = await import('./monha.js'); if (san.het) return null; monha ||= m.taoMoNha(san, pho); dat(b, false); nhV = null; vm = 0; chon = b; monha.moRa(b, tang); return monha; }
  const dongNha = () => { const b = monha?.mo; monha?.dong(); if (b) dat(b); };
  const nen = { suong: san.o.suong, fov: san.o.fov };
  let diLuu = null;
  async function xuong(t = {}) {   // xuống phố
    if (che) return che; monha?.dong(); bo(); quay = 0; const m = await import('./dibo.js'); if (san.het) return null;
    const d = await m.taoDiBo(san, pho, K, { ...t, luu: diLuu, el }); if (san.het) return null; const p = d.cho(); san.bayToi(V(p.x, 1.8, p.z), 9, p.yaw, 1.32, tinh ? .01 : 1.5); const g0 = san.g, g1 = gioRieng.dat || o.V ? g0 : o.ui === 'gon' ? g0 : 18.5; const t0 = performance.now();
    await new Promise(r => { const f = () => { if (san.het) return r(); const k = tinh ? 1 : Math.min(1, (performance.now() - t0) / 1500); if (g1 !== g0) san.gio(g0 + (g1 - g0) * k); k < 1 ? requestAnimationFrame(f) : r(); }; f(); }); if (san.het) return null;
    san.bay = null; san.k.enabled = false; san.o.fov = 52; san.c.near = .15; san.s.fog.density = .0026; san.o.bongMin = 46; san.o.tamBong = () => d.vt; san.o.tamNguoi = 40; san.ongkinh(); san.gio(san.g); che = d; d.vao(); return d;
  }
  async function len() {   // trở lên cao
    if (!che) return; const d = che; diLuu = d.ra(); che = null; san.o.fov = nen.fov; san.c.near = .5; san.s.fog.density = nen.suong; san.o.bongMin = undefined; san.o.tamBong = undefined; san.o.tamNguoi = undefined; san.ongkinh(); san.k.target.set(d.vt.x, 2, d.vt.z); san.k.enabled = true; if (!gioRieng.dat) san.gio(S.gio); toanCanh();
  }

  /* nhãn bên ngoài bám theo toạ độ 3D */
  if (o.frame) { const v = V(0, 0, 0); san.moi.push(() => o.frame((x, y, z) => { v.set(x, y, z).project(san.c); return v.z < 1 ? [(v.x + 1) / 2 * san.w, (1 - v.y) / 2 * san.h] : null; })); }
  san.chay();
  return {
    san, pho, at, next: pho.ke.map(b => ({ s: b.s, p: [b.x, b.z] })), fly: (x, z, d) => fly(x, z, d), xem: (id, bay) => { const b = nha(id)?.b; if (b) { monha?.dong(); dat(b, bay); } return b; }, bo,
    toi: e => { bo(); quay = 0; fly(...toi(e)); }, zoom: f => { san.theo = null; const s = new T.Spherical().setFromVector3(san.c.position.clone().sub(san.k.target)); san.bayToi(san.k.target.clone(), kep(s.radius * f, 20, 620) / (san.w / san.h < .8 ? 1.35 : 1), s.theta, s.phi, .45); }, turn: a => { const s = new T.Spherical().setFromVector3(san.c.position.clone().sub(san.k.target)); san.bayToi(san.k.target.clone(), s.radius / (san.w / san.h < .8 ? 1.35 : 1), s.theta + a, s.phi, .7); },
    top: () => { const s = new T.Spherical().setFromVector3(san.c.position.clone().sub(san.k.target)); san.bayToi(san.k.target.clone(), s.radius / (san.w / san.h < .8 ? 1.35 : 1), s.theta, s.phi < .5 ? 1.08 : .12, 1); }, home: () => { monha?.dong(); bo(); o.pick?.(null); toanCanh(); },
    gio: g => { if (g === undefined) return san.g; gioRieng.dat = true; san.gio(g); }, gioMay() { gioRieng.dat = false; S.gio = gioMay(); san.gio(S.gio); }, xemLo: (id, bay) => { const l = [...pho.lo.values()].find(l => l.m.id === id || (id === 'nha' && l.toi)); if (l) { monha?.dong(); dat(l, bay); } return l; }, moNha, dongNha, xuong, len, get di() { return che; }, get dangDi() { return !!che; },
    kill() { che?.ra(); che = null; const vl = new Set(); san.s.traverse(x => [].concat(x.material || []).forEach(m => vl.add(m))); san.dong2(); vl.forEach(m => m.dispose()); },
  };
}
