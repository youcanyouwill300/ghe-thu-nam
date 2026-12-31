// Nơi lưu tiến độ.
// Web riêng (state.mode 'web'): lưu ngay trong trình duyệt; có mã học thì gửi thêm lên kho đồng bộ (dongbo.js).
// Trong claude.ai có hai chỗ:
//   chung/…            kho chung cho các tài khoản Claude của cùng một người (chủ trang và người được mời làm Editor)
//   data/users/<id>/…  kho riêng của từng tài khoản; `noi` ghi tài khoản này đang dùng kho nào
//
// Tài liệu:
//   day_YYYY-MM-DD  { k:'day', day, lessons:{}, fb:{}, spar:{}, missions:{}, fixes:{}, review:{}, news:{}, hoi:{} }
//   cfg             { k:'cfg', ui, xem:{ <lessonId>: bản đã xem } }
//   nhap            { k:'nhap', d:{ <lessonId>: bài đang làm dở } }
//   mem_<lessonId>  { k:'mem', lesson, cards:{ c1:{...thẻ FSRS} } }
import { dayKey } from './util.js';
import * as may from './dongbo.js';

const LS = 'ghe5:docs';
const docs = new Map();
const subs = new Set();
let col = null, resolveReady;
export const ready = new Promise(r => (resolveReady = r));
export const state = { mode: 'loading', stale: false, failed: false };   // loading | cloud | web | local | dead

// Hàng chờ: mỗi lần ghi được giữ trên máy cho tới khi kho nhận. Mất mạng hay đóng trang cũng không mất bài.
// Mỗi mục một khoá riêng, nên hai thẻ trình duyệt cùng mở không xoá mất hàng của nhau.
let queue = [], qkey = '';
const QK = 'ghe5:cho:';
const hold = q => { try { if (!qkey) return false; localStorage.setItem(qkey + q.n, JSON.stringify(q)); return true; } catch { return false; } };
const drop = q => { queue = queue.filter(x => x.n !== q.n); try { localStorage.removeItem(qkey + q.n); } catch { /* bỏ qua */ } };
function pickUp() {   // nhặt lại mục còn nằm trên máy, kể cả của thẻ đã đóng
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (!k.startsWith(qkey)) continue;
      try { const q = JSON.parse(localStorage.getItem(k)); if (q?.id && isObj(q.part) && !queue.some(x => x.n === q.n)) queue.push(q); } catch { /* mục hỏng thì để yên đó */ }
    }
  } catch { /* trình duyệt chặn kho máy */ }
  queue.sort((a, b) => a.n - b.n);
}
const overlay = (id, d) => queue.filter(q => q.id === id && !q.bad).reduce((x, q) => merge(x, q.part), d);
export const waiting = () => queue.filter(q => !q.bad).length;
// Mục kho từ chối vì nội dung: để riêng, không đè lên bản mới hơn, không tự gửi mãi. Người dùng quyết thử lại, chép ra hay bỏ.
export const rejected = () => queue.filter(q => q.bad);
export const discard = () => { rejected().forEach(drop); emit(); };
const missing = (part, have) => { const o = {}; for (const k in part) { if (have?.[k] === undefined) o[k] = part[k]; else if (isObj(part[k]) && isObj(have[k])) { const x = missing(part[k], have[k]); if (Object.keys(x).length) o[k] = x; } } return o; };
export async function retry() { for (const q of rejected()) { q.part = missing(q.part, docs.get(q.id)); q.bad = false; hold(q); } emit(); await flush(); if (rejected().length) throw { code: 'invalid_argument' }; }

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
export function merge(a, b) {
  const o = { ...a };
  for (const k in b) o[k] = isObj(b[k]) && isObj(o[k]) ? merge(o[k], b[k]) : b[k];
  return o;
}
const emit = () => subs.forEach(f => f());
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
export const get = id => docs.get(id);
export const all = k => [...docs.values()].filter(d => d.k === k);
export const day = (k = dayKey()) => docs.get('day_' + k) || { k: 'day', day: k };
export const days = () => all('day').sort((a, b) => (a.day < b.day ? 1 : -1));

function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(Object.fromEntries(docs))); state.khongGiu = false; } catch { state.khongGiu = true; } }   // trình duyệt chặn: chỉ giữ trong phiên
function useLocal() {
  try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(LS) || '{}'))) docs.set(k, v); } catch { /* bỏ qua */ }
  state.mode = 'local'; resolveReady(); emit();
}

