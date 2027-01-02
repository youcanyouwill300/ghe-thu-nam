// Vị trí thanh điều hướng: trái, phải, trên, dưới, hoặc nút bật ra danh sách. Chọn riêng cho từng giao diện.
// Chưa chọn, hoặc chọn trùng chỗ vốn có, thì dùng thanh của chính giao diện đó. Chọn chỗ khác thì dùng thanh chung ở đây (thanh.css).
import { $, $$ } from './util.js';
import { icon } from './icons.js';
import * as store from './store.js';
export const VT = { trai: 'Bên trái', phai: 'Bên phải', tren: 'Ở trên', duoi: 'Ở dưới', bung: 'Nút bật ra' };
// Chỗ vốn có của từng giao diện: [máy tính, điện thoại]
const GOC = { dem: ['trai', 'duoi'], nang: ['tren', 'duoi'], trinh: ['duoi', 'duoi'], gon: ['tren', 'tren'], sac: ['bung', 'bung'], pho: ['bung', 'bung'] };
const LS = 'ghe5:tb', root = document.documentElement, hep = matchMedia('(max-width:800px)');
const doc = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
const ghi = m => { try { localStorage.setItem(LS, JSON.stringify(m)); } catch { /* bỏ qua */ } };
export const chon = (ui = root.dataset.ui) => { const v = { ...doc(), ...store.get('cfg')?.tb }[ui]; return VT[v] ? v : ''; };
export const macDinh = (ui = root.dataset.ui) => GOC[ui][hep.matches ? 1 : 0];
export const dang = () => chon() || macDinh();
const rieng = () => { const v = chon(); return v && v !== macDinh() ? v : ''; };   // '' = dùng thanh của giao diện
let ve0 = () => { }, truoc = null;
export const khiDoi = f => { ve0 = f; hep.addEventListener('change', () => rieng() !== truoc && f()); };
export const lech = () => root.dataset.ui !== 'pho' && truoc !== null && rieng() !== truoc;   // máy khác vừa đổi
export function dat(v) { const ui = root.dataset.ui; ghi({ ...doc(), [ui]: v }); const p = store.patch('cfg', { k: 'cfg', tb: { [ui]: v } }); ve0(); return p; }

// Vẽ khung: trả về true nếu đã vẽ thanh chung
export function khung(el, U, N, link) {
  const v = truoc = rieng(); if (!v) { delete root.dataset.tb; el.innerHTML = U.shell(N); U.bind?.(el); return; }
  root.dataset.tb = v; U.shell(N);   // một số giao diện nhớ danh sách trang trong shell()
  const ds = `<nav aria-label="Chính" id="tb-ds">${N.map(n => link(n)).join('')}</nav>`;
  el.innerHTML = v === 'bung' ? `<div class="tb tb-bung"><button type="button" class="tb-n" aria-expanded="false" aria-controls="tb-ds" aria-label="Mở danh mục">${icon('menu')}${icon('dong')}<b data-due hidden></b></button>${ds}</div>` : `<div class="tb tb-${v}"><a class="brand" href="#ban">Ghế Thứ Năm</a>${ds}</div>`;
  U.phim?.();
  const t = $('.tb', el), b = $('.tb-n', el), mo = o => { t.classList.toggle('mo', o); b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', o ? 'Đóng danh mục' : 'Mở danh mục'); };
  if (!b) { const n = $('nav', t), xem = () => { const a = $('[aria-current]', n); if (a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; }; requestAnimationFrame(xem); addEventListener('hashchange', () => setTimeout(xem, 50)); return; }
  b.onclick = () => mo(!t.classList.contains('mo')); $('nav', t).onclick = e => e.target.closest('a') && mo(false);
  t.onkeydown = e => { if (e.key === 'Escape' && t.classList.contains('mo')) { mo(false); b.focus(); } };
  if (!khung.ngoai) { khung.ngoai = true; document.addEventListener('pointerdown', e => { const m = $('.tb.mo'); if (m && !m.contains(e.target) && !e.target.closest('.cd')) $('.tb-n', m).click(); }); }
}

const H = { trai: '<path class="k" d="M4 4h12v40H4z"/>', phai: '<path class="k" d="M56 4h12v40H56z"/>', tren: '<path class="k" d="M4 4h64v9H4z"/>', duoi: '<path class="k" d="M4 35h64v9H4z"/>', bung: '<circle class="k" cx="60" cy="12" r="6"/><path class="k" opacity=".45" d="M42 21h24v20H42z"/>' };
// Ô chọn trong trang Giao diện
export function oChon(el, xong) {
  const ve = () => {
    const n = dang(); el.innerHTML = `<h2>Thanh điều hướng</h2><p>Chọn chỗ đặt thanh cho giao diện đang dùng. Mỗi giao diện nhớ riêng, đổi là thấy ngay.</p><div class="tb-o" role="group" aria-label="Vị trí thanh điều hướng">${Object.entries(VT).map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${k === n}"><svg viewBox="0 0 72 48" aria-hidden="true"><rect x="1" y="1" width="70" height="46" rx="5"/>${H[k]}</svg><span>${t}</span></button>`).join('')}</div>`;
    $$('[data-v]', el).forEach(b => (b.onclick = () => { const k = b.dataset.v; xong(dat(k)); ve(); $(`[data-v=${k}]`, el).focus(); }));
  }; ve();
}
