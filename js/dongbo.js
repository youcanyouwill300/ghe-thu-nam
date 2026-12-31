// Đồng bộ trên web riêng: mỗi người một "mã học". Có mã thì máy nào, điện thoại nào cũng học tiếp đúng chỗ, không cần tài khoản.
// Máy chủ là một Google Apps Script (thư mục may-chu/). KHO trống thì phần đồng bộ ẩn đi, app vẫn lưu trong trình duyệt.
export const KHO = (location.hostname === 'localhost' && localStorage.getItem('thu:kho')) || '';
const K = 'ghe5:ma', CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ma = () => { try { return localStorage.getItem(K) || ''; } catch { return ''; } };
export const gui = () => !!window.claude?.use || !!(KHO && ma());   // góp ý có tới được giáo sư không
export const datMa = m => { try { m ? localStorage.setItem(K, m) : localStorage.removeItem(K); } catch { /* trình duyệt chặn kho máy */ } };
export const taoMa = () => { const o = []; while (o.length < 16) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && o.length < 16) o.push(CHU[b % 31]); return o.join('').replace(/(.{4})(?=.)/g, '$1-'); };
export const chuanMa = t => { const s = String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return s.length === 16 && [...s].every(c => CHU.includes(c)) ? s.replace(/(.{4})(?=.)/g, '$1-') : ''; };
export const linkMa = m => `${location.origin}${location.pathname}#ma=${m}`;
export async function goi(viec, them = {}) {
  let r;
  try { r = await fetch(KHO, { method: 'POST', body: JSON.stringify({ viec, ...them }), redirect: 'follow' }); r = await r.json(); }   // không đặt content-type để trình duyệt khỏi hỏi trước
  catch { throw { code: 'unavailable' }; }
  if (r?.loi) throw { code: r.loi };
  return r;
}