/* ---------- web riêng ---------- */
const docLS = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };
function openWeb() {
  for (const [k, v] of Object.entries(docLS())) docs.set(k, v);
  addEventListener('storage', e => { if (e.key === LS && e.newValue) { for (const [k, v] of Object.entries(docLS())) docs.set(k, v); emit(); } });   // thẻ khác vừa ghi
  navigator.storage?.persist?.().catch(() => {});
  state.mode = 'web'; saveLocal();
  if (may.KHO && may.ma()) { qkey = QK + may.ma() + ':'; pickUp(); keo().catch(() => {}); }
  addEventListener('online', () => guiWeb().catch(() => {}));
  addEventListener('visibilitychange', () => { if (!document.hidden && may.ma() && Date.now() - (state.luc || 0) > 20000) keo().catch(() => {}); });
  setInterval(() => { if (state.failed) guiWeb().catch(() => {}); }, 60000);
  resolveReady(); emit();
}
// Gửi cả hàng chờ trong một lần. Máy chủ trộn từng phần, và trả lại toàn bộ khi có máy khác đã ghi thêm từ lần trước.
let rev = -1, dang = null;
function guiWeb(luon) {
  if (!may.KHO || !may.ma()) return Promise.resolve();
  return (dang ||= (async () => {
    const m = may.ma(), lo = queue.filter(q => !q.bad).slice(0, 60);
    if (!lo.length && !luon) return;
    try {
      const r = await may.goi('ghi', { ma: m, rev, muc: lo.map(q => ({ id: q.id, part: q.part })) }); if (may.ma() !== m) return;
      lo.forEach(drop); rev = r.rev;
      if (r.docs) { for (const [id, d] of Object.entries(r.docs)) docs.set(id, overlay(id, d)); saveLocal(); }
      state.failed = false; state.luc = Date.now(); state.maHong = false;
    } catch (e) { state.failed = queue.some(q => !q.bad); state.maHong = e.code === 'khong_co_ma'; throw e; } finally { emit(); }
  })().finally(() => { dang = null; if (!state.failed && queue.some(q => !q.bad)) guiWeb().catch(() => {}); }));
}
const keo = () => guiWeb(true);
const xep = (id, part) => { const q = { n: Date.now() + Math.random(), id, part }; queue.push(q); state.held = hold(q); };
// Bật đồng bộ: mã mới thì đưa hết lên; mã đã có thì lấy về trước, rồi chỉ góp thêm phần kho chưa có
export async function vaoMa(m, moi) {
  const r = await may.goi(moi ? 'tao' : 'doc', { ma: m });
  may.datMa(m); qkey = QK + m + ':'; queue = []; rev = r.rev; pickUp();
  for (const [id, d] of [...docs]) { const p = r.docs?.[id] ? missing(d, r.docs[id]) : d; if (Object.keys(p).length) xep(id, JSON.parse(JSON.stringify(p))); }
  for (const [id, d] of Object.entries(r.docs || {})) docs.set(id, overlay(id, d));
  saveLocal(); state.luc = Date.now(); state.maHong = false; emit(); await guiWeb().catch(() => {});
}
export const raMa = () => { may.datMa(''); qkey = ''; queue = []; rev = -1; state.failed = false; emit(); };
export const dongBo = () => (state.mode === 'web' && may.ma() ? { luc: state.luc, cho: waiting(), hong: state.maHong } : null);

let rieng = null;
// Lần đầu vào kho chung: chép phần kho riêng đã có sang, chỉ điền chỗ còn thiếu, không đè và không xoá bản gốc
async function gop(chung) {
  const [a, b] = await Promise.all([rieng.limit(1000).get(), chung.limit(1000).get()]);
  if (a.metadata.fromCache || b.metadata.fromCache) return;   // chưa chắc là bản mới nhất, lần mở sau làm lại
  const co = new Map(b.docs.map(d => [d.id, d.data()]));
  for (const d of a.docs) {
    if (d.id === 'noi') continue;
    const x = co.get(d.id), p = x ? missing(d.data(), x) : JSON.parse(JSON.stringify(d.data()));
    if (!x) await chung.doc(d.id).set(p); else if (Object.keys(p).length) await chung.doc(d.id).update(p);
  }
  await rieng.doc('noi').set({ k: 'noi', chung: true, chep: true });
}
function doiKhoa(cu, moi) { try { for (const k of Object.keys(localStorage)) if (k.startsWith(cu)) { localStorage.setItem(moi + k.slice(cu.length), localStorage.getItem(k)); localStorage.removeItem(k); } } catch { /* trình duyệt chặn kho máy */ } }
export const doiKho = chung => rieng.doc('noi').set({ k: 'noi', chung });

