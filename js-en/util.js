// Tiện ích chung: DOM, ngày giờ, chữ.
export const LANG = 'en';   // bản dựng app/js-en đổi thành 'en' (scripts/dich-js.mjs)
export const KHO = LANG === 'en' ? 'content-en/' : 'content/';
export const web = () => !window.claude?.use;   // true = web riêng, ai mở cũng được; false = trang nằm trong claude.ai
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// chỉ hỗ trợ **đậm**; mọi thứ khác là chữ thường
export const md = v => esc(v).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const paras = a => (Array.isArray(a) ? a : [a]).map(p => `<p>${md(p)}</p>`).join('');
export const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dayDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k, n) => { const d = dayDate(k); d.setDate(d.getDate() + n); return dayKey(d); };
export const daysBetween = (a, b) => Math.round((dayDate(b) - dayDate(a)) / 864e5);
export const viDate = k => { const d = dayDate(k); return `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()]}, ${d.getMonth() + 1}/${d.getDate()}`; };
// ngày đứng giữa câu: tiếng Việt viết thường, tiếng Anh giữ chữ hoa
export const giua = s => (LANG === 'en' ? s : s.toLowerCase());
export const ngayGiua = k => giua(viDate(k));
export const fmt = (n, digits = 0) => Number(n).toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
export const money = n => (n < 0 ? '−$' : '$') + fmt(Math.abs(n));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const words = s => (s.trim().match(/\S+/g) || []).length;
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// bản tiếng Anh chưa có tệp nào thì dùng tạm tệp tiếng Việt
export const getJSON = async p => { let r = await fetch(p.replace(/^content\//, KHO)); if (!r.ok && LANG === 'en') r = await fetch(p); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };

let toastTimer;
export function toast(t) {
  let el = $('#toast');
  el.textContent = t; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 4200);
}

// Hộp thoại trong trang (khung claude.ai chặn alert/confirm)
export function dialog(html, bind) {
  const d = document.createElement('dialog');
  d.className = 'dlg'; d.innerHTML = html;
  document.body.append(d);
  const close = () => { d.close(); d.remove(); };
  d.addEventListener('cancel', e => { e.preventDefault(); if (!d.dataset.hard) close(); });
  bind?.(d, close); d.showModal();
  return close;
}
