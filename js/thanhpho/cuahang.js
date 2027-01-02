// Quầy mua sắm: danh sách bên phải, món đang xem quay ba chiều bên trái. Mở từ nút "Xây và mua" hoặc bước vào một cửa tiệm.
import { hai } from '../ten.js';
import { T } from '../ba-d/nen.js';
import { Khoi, trongCay } from '../ba-d/do.js';
import { taoXe } from '../ba-d/xe.js';
import { nhaToi, DO } from './nhatoi.js';
import { xayMon, haTang } from './mua.js';
import { xoa } from './pho.js';
import { NHOM, MON, VAT, MAUXE, CUA, mon, usd, chan, mua, tieu, chonXe } from './kinhte.js';
import { esc } from '../util.js';
import { icon } from '../icons.js';
const HANG = ['Bình dân', 'Khá', 'Hạng sang', 'Thể thao'], anh = new Map();
const TIEN = '💵';

// Một máy vẽ nhỏ dùng chung cho ảnh danh sách và món đang xem
function mayVe() {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new T.Scene(), c = new T.PerspectiveCamera(26, 1.6, .1, 600), n = new T.DirectionalLight('#fff3dc', 3), p = new T.PMREMGenerator(r), ph = new T.Scene(); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; n.castShadow = true; n.shadow.mapSize.set(1024, 1024); n.shadow.normalBias = .03;
  ph.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){float y=normalize(v).y;vec3 a=mix(vec3(.62,.6,.56),vec3(.75,.86,1.),smoothstep(-.1,.5,y));a+=vec3(1.6)*smoothstep(.75,.8,y)*step(abs(normalize(v).x),.35);gl_FragColor=vec4(a,1.);}' }))); s.environment = p.fromScene(ph, .02).texture; s.environmentIntensity = .75; s.add(n, n.target, new T.HemisphereLight('#dfeaf5', '#8a7f70', .5)); const nen = new T.Mesh(new T.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .22 })); nen.receiveShadow = true; s.add(nen);
  let g = null, B, tam, R; const dat = m => { if (g) { s.remove(g); xoa(g); } g = m; s.add(g); g.traverse(x => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; } }); B = new T.Box3().setFromObject(g); tam = B.getCenter(new T.Vector3()); R = Math.max(.4, B.getSize(new T.Vector3()).length() / 2); nen.scale.setScalar(R * 2.2); nen.position.set(tam.x, B.min.y - .005, tam.z); n.position.set(tam.x + R * 1.6, tam.y + R * 2.6, tam.z + R * 1.9); n.target.position.copy(tam); const S = n.shadow.camera; S.left = S.bottom = -R * 1.25; S.right = S.top = R * 1.25; S.near = .01; S.far = R * 7; S.updateProjectionMatrix(); };
  const ve = (a, w, h, cao = .32, gan = 1) => { r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); const d = R / Math.sin(13 * Math.PI / 180) * .86 * gan * (w / h < 1 ? h / w : 1); c.position.set(tam.x + Math.sin(a) * Math.cos(cao) * d, tam.y + Math.sin(cao) * d, tam.z + Math.cos(a) * Math.cos(cao) * d); c.lookAt(tam); c.near = d * .02; c.far = d * 6; c.updateProjectionMatrix(); r.render(s, c); };
  return { r, dat, ve, bo() { if (g) xoa(g); p.dispose(); r.dispose(); r.forceContextLoss?.(); } };
}
function hinhMon(m, mau, V) {
  if (m.loai === 'xe') return taoXe(m.id, mau || MAUXE[(m.gia / 1000 | 0) % MAUXE.length]).g;
  if (m.loai === 'trong') { const k = new Khoi(); DO[m.id][1](k, { sach: 12 }); return k.xong(); }
  if (m.loai === 'nha') { const co = new Set(V.co); let x = m; while (x) { co.add(x.id); x = x.can && mon(x.can); } const q = nhaToi(co); if (q.cay.length) q.g.add(trongCay(q.cay)); return q.g; }
  if (m.loai === 'cong') { const g = haTang({ oo: new Set(['0,0', '1,0']), bc: 2, san: { g: 10 } }, { co: new Set([m.id]) }).g; if (m.id === 'hocv') return xayMon(m, true).g; if (!g.children.length) { const k = new Khoi(); k.hop(0, 0, 0, 40, .3, 14, '#4a4d50'); for (let i = -4; i < 5; i++) k.hop(i * 4.4, .31, 0, 2.2, .02, .3, '#f2e6b8'); for (const s of [-1, 1]) { k.hop(0, 0, s * 9, 40, .6, 4, '#cfc8ba'); for (let i = -3; i < 4; i++) { k.tru(i * 5.6, .6, s * 9, .16, .12, 2.4, '#7a5a3c', 'dac', 8); k.cau(i * 5.6, 3.6, s * 9, 1.5, '#5d8f4a'); } } return k.xong(); } return g; }
  const q = xayMon(m, true); if (q.cay.length) q.g.add(trongCay(q.cay)); return q.g;
}
const VI = { co: () => 'Đã có', can: m => `Cần có ${giuaTen(mon(m.can).ten)} trước`, nha: () => 'Xây xong nhà mình trước đã', cho: V => `Garage đầy, đang chứa ${V.xe.length} xe`, tien: (m, V) => `Còn thiếu ${usd(m.gia - V.con)}` };
const giuaTen = s => s[0].toLowerCase() + s.slice(1);