// chon(): hỏi người dùng tài khoản này có phải của cùng một người không; trả true nếu dùng chung
export async function open(chon) {
  const c = window.claude;
  if (!c?.use) return openWeb();
  const slow = setTimeout(() => { state.stale = true; emit(); }, 10000);
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  const id = db && user ? await user.id() : null;
  if (!id) { clearTimeout(slow); state.khongKho = true; return useLocal(); }   // ví dụ ứng dụng điện thoại: có trang nhưng không có kho
  const yes = f => Promise.resolve().then(f).catch(() => null), chu = await yes(() => user.isOwner()), sua = chu || await yes(() => user.canEdit());
  if (!sua && await yes(() => user.can('data.write')) === false) { clearTimeout(slow); state.chiXem = true; return useLocal(); }
  rieng = db.collection('data/users/' + id); state.chu = !!chu; state.sua = !!sua;
  // Chủ trang luôn dùng kho chung: chép xong một lần rồi thì máy này nhớ, lần sau mở không phải chờ mạng
  const nho = 'ghe5:noi:' + id, daNho = chu && (() => { try { return localStorage.getItem(nho); } catch { return null; } })();
  let noi = daNho ? { chung: true, chep: true } : sua ? await yes(() => rieng.doc('noi').get()) : null; if (noi && !daNho) noi = noi.exists ? noi.data() : null;
  if (sua) {
    state.chung = chu || (noi ? !!noi.chung : !!(clearTimeout(slow), await chon?.()));
    if (!chu && !noi) await yes(() => rieng.doc('noi').set({ k: 'noi', chung: state.chung }));
    if (state.chung && !noi?.chep) await yes(() => gop(db.collection('chung')));
    if (chu && noi?.chep) try { localStorage.setItem(nho, '1'); } catch { /* bỏ qua */ }
  }
  col = state.chung ? db.collection('chung') : rieng;
  if (state.chung) doiKhoa(QK + id + ':', QK + 'chung:');
  qkey = QK + (state.chung ? 'chung' : id) + ':'; queue.forEach(hold); pickUp();
  for (const q of queue) docs.set(q.id, merge(docs.get(q.id) || {}, q.part));
  if (queue.length) flush().catch(() => {});
  addEventListener('online', () => flush().catch(() => {})); setInterval(() => { if (state.failed) flush().catch(() => {}); }, 30000);
  col.limit(1000).onSnapshot(snap => {
    const sure = !snap.metadata.fromCache;
    for (const ch of snap.docChanges()) ch.type === 'removed' ? docs.delete(ch.doc.id) : docs.set(ch.doc.id, overlay(ch.doc.id, ch.doc.data()));
    if (sure) { clearTimeout(slow); state.stale = false; if (state.mode !== 'cloud') { state.mode = 'cloud'; resolveReady(); } }
    emit();
  }, e => { clearTimeout(slow); state.mode = 'dead'; state.error = e.code; resolveReady(); emit(); });
}

// Trộn một phần vào tài liệu. Ghi lần lượt, không ghi chồng nhau; ghi hỏng thì nằm lại hàng chờ và tự gửi lại.
export function patch(id, part) {
  docs.set(id, merge(docs.get(id) || {}, part)); emit();
  if (state.mode === 'web') { saveLocal(); if (may.KHO && may.ma()) { xep(id, JSON.parse(JSON.stringify(part))); guiWeb().catch(() => {}); } return state.khongGiu && !may.ma() ? Promise.reject({ code: 'unavailable' }) : Promise.resolve(); }
  if (state.mode === 'local') { saveLocal(); return Promise.resolve(); }
  const q = { n: Date.now() + Math.random(), id, part: JSON.parse(JSON.stringify(part)) };
  queue.push(q); state.held = hold(q);
  return flush().catch(() => {}).then(() => { if (queue.includes(q)) throw lastErr.get(q) || { code: 'unavailable' }; });   // chỉ báo lỗi của chính mục này
}
async function send({ id, part }, again = true) {
  await ready;
  if (!col) { saveLocal(); return; }
  const ref = col.doc(id);
  try { (await ref.get()).exists ? await ref.update(part) : await ref.set(part); }
  catch (e) {
    if (again && e.code === 'unavailable') { await new Promise(r => setTimeout(r, 800 + Math.random() * 900)); return send({ id, part }, false); }
    throw e;
  }
}
const lastErr = new WeakMap(), BAD = ['invalid_argument', 'transform_error'];
let running = null;
export function flush() {
  if (state.mode === 'web') return guiWeb();
  return (running ||= (async () => {
    const tried = new Set(); let q, err;
    while ((q = queue.find(x => !tried.has(x) && !x.bad))) {
      tried.add(q);
      try { await send(q); lastErr.delete(q); drop(q); }
      catch (e) { lastErr.set(q, e); if (BAD.includes(e?.code)) { q.bad = true; hold(q); emit(); continue; } err = e; break; }   // chỉ nội dung sai mới để riêng; lỗi khác là do kho hoặc mạng thì dừng, giữ nguyên thứ tự
    }
    if (state.failed !== !!err) { state.failed = !!err; emit(); }
    if (err) throw err;
  })().finally(() => { running = null; if (!state.failed && queue.some(q => !q.bad)) flush().catch(() => {}); }));
}
export const patchDay = part => { const k = dayKey(); return patch('day_' + k, { k: 'day', day: k, ...part }); };
export const dump = () => JSON.stringify({ app: 'ghe-thu-nam', at: new Date().toISOString(), docs: Object.fromEntries(docs) });
export async function restore(text) {
  const j = JSON.parse(text);
  if (j.app !== 'ghe-thu-nam' || !isObj(j.docs)) throw new Error('Không phải bản sao lưu của app này');
  const list = Object.entries(j.docs).filter(([id, d]) => /^((day|mem)_[\w-]+|cfg|nhap)$/.test(id) && isObj(d));
  for (const [id, d] of list) await patch(id, d);
  return list.length;
}
