// Giữ mỗi trang trong một màn hình: gom phần dài thành thẻ bấm, chia danh sách dài thành từng trang vừa khung nhìn. Dùng chung cho năm giao diện.
import { $, $$, esc } from './util.js';
import { icon } from './icons.js';
const SUBJ = ['sales', 'marketing', 'taxes', 'social'];
let DS = [];   // các danh sách đang chia trang ở trang hiện tại
const song = d => d.neo.isConnected;
// Thanh điều hướng nằm dưới đáy che mất bao nhiêu
const day = () => { const e = document.elementsFromPoint(innerWidth / 2, innerHeight - 6).find(x => x.closest('#shell')); if (!e) return 0; let n = e; while (n.parentElement && n.parentElement.id !== 'shell') n = n.parentElement; const r = n.getBoundingClientRect(); return r.height < innerHeight / 2 ? innerHeight - Math.min(innerHeight, ...[e, n].map(x => x.getBoundingClientRect()).filter(r => r.height > 20).map(r => r.top)) : 0; };

// neo: phần tử đứng ngay trước nút chuyển trang; muc: hàm trả về các mục, theo thứ tự trên trang; dau: mục cần thấy trước tiên
export function chia(neo, muc, { dau, ten = 'Trang' } = {}) {
  const d = { neo, muc, dau, ten, i: 0, nav: null, moi: true }; DS = DS.filter(x => song(x) && x.neo !== neo); DS.push(d); tinh(d); return { lai: () => { d.i = 0; d.moi = true; tinh(d); } };
}
function tinh(d) {
  if (!song(d)) return; const L = d.muc().filter(e => e && !e.hidden); d.nav?.classList.add('tr-an'); L.forEach(e => e.classList.remove('tr-an')); bocLai(d);
  const O = L.map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.height > 0); d.P = []; if (!O.length) return;   // đang nằm trong thẻ chưa mở: lúc mở sẽ tính lại
  const dinh = O[0][1].top + scrollY, H = innerHeight - day(), con = H - dinh - 76, cao = Math.max(con > H * .46 ? con : H - 190, 260); let p = [], t0 = O[0][1].top, hang = null;
  O.forEach(([e, r], k) => {
    const moi = hang === null || r.top > hang + 4;   // đầu một hàng mới
    if (moi) { hang = r.top; let b = r.bottom; for (let j = k + 1; j < O.length && O[j][1].top <= hang + 4; j++) b = Math.max(b, O[j][1].bottom); if (p.length && b - t0 > cao) { let t = []; while (p.length > 1 && /^H\d$/.test(p.at(-1).tagName)) t.unshift(p.pop()); d.P.push(p); p = t; t0 = (t[0] || e).getBoundingClientRect().top; } }
    p.push(e);
  }); if (p.length) d.P.push(p);
  if (d.moi) { d.moi = false; const x = d.dau?.(); d.i = Math.max(0, x ? d.P.findIndex(q => q.includes(x)) : 0); } d.i = Math.min(d.i, d.P.length - 1); hien(d);
}
// Nhóm nào không còn mục nào hiện thì giấu luôn cả khung và tiêu đề của nhóm
const bocLai = d => { const V = new Set(d.muc().map(e => e.parentElement)); for (const v of V) { if (v.contains(d.neo) && v !== d.neo) continue; const c = [...v.children].filter(e => !e.hidden && !e.classList.contains('tr-an')), an = !c.length, t = v.previousElementSibling, s = v.closest('[data-nhom]'); v.classList.toggle('tr-an', an); if (s) s.classList.toggle('tr-an', ![...s.querySelectorAll(':scope>div>*')].some(e => !e.classList.contains('tr-an'))); else if (t && /^H\d$/.test(t.tagName) && !d.muc().includes(t)) t.classList.toggle('tr-an', an); } };
function hien(d) {
  d.P.forEach((p, k) => p.forEach(e => e.classList.toggle('tr-an', k !== d.i))); bocLai(d);
  if (d.P.length < 2) return d.nav?.remove(), void (d.nav = null);
  if (!d.nav?.isConnected) { d.nav = document.createElement('nav'); d.nav.className = 'trg'; d.nav.setAttribute('aria-label', 'Chuyển trang'); d.nav.dataset.kotn = ''; d.neo.after(d.nav); d.nav.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.i = Math.max(0, Math.min(d.P.length - 1, b.dataset.k ? +b.dataset.k : d.i + +b.dataset.b)); hien(d); const t = d.P[d.i][0].getBoundingClientRect().top; if (t < 0 || t > innerHeight * .8) scrollTo({ top: scrollY + t - 90 }); (d.nav.querySelector(`[data-b="${b.dataset.b}"]:not(:disabled)`) || d.nav.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true }); }; }
  const n = d.P.length; d.nav.classList.remove('tr-an'); d.nav.innerHTML = `<button type="button" data-b="-1" aria-label="Trang trước" ${d.i ? '' : 'disabled'}>${icon('lui')}</button>${n < 9 ? d.P.map((_, k) => `<button type="button" data-k="${k}" class="so2" aria-label="Trang ${k + 1}" ${k === d.i ? 'aria-current="page"' : ''}>${k + 1}</button>`).join('') : `<span aria-live="polite">${d.i + 1} / ${n}</span>`}<button type="button" data-b="1" aria-label="Trang sau" ${d.i < n - 1 ? '' : 'disabled'}>${icon('di')}</button>`;
}
export const lai = () => { DS = DS.filter(song); DS.forEach(tinh); };
let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(lai, 180); });