// o: { el, V(), tab, ban (cửa tiệm đang đứng), ten, mon, xong(id, món), dong(), hong, sua(h) }
export function moCuaHang(o) {
  const hop = document.createElement('section'); hop.className = 'ch'; hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-label', o.ten || 'Xây và mua'); o.el.append(hop);
  let V = o.V(), tab = o.tab || (V.xongNha ? 'trong' : 'nha'), chon = o.mon || null, mau = null, may = null, het = false, cho = null, goc = .7, cs, hangA = []; const hep = () => hop.clientWidth < 760, tabs = o.ban === 'xe' ? ['xe'] : o.ban ? ['vat'] : Object.keys(NHOM);
  if (o.ban === 'xe') tab = 'xe'; else if (o.ban) tab = 'vat'; try { may = mayVe(); } catch { may = null; }
  const ds = () => (tab === 'vat' ? (VAT[o.ban] || []).map(([ten, gia], i) => ({ id: 'v' + i, loai: 'vat', ten, gia, ke: '' })) : MON.filter(m => m.loai === tab)), sao = m => (m.loai === 'vat' ? (V.con < m.gia ? 'tien' : null) : chan(m, V));
  const nhan = m => { const c = sao(m); return c === 'co' ? 'Đã có' : usd(m.gia); };
  function ve() {
    V = o.V(); const L = ds(); if (!chon || !L.some(m => m.id === chon)) chon = (L.find(m => !sao(m)) || L.find(m => sao(m) !== 'co') || L[0])?.id; const nh = {}; L.forEach(m => (nh[m.hang ?? 0] ||= []).push(m)); const cu = hop.querySelector('.ch-d')?.scrollTop || 0;
    hop.innerHTML = `<header><h2>${o.ten ? hai(o.ten) : 'Xây và mua'}</h2><p class="ch-v" title="Tiền của bạn">${TIEN} <b>${usd(V.con)}</b></p><button class="x" aria-label="Đóng">${icon('dong')}</button></header>
      ${tabs.length > 1 ? `<nav>${tabs.map(t => `<button data-t="${t}" aria-pressed="${t === tab}">${NHOM[t]}</button>`).join('')}</nav>` : ''}
      <div class="ch-x">${tab === 'vat' ? '' : '<canvas></canvas>'}<div class="ch-t"></div></div>
      <div class="ch-d">${tab === 'xe' && V.xe.length ? `<h3>Xe của bạn, ${V.xe.length}/${V.cho} chỗ</h3><ul class="ch-c">${V.xe.map(x => `<li><button data-xe="${x.id}" aria-pressed="${x.id === V.dang}"><i style="background:${x.c || '#e9ebec'}"></i>${hai(x.mon.ten)}<small>${x.id === V.dang ? 'Đang đi' : 'Chọn đi chiếc này'}</small></button></li>`).join('')}</ul>` : ''}${Object.entries(nh).map(([h, l]) => `${tab === 'xe' ? `<h3>${HANG[h]}</h3>` : ''}<ul class="ch-l${tab === 'vat' ? ' chu' : ''}">${l.map(m => `<li><button data-m="${m.id}" aria-pressed="${m.id === chon}" class="${sao(m) === 'co' ? 'co' : sao(m) ? 'kho' : ''}">${tab === 'vat' ? '' : `<img alt="" data-a="${m.id}" ${anh.has(khoa(m)) ? `src="${anh.get(khoa(m))}"` : ''}>`}<b>${hai(m.ten)}</b><small>${nhan(m)}</small></button></li>`).join('')}</ul>`).join('')}</div>`;
    hop.querySelector('.ch-d').scrollTop = cu; hop.querySelector('.x').onclick = dong; hop.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { tab = b.dataset.t; chon = null; mau = null; ve(); hop.querySelector(`[data-t="${tab}"]`)?.focus(); }));
    hop.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => { chon = b.dataset.m; mau = null; hop.querySelectorAll('[data-m]').forEach(q => q.setAttribute('aria-pressed', q === b)); chiTiet(); })); hop.querySelectorAll('[data-xe]').forEach(b => (b.onclick = () => { chonXe(b.dataset.xe); o.xong?.(b.dataset.xe, null); ve(); }));
    cs = hop.querySelector('canvas'); chiTiet(); hangA = [...hop.querySelectorAll('img[data-a]:not([src])')]; veAnh();
  }
  const khoa = m => (m.loai === 'nha' ? m.id + [...V.co].filter(x => mon(x)?.loai === 'nha').length : m.id);
  function veAnh() { if (het || !may) return; clearTimeout(cho); cho = setTimeout(() => { const i = hangA.shift(); if (!i || het) { if (!het) lai(); return; } if (i.isConnected) { const m = mon(i.dataset.a); try { may.dat(hinhMon(m, null, V)); may.ve(m.loai === 'xe' ? .85 : .55, 240, 150, m.loai === 'xe' ? .2 : .34, m.loai === 'cong' ? .8 : .92); const u = may.r.domElement.toDataURL('image/webp', .85); anh.set(khoa(m), u); i.src = u; } catch (e) { console.warn('Không vẽ được', m.id, e); } } veAnh(); }, 16); }
  let dangXem = ''; function lai() { dangXem = ''; xemMon(); }
  function xemMon() { const m = mon(chon); if (!m || !may || hangA.length) return; const k = m.id + (mau || '') + V.co.size; if (k === dangXem) return; dangXem = k; may.dat(hinhMon(m, mau, V)); }
  function chiTiet() {
    const t = hop.querySelector('.ch-t'), m = ds().find(m => m.id === chon); if (!m) return; const c = sao(m);
    if (m.loai === 'vat') { t.innerHTML = `<h3>${hai(m.ten)}</h3><p>${usd(m.gia)}</p><p class="row"><button class="main" ${c ? 'disabled' : ''}>${c ? 'Chưa đủ tiền' : 'Mua'}</button></p><p class="note" aria-live="polite"></p>`; const b = t.querySelector('button'); b.onclick = async () => { b.disabled = true; tieu(m.ten, m.gia); o.xong?.(null, m); V = o.V(); hop.querySelector('.ch-v b').textContent = usd(V.con); t.querySelector('.note').textContent = `Bạn đã mua: ${m.ten}.`; setTimeout(() => { b.disabled = V.con < m.gia; }, 700); }; return; }
    if (m.loai === 'xe') mau ||= MAUXE[(m.gia / 1000 | 0) % MAUXE.length];
    t.innerHTML = `<h3>${hai(m.ten)}</h3><p>${esc(m.ke)}</p>${m.loai === 'xe' ? `<p class="ch-m" role="group" aria-label="Màu xe">${MAUXE.map((x, i) => `<button data-c="${x}" style="background:${x}" aria-pressed="${x === mau}" aria-label="Màu số ${i + 1}"></button>`).join('')}</p>` : ''}<p class="row"><button class="main" ${c ? 'disabled' : ''}>${c ? VI[c](c === 'cho' ? V : m, V) : `Mua, ${usd(m.gia)}`}</button>${c === 'tien' ? '<a class="lnk" href="#ban">Học thêm để có tiền</a>' : c === 'can' ? `<button class="ghost" data-can="${m.can}">Xem ${esc(giuaTen(mon(m.can).ten))}</button>` : c === 'nha' ? '<button class="ghost" data-can="nha">Xem nhà của bạn</button>' : c === 'cho' && !V.co.has('gara8') ? '<button class="ghost" data-can="gara">Nới garage</button>' : ''}</p>`;
    t.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { mau = b.dataset.c; t.querySelectorAll('[data-c]').forEach(q => q.setAttribute('aria-pressed', q === b)); xemMon(); })); const q = t.querySelector('[data-can]'); if (q) q.onclick = () => { let d = q.dataset.can; if (d === 'nha') d = CUA.find(x => !V.co.has(x)) || 'mong'; if (d === 'gara') d = ['gara', 'gara4', 'gara8'].find(x => !V.co.has(x)) || 'gara'; if (o.ban) { dong(); return o.mo?.(d); } tab = mon(d).loai; chon = d; ve(); };
    const b = t.querySelector('.main'); let hoi = 0; b.onclick = () => { if (b.disabled) return; if (!hoi && m.gia >= 20000) { hoi = 1; b.textContent = `Bấm lần nữa để trả ${usd(m.gia)}`; setTimeout(() => { if (b.isConnected && hoi) { hoi = 0; b.textContent = `Mua, ${usd(m.gia)}`; } }, 3500); return; } hoi = 0; b.disabled = true; const [id, p] = mua(m, m.loai === 'xe' ? mau : undefined); p?.catch?.(() => {}); o.xong?.(id, m); ve(); const n = hop.querySelector('.ch-t'); n.insertAdjacentHTML('afterbegin', `<p class="ch-o" role="status">${icon('sao')}Đã mua ${esc(giuaTen(m.ten))}.</p>`); if (['bds', 'tiem', 'cong', 'nha'].includes(m.loai) && o.toi) { n.querySelector('.row')?.insertAdjacentHTML('beforeend', '<button class="ghost" data-toi>Ra xem ngay</button>'); const x = n.querySelector('[data-toi]'); if (x) x.onclick = () => { dong(); o.toi(m); }; } };
    xemMon();
  }
  let tg = performance.now(); const vong = now => { if (het) return; requestAnimationFrame(vong); const dt = Math.min(.05, (now - tg) / 1000); tg = now; if (!cs?.isConnected || !may || hangA.length || !dangXem) return; if (!keo) goc += dt * .35; const w = cs.clientWidth, h = cs.clientHeight; if (!w || !h) return; const q = Math.min(1.5, devicePixelRatio || 1), m = mon(chon); may.ve(goc, Math.round(w * q), Math.round(h * q), m?.loai === 'xe' ? .2 : .36, m?.loai === 'xe' ? .8 : .88); if (cs.width !== Math.round(w * q) || cs.height !== Math.round(h * q)) { cs.width = Math.round(w * q); cs.height = Math.round(h * q); } const g = cs.getContext('2d'); g.clearRect(0, 0, cs.width, cs.height); g.drawImage(may.r.domElement, 0, 0); }; let keo = null;
  hop.addEventListener('pointerdown', e => { if (e.target === cs) keo = e.clientX; }); hop.addEventListener('pointermove', e => { if (keo !== null) { goc -= (e.clientX - keo) * .01; keo = e.clientX; } }); for (const q of ['pointerup', 'pointerleave', 'pointercancel']) hop.addEventListener(q, () => { keo = null; });
  const phim = e => { if (e.key === 'Escape') { e.stopPropagation(); dong(); } }; hop.addEventListener('keydown', phim);
  function dong() { if (het) return; het = true; clearTimeout(cho); may?.bo(); hop.remove(); o.dong?.(); }
  ve(); requestAnimationFrame(vong); hop.querySelector('.x').focus({ preventScroll: true }); return { dong, ve };
}
