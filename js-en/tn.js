// Trải nghiệm trong bài học: phim, mô phỏng, video, âm thanh, hoặc bất cứ thứ gì giáo sư viết. Chỉ tải khi người học bấm.
// Mục: { id, type, title, truoc, thay, src|yt, ... }. Xem docs/HINH-THUC.md.
import { $, esc, md, getJSON, KHO } from './util.js';
import { canh } from './scenes.js';
export const TEN = { phim: 'Short film', tay: 'Hands-on', youtube: 'Video', video: 'Video', audio: 'Listen' };
const duong = (L, f, kho = 'content/') => `${kho}${L.subject}/_tn/${f}`;
if (!document.getElementById('tncss')) { const l = document.createElement('link'); l.id = 'tncss'; l.rel = 'stylesheet'; l.href = new URL('../tn.css', import.meta.url).href; document.head.append(l); }
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
// Mô-đun: export function mo(el, { L, it, xong }) → { dong?, tu? }.  xong(điểm 0–100, { html, answer })
export async function chay(box, it, L, xong) { const m = await import(new URL('../' + duong(L, it.src, KHO), import.meta.url)); const h = await m.mo(box, { L, it, xong: xong || (() => { }) }); box.tn = h || {}; return box.tn; }
const loi = (box, it, e) => { console.error(e); box.innerHTML = `<div class="tn-thay"><p><b>This part can't run on your device.</b> Here's what it says:</p><p>${md(it.thay)}</p></div>`; };
export function ve(box, it, L, canhNen, bat) {
  box.className = `trai tn-${it.type}`; box.dataset.kotn = ''; const phu = it.type === 'phim' ? 'With dialogue, and pauses for you to guess' : it.type === 'tay' ? 'Play with it, no score' : it.type === 'youtube' ? `From the ${it.kenh || 'YouTube'} channel` : '';
  box.innerHTML = `<button class="tn-bia"><span class="tn-tranh">${canh(canhNen, it.id + L.id)}</span><span class="tn-nut"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><span class="tn-ten"><b>${esc(it.title)}</b><small>${TEN[it.type]}${it.giay ? ', ' + mmss(it.giay) : ''}${phu ? '. ' + esc(phu) : ''}</small></span></button>`;
  $('.tn-bia', box).onclick = async () => {
    const ban = document.createElement('div'); ban.className = 'tn-ban'; box.replaceChildren(ban); ban.innerHTML = '<p class="tn-tai">Opening</p>'; bat?.();
    try {
      if (it.type === 'phim') { const [m, P] = await Promise.all([import('./phim.js'), getJSON(duong(L, it.src))]); if (!box.isConnected) return; box.tn = m.mo(ban, P); box.insertAdjacentHTML('beforeend', `<details class="tn-loi"><summary>Read it instead of watching</summary>${m.banChu(P)}</details>`); }
      else if (it.type === 'tay') await chay(ban, it, L).then(h => { box.tn = h; });
      else if (it.type === 'youtube') ban.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(it.yt)}?autoplay=1&rel=0${it.tu ? '&start=' + +it.tu : ''}${it.den ? '&end=' + +it.den : ''}" title="${esc(it.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p class="tn-kem">${md(it.thay)} <a href="https://www.youtube.com/watch?v=${encodeURIComponent(it.yt)}" target="_blank" rel="noopener">Open on YouTube</a></p>`;
      else { const t = it.type === 'audio' ? 'audio' : 'video'; ban.innerHTML = `<${t} controls autoplay playsinline src="${esc(duong(L, it.src))}">${it.phude ? `<track kind="captions" srclang="vi" label="Vietnamese" default src="${esc(duong(L, it.phude))}">` : ''}</${t}><details class="tn-loi"><summary>Read the transcript</summary><p>${md(it.thay)}</p></details>`; }
    } catch (e) { loi(ban, it, e); }
  };
}
// Bài tập dạng "Thử tay": cùng loại mô-đun, nhưng có chấm điểm
export const baiTap = (box, ex, L, xong) => { box.className = 'trai tn-bt'; box.dataset.kotn = ''; const ban = document.createElement('div'); ban.className = 'tn-ban'; box.replaceChildren(ban); return chay(ban, ex, L, xong).then(h => { box.tn = h; }).catch(e => { loi(ban, ex, e); xong(null); }); };