// Thẻ bấm: mỗi thẻ hiện một nhóm phần tử, các nhóm khác giấu đi
export function the(truoc, ds, chon = 0) {
  ds = ds.filter(x => x.el.length); if (ds.length < 2) return; const n = document.createElement('div'); n.className = 'tbs'; n.setAttribute('role', 'tablist'); n.dataset.kotn = '';
  n.innerHTML = ds.map((x, i) => `<button type="button" role="tab" data-the="${x.k}" class="${x.c || ''}" aria-selected="${i === chon}">${x.i ? icon(x.i) : ''}<span>${esc(x.t)}</span>${x.n ? `<em>${x.n}</em>` : ''}</button>`).join(''); truoc.before(n);
  const mo = i => { $$('button', n).forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; }); ds.forEach((x, j) => x.el.forEach(e => e.classList.toggle('the-an', j !== i))); ds[i].el.forEach(e => e.classList.remove('the-an')); lai(); };
  $$('button', n).forEach((b, i) => { b.onclick = () => mo(i); b.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); const j = (i + k + ds.length) % ds.length; mo(j); $$('button', n)[j].focus(); } }; }); mo(chon); return mo;
}

// Trang môn: bài học, dụng cụ, đấu tập thành ba thẻ
export function mon(app) {
  const T = $('#tool', app), S = $('#sps', app); if (!T || !S) return; let host = T.parentElement; while (host !== app && (!host.contains(S) || host.querySelectorAll('a[href^="#hoc-"]').length < 3)) host = host.parentElement;
  const B = [], C = [], D = [], co = 'a[href^="#hoc-"]';
  for (const e of host.children) {
    if (e.contains(T) && e.contains(S)) { const q = [...e.children]; C.push(e, ...q.filter(x => x.contains(T))); D.push(e, ...q.filter(x => x.contains(S))); }
    else if (e.contains(T)) C.push(e); else if (e.contains(S)) D.push(e); else if (/^H\d$/.test(e.tagName) && e.nextElementSibling === S) D.push(e);
    else if (e.id === 'nextup' || e.matches('.hd1,.r-ch,.s-mo,table,ol,.n-tr') || (/^H\d$/.test(e.tagName) && e.nextElementSibling?.querySelector(co))) B.push(e);
  }
  if (!B.length) return; const c = SUBJ.find(s => location.hash === '#' + s); the(B[0], [{ k: 'bai', c, i: 'hoc', t: 'Bài học', el: B }, { k: 'dc', c, i: 'viec', t: 'Dụng cụ', el: C }, { k: 'dau', c, i: 'dau', t: 'Đấu tập', el: D }]);
  const ds = () => B.flatMap(e => (e.matches('.r-ch') ? [...e.children] : /^H\d$/.test(e.tagName) ? [e] : e.matches('.hd1,#nextup') ? [] : [...e.querySelectorAll('tbody tr,li,a')].filter(x => x.matches('tr,li') || !x.closest('li,tr')))), cuoi = B.filter(e => e.id !== 'nextup').at(-1);
  B.forEach(e => e.matches('.s-mo') && (e.dataset.nhom = '')); chia(cuoi, ds, { dau: () => ds().find(x => x.matches('.ke') || x.querySelector(':scope>.ke')) }); loc(app);
  return () => { const q = $('#sps', app), i = () => [...q.querySelectorAll('tbody tr,a')].filter(x => x.matches('tr') || !x.closest('tr')); chia(q, i); };
}
// Trang đấu tập: mỗi môn một thẻ
export function dau(app, P) {
  const G = [...$$('section', app)].filter(e => e.querySelector('a[href^="#dau-"]:not([href="#dau-that"])') && !e.querySelector('section')); const muc = g => [...g.querySelectorAll('tbody tr,a')].filter(x => x.matches('tr') || !x.closest('tr'));
  if (G.length > 1) { const L = G.map(g => SUBJ.find(s => g.querySelector(`a[href^="#dau-${s}"]`))), o = G[0].parentElement; o.classList.add('mot'); the(G[0], G.map((g, i) => ({ k: L[i], c: L[i], i: L[i], t: P[L[i]].subject, el: [g] }))); G.forEach(g => chia(g.lastElementChild, () => muc(g))); }
  else { const b = $('.g-b', app); if (b) chia(b, () => [...b.querySelectorAll('tbody tr')]); loc(app); }
}
const loc = app => $$('[data-loc]', app).forEach(b => b.addEventListener('click', () => setTimeout(() => { DS.filter(song).forEach(d => { d.i = 0; }); lai(); })));
