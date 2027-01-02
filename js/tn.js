// Trải nghiệm trong bài học: phim, mô phỏng, video, âm thanh, hoặc bất cứ thứ gì giáo sư viết. Chỉ tải khi người học bấm.
// Mục: { id, type, title, truoc, thay, src|yt, ... }. Xem docs/HINH-THUC.md.
import { $, esc, md, getJSON, KHO } from './util.js';
import { canh } from './scenes.js';
import * as am from './am.js';
import { phimTap, doanNoi, baiCoPhim, tongGiay } from './loi.js';
export const TEN = { phim: 'Phim ngắn', tay: 'Thử tay', youtube: 'Video', video: 'Video', audio: 'Nghe' };
const duong = (L, f, kho = 'content/') => `${kho}${L.subject}/_tn/${f}`;
if (!document.getElementById('tncss')) { const l = document.createElement('link'); l.id = 'tncss'; l.rel = 'stylesheet'; l.href = new URL('../tn.css', import.meta.url).href; document.head.append(l); }
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
// Mô-đun: export function mo(el, { L, it, xong }) → { dong?, tu? }.  xong(điểm 0–100, { html, answer })
export async function chay(box, it, L, xong) { const m = await import(new URL('../' + duong(L, it.src, KHO), import.meta.url)); const h = await m.mo(box, { L, it, xong: xong || (() => { }) }); box.tn = h || {}; return box.tn; }
// Xem phim hay đọc chữ: chọn một lần, nhớ cho mọi bài
const cach = v => { try { if (v) localStorage.setItem('ghe5:xem', v); return localStorage.getItem('ghe5:xem') === 'doc' ? 'doc' : 'phim'; } catch { return 'phim'; } };
const oCach = () => `<div class="tn-cach" role="group" aria-label="Cách học phần này"><button type="button" data-x="phim">Xem phim</button><button type="button" data-x="doc">Đọc thay vì xem</button></div>`;
const noiCach = (box, ham) => { const c = $('.tn-cach', box), to = () => c.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === cach())); c.onclick = e => { const b = e.target.closest('button'); if (!b) return; cach(b.dataset.x); to(); ham(b.dataset.x, true); }; to(); };
const bia = (it, L, canhNen, chu) => `<button type="button" class="tn-bia"><span class="tn-tranh">${canh(canhNen, it.id + L.id)}</span><span class="tn-nut"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><span class="tn-ten"><b>${esc(it.title)}</b><small>${chu}</small></span></button>`;
// Nút lùi, tới 5 giây cho video và âm thanh thường
const nutTua = m => { const d = document.createElement('div'); d.className = 'tn-tua'; d.innerHTML = '<button type="button" data-s="-5">Lùi 5 giây</button><button type="button" data-s="5">Tới 5 giây</button>'; d.onclick = e => { const b = e.target.closest('button'); if (b) m(+b.dataset.s); }; return d; };
const loi = (box, it, e) => { console.error(e); box.innerHTML = `<div class="tn-thay"><p><b>Phần này không chạy được trên máy của bạn.</b> Nội dung của nó đây:</p><p>${md(it.thay)}</p></div>`; };
export function ve(box, it, L, canhNen, bat) {
  box.className = `trai tn-${it.type}`; box.dataset.kotn = ''; const phu = it.type === 'phim' ? 'Có lời thoại, dừng lại cho bạn đoán' : it.type === 'tay' ? 'Tự tay nghịch, không chấm điểm' : it.type === 'youtube' ? `Từ kênh ${it.kenh || 'YouTube'}` : '';
  const laPhim = it.type === 'phim', giay = `${TEN[it.type]}${it.giay ? ', ' + mmss(it.giay) : ''}${phu ? '. ' + esc(phu) : ''}`; box.innerHTML = `${laPhim ? oCach() : ''}<div class="tn-than"></div>`; const than = $('.tn-than', box);
  const taiPhim = async () => structuredClone(await getJSON(duong(L, it.src)));
  const dung = async (kieu, bam) => {
    box.tn?.dong?.(); box.tn = null; if (laPhim && kieu === 'doc') { than.innerHTML = '<p class="tn-tai">Đang mở</p>'; try { const [m, P] = await Promise.all([import('./phim.js'), taiPhim()]); m.banDoc(than, P); bat?.(); } catch (e) { loi(than, it, e); } return; }
    than.className = 'tn-than'; than.innerHTML = bia(it, L, canhNen, giay); $('.tn-bia', than).onclick = mo; if (bam) mo();
  };
  const mo = async () => {
    am.moKhoa(); const ban = document.createElement('div'); ban.className = 'tn-ban'; than.replaceChildren(ban); ban.innerHTML = '<p class="tn-tai">Đang mở</p>'; bat?.();
    try {
      if (laPhim) { const [m, P, tieng] = await Promise.all([import('./phim.js'), taiPhim(), am.bang(L.id)]); if (!ban.isConnected) return; box.tn = m.mo(ban, P, { tieng }); }
      else if (it.type === 'tay') await chay(ban, it, L).then(h => { box.tn = h; });
      else if (it.type === 'youtube') {
        ban.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(it.yt)}?autoplay=1&rel=0&enablejsapi=1${it.tu ? '&start=' + +it.tu : ''}${it.den ? '&end=' + +it.den : ''}" title="${esc(it.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p class="tn-kem">${md(it.thay)} <a href="https://www.youtube.com/watch?v=${encodeURIComponent(it.yt)}" target="_blank" rel="noopener">Mở trên YouTube</a></p>`;
        const k = $('iframe', ban), gui = o => k.contentWindow?.postMessage(JSON.stringify(o), 'https://www.youtube-nocookie.com'); let g = +it.tu || 0; const nghe = e => { if (!k.isConnected) return removeEventListener('message', nghe); if (e.source !== k.contentWindow) return; try { g = JSON.parse(e.data).info?.currentTime ?? g; } catch { /* tin không phải của mình */ } }; addEventListener('message', nghe); k.onload = () => gui({ event: 'listening', id: 1 }); k.after(nutTua(s => gui({ event: 'command', func: 'seekTo', args: [Math.max(0, g += s), true] })));
      }
      else { const t = it.type === 'audio' ? 'audio' : 'video'; ban.innerHTML = `<${t} controls autoplay playsinline src="${esc(duong(L, it.src))}">${it.phude ? `<track kind="captions" srclang="vi" label="Tiếng Việt" default src="${esc(duong(L, it.phude))}">` : ''}</${t}><details class="tn-loi"><summary>Đọc lời</summary><p>${md(it.thay)}</p></details>`; const m = $(t, ban); m.after(nutTua(s => { m.currentTime = Math.max(0, m.currentTime + s); })); box.tn = { dong: () => m.pause(), dung: () => m.pause() }; }
    } catch (e) { loi(ban, it, e); }
  };
  if (laPhim) noiCach(box, dung); dung(cach());
}
// Phim tình huống đặt trên bài luyện. Trả về { noi(nút, điểm) } để hội thoại diễn tiếp theo câu người học chọn.
export function tap(box, ex, L, canhNen) {
  if (!baiCoPhim(L).includes(ex)) return null; box.className = 'trai tn-tap'; box.dataset.kotn = ''; let h = null, cho = null;
  box.innerHTML = `${oCach()}<div class="tn-than"></div>`; const than = $('.tn-than', box), P0 = phimTap(L, ex), chu = ex.type === 'dialogue' ? 'Người kia trả lời bằng giọng nói theo câu bạn chọn' : 'Nghe và xem tình huống rồi trả lời bên dưới';
  const mo = async () => { am.moKhoa(); const ban = document.createElement('div'); ban.className = 'tn-ban'; ban.innerHTML = '<p class="tn-tai">Đang mở</p>'; than.replaceChildren(ban); try { const [m, tieng] = await Promise.all([import('./phim.js'), am.bang(L.id)]); if (!ban.isConnected) return; h = box.tn = m.mo(ban, phimTap(L, ex), { tieng }); if (cho) h.them(doanNoi(ex, ...cho)); } catch (e) { console.error(e); than.innerHTML = '<p class="tn-thay">Phim không chạy được trên máy này. Phần chữ bên dưới có đủ nội dung.</p>'; } };
  const dung = (k, bam) => { h?.dong(); h = box.tn = null; than.innerHTML = ''; if (k === 'doc') return; than.innerHTML = bia({ id: ex.id, title: ex.title }, L, canhNen, `Phim tình huống, ${mmss(tongGiay(P0))}. ${chu}`); $('.tn-bia', than).onclick = mo; if (bam) mo(); };
  noiCach(box, dung); dung(cach()); return { noi: (n, d) => { cho = [n, d]; if (h) { h.them(doanNoi(ex, n, d)); than.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } } };
}
// Bài tập dạng "Thử tay": cùng loại mô-đun, nhưng có chấm điểm
export const baiTap = (box, ex, L, xong) => { box.className = 'trai tn-bt'; box.dataset.kotn = ''; const ban = document.createElement('div'); ban.className = 'tn-ban'; box.replaceChildren(ban); return chay(ban, ex, L, xong).then(h => { box.tn = h; }).catch(e => { loi(ban, ex, e); xong(null); }); };
