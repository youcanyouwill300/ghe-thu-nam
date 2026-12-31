// Nhờ Claude trên web riêng: app chép sẵn nội dung, người học dán vào Claude của mình, rồi dán câu trả lời về đây.
// Không khoá API, không ví: câu hỏi chạy bằng gói của tài khoản đang đăng nhập bên Claude. Ai chưa có Claude thì dán vào AI khác vẫn được.
import { $, esc, dialog, toast } from './util.js';
import { icon } from './icons.js';

const CLAUDE = 'https://claude.ai/new';
export function chep(t) {   // chép ngay trong lần bấm, để trình duyệt không chặn khi mở tab mới
  const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;opacity:0';
  (document.querySelector('dialog[open]') || document.body).append(a); const cu = document.activeElement; a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* thử cách dưới */ } a.remove(); cu?.focus?.({ preventScroll: true });
  if (!ok) navigator.clipboard?.writeText(t).catch(() => toast('Trình duyệt không cho chép. Mở mục Xem nội dung rồi chép tay.'));
}
export function docJSON(t) {
  const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b <= a) return null;
  for (const s of [t.slice(a, b + 1), t.slice(a, b + 1).replace(/[“”]/g, '"')]) try { return JSON.parse(s); } catch { /* thử cách sau */ }
  return null;
}
const BUOC = ['Bấm nút dưới đây. App chép sẵn nội dung rồi mở Claude ở tab mới.', 'Bên Claude: dán vào ô chat rồi gửi.', 'Chép câu trả lời, quay lại đây và dán vào ô bên dưới.'];

export function nho(noiDung, { ten = 'Nhờ Claude', json = false, buoc = BUOC, signal } = {}) {
  return new Promise((xong, hong) => {
    dialog(`<h2>${esc(ten)}</h2><ol class="steps">${buoc.map(b => `<li>${b}</li>`).join('')}</ol>
      <p class="row"><a class="btn" id="t-mo" href="${CLAUDE}" target="_blank" rel="noopener">${icon('sao')}Chép và mở Claude</a><button type="button" class="ghost" id="t-ch">Chỉ chép</button></p>
      <label for="t-tl">Câu trả lời của Claude<textarea id="t-tl" rows="4" placeholder="Dán vào đây"></textarea></label>
      <p class="row"><button type="button" class="main" id="t-xg" disabled>Đưa vào bài</button>${json ? '' : '<button type="button" class="ghost" id="t-du">Đọc bên Claude là đủ</button>'}<button type="button" class="ghost" id="t-hu">Huỷ</button></p>
      <details><summary>Xem nội dung sẽ gửi</summary><textarea rows="6" readonly>${esc(noiDung)}</textarea></details>
      <p class="note">Câu hỏi trừ vào gói Claude của tài khoản bạn đang đăng nhập bên đó. Chưa có Claude thì dán vào AI bạn quen dùng cũng được. Đừng gửi tên thật hay thông tin của khách.</p>`, (d, dong) => {
      d.classList.add('tay'); d.dataset.hard = 1; const o = $('#t-tl', d), x = $('#t-xg', d);
      const het = (f, v) => { signal?.removeEventListener('abort', huy); dong(); f(v); }, huy = () => het(hong, { code: 'cancelled' });
      signal?.addEventListener('abort', huy);
      $('#t-mo', d).onclick = () => chep(noiDung);
      $('#t-ch', d).onclick = () => { chep(noiDung); toast('Đã chép.'); };
      o.oninput = () => { x.disabled = !o.value.trim(); if (json && docJSON(o.value)) x.click(); };
      x.onclick = () => { const t = o.value.trim(); if (json && !docJSON(t)) return toast('Chưa thấy phần kết quả. Chép trọn khối mã ở cuối câu trả lời của Claude.'); het(xong, { text: t }); };
      if (!json) $('#t-du', d).onclick = () => het(xong, { text: '', ngoai: true });
      $('#t-hu', d).onclick = huy;
    });
  });
}
