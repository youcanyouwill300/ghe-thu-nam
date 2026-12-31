// Tài khoản trên web công khai: tên đăng nhập và mật khẩu, máy nào đăng nhập cũng học tiếp đúng chỗ.
// Máy chủ là Google Apps Script (thư mục may-chu/). Trong claude.ai thì phần này đứng yên.
import { web } from './util.js';
const LAP = location.hostname === 'localhost';   // chạy trên máy: chỉ nối kho khi được chỉ định, để thử nghiệm không đụng kho thật
const doc = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
export const KHO = LAP ? doc('thu:kho') : 'https://script.google.com/macros/s/AKfycbyDPgBFVmTWnvkurbx91whtQqHEmGbx3ZKeXQKmNW8XvYYIdGEIE9-0SGH7pGs7vf7w1A/exec';
const K = 'ghe5:phien';
export const co = () => web() && !!KHO;   // app này có dùng tài khoản không
export const phien = () => { if (!co()) return null; try { const p = JSON.parse(doc(K)); return p?.id && p.tk ? p : null; } catch { return null; } };
export const datPhien = p => { try { p ? localStorage.setItem(K, JSON.stringify(p)) : localStorage.removeItem(K); return !p || doc(K) !== ''; } catch { return false; } };
export const capNhat = toi => { const p = phien(); if (p && toi?.id === p.id) datPhien({ ...p, ...toi }); };
export const laAdmin = () => phien()?.vai === 'admin';
export const gui = () => !web() || !!phien();   // góp ý có tới được giáo sư không

// Mật khẩu không rời khỏi trình duyệt: chỉ gửi bản đã băm chậm, riêng cho từng tên đăng nhập
export async function bamMk(id, mk) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(mk.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('ghe-thu-nam|' + id.toLowerCase()), iterations: 310000 }, k, 256);
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export const tenMay = () => { const u = navigator.userAgent, t = [[/Edg\//, 'Edge'], [/OPR\//, 'Opera'], [/Firefox\//, 'Firefox'], [/Chrome\//, 'Chrome'], [/Safari\//, 'Safari']].find(x => x[0].test(u))?.[1] || 'Trinh duyet', h = [[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS/, 'Mac'], [/Linux/, 'Linux']].find(x => x[0].test(u))?.[1] || ''; return h ? `${t}, ${h}` : t; };
export async function goi(viec, them = {}) {
  let r; const p = phien();
  try { r = await fetch(KHO, { method: 'POST', body: JSON.stringify({ viec, may: tenMay(), ...(p ? { id: p.id, tk: p.tk } : {}), ...them }), redirect: 'follow' }); r = await r.json(); }   // không đặt content-type để trình duyệt khỏi hỏi trước
  catch { throw { code: 'unavailable' }; }
  if (r?.loi) throw { code: r.loi };
  return r;
}
