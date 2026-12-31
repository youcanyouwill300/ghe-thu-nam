// Nơi thành phố hiện ra trong trang: khung nhỏ ở trang chính, lúc công trình mới mọc lên, và trang Thành phố toàn màn hình.
import { $, $$, esc, fmt, viDate } from './util.js';
import { icon } from './icons.js';
import { current } from './ui.js';
import { QUAN, SU, cap } from './kingdom.js';

let live = null, lib;
export const kill = () => { live?.kill(); live = null; };
const engine = () => (lib ||= import('./city.js'));
export const CAP = ['', 'Dựng tạm', 'Khang trang', 'Mái vàng'];

// Gắn thành phố vào mọi khung [data-city] đang có trên trang (mỗi lúc chỉ một khung sống)
export async function mount(app, K, opt = {}) {
  kill(); const el = $('[data-city]', app); if (!el) return null;
  const k = el.dataset.city, E = await engine().catch(() => null); if (!E || !el.isConnected) return null;
  const pins = $$('[data-pin]', el), bang = () => $('.r-n', app)?.offsetWidth || 0; // le: phần khung bị bảng che, để tâm thành phố nằm giữa vùng trống
  live = E.mountCity(el, K, { ui: current(), mini: k !== 'full', quay: k === 'moi' ? .05 : .025, ...(k === 'moi' && el.dataset.id ? { moi: el.dataset.id } : {}), ...(el.dataset.xa ? { xa: +el.dataset.xa * (el.clientWidth < el.clientHeight * .8 ? 1.3 : 1) } : {}), ...(el.closest('.r-m') ? { le: w => w < 700 ? null : [230, bang() + 30] } : {}), frame: pins.length ? f => pins.forEach(p => { const n = live?.next.find(x => x.s === p.dataset.pin); if (!n) return; const q = f(n.p[0], 5, n.p[1]); p.hidden = !q; if (q) { const w = p.offsetWidth / 2 + 6, [x0, y0] = q; q[0] = Math.max(w, Math.min(el.clientWidth - w, q[0])); if (el.closest('.r-m') && el.clientWidth >= 700) q[0] = Math.max(250 + w, Math.min(el.clientWidth - bang() - 40 - w, q[0])); q[1] = Math.max(p.offsetHeight + (el.clientWidth < 700 ? 102 : 6), Math.min(el.clientHeight - (el.clientWidth < 700 ? 60 : 8), q[1])); p.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`; const dx = x0 - q[0], dy = y0 - q[1], L = Math.hypot(dx, dy); let d = p.querySelector('.day'); if (!d) p.append(d = Object.assign(document.createElement('i'), { className: 'day' })); d.style.cssText = `width:${L > 12 ? L.toFixed(0) : 0}px;rotate:${Math.atan2(dy, dx).toFixed(3)}rad`; } }) : null, ...opt });
  if (el.dataset.khu && live) { const b = K.nha.filter(x => x.s === el.dataset.khu).map(x => live.at[x.id]).filter(Boolean), n = live.next.find(x => x.s === el.dataset.khu)?.p, l = b.length ? b : n ? [n] : []; if (l.length) live.fly(l.reduce((a, q) => a + q[0], 0) / l.length, l.reduce((a, q) => a + q[1], 0) / l.length, +el.dataset.xa || 60); }
  return live;
}

export function page(app, K, D) {
  const so = k => fmt(k), su = K.cho;
  app.innerHTML = `<section class="tp"><div class="tpm" data-city="full"></div>
    <header class="tph"><h1><small>${esc(K.bac.ban)} của</small>${esc(K.bac.ten)}</h1><ul>${[['dan', so(K.dan), 'cư dân'], ['nha', K.so, 'công trình'], ['sao', K.nha.filter(b => cap(b.best) === 3).length, 'mái vàng'], ['nho', K.the, 'cây từ thẻ ôn']].map(([i, n, t]) => `<li>${icon(i)}<b>${n}</b><span>${t}</span></li>`).join('')}</ul>${K.bac.sau ? `<p>${icon('len')}Còn ${K.bac.sau.con} bài nữa lên <b>${K.bac.sau.ten}</b></p>` : ''}</header>
    <div class="tpn">${[['cong', 'Lại gần', a => a.zoom(.75)], ['tru', 'Ra xa', a => a.zoom(1.33)], ['xoay', 'Xoay', a => a.turn(.6)], ['len', 'Nhìn từ trên', a => a.top()], ['nha', 'Về giữa thành', a => a.home()]].map(([i, t], n) => `<button data-n="${n}" aria-label="${t}" title="${t}">${icon(i)}</button>`).join('')}</div>
    <div class="tpt" id="tpt" aria-live="polite"></div></section>
    <section class="wrap tpl"><div class="tp2"><div><h2>Công trình của bạn</h2>${K.so ? Object.keys(QUAN).map(s => { const l = K.nha.filter(b => b.s === s); return `<h3 class="${s}">${icon(s)}${QUAN[s]}</h3>${l.length ? `<ul class="nhas ${s}">${l.map(b => `<li><button data-b="${b.id}"><b>${esc(b.ten)}</b><small>${CAP[cap(b.best)]}, ${b.best} điểm</small></button></li>`).join('')}</ul>` : '<p class="note">Chưa có gì. Học một bài của môn này để mở khu.</p>'}`; }).join('') : '<p>Đảo còn trống. Mỗi bài học xong dựng một công trình có tên riêng.</p>'}</div>
    <div><h2>Biên niên sử</h2>${K.log.length ? `<ul class="bns">${K.log.slice(0, 14).map(x => { const b = x.id && K.nha.find(n => n.id === x.id); return `<li class="${x.t}">${icon({ xay: 'nha', nang: 'sao', su: 'bao', sua: 'viec' }[x.t])}<span><small>${viDate(x.day)}</small>${{ xay: () => `Dựng <b>${esc(b.ten)}</b>`, nang: () => `<b>${esc(b.ten)}</b> được nâng cấp`, su: () => `<b>${SU[x.e.k][0]}</b> ở ${QUAN[x.e.khu]}`, sua: () => esc(SU[x.e.k][2]) }[x.t]()}</span></li>`; }).join('')}</ul>` : '<p>Trang đầu còn trắng.</p>'}
    <h2>Luật của thành phố</h2><ul class="luat"><li><b>Một bài, một công trình.</b> Điểm cao thì cao tầng và đông dân, từ 85 trở lên được mái vàng. Luyện lại để nâng cấp.</li><li><b>Mỗi thẻ ôn trồng một cây.</b> Ván đấu tập từ 70 điểm dựng một bức tượng. Việc ngoài đời kể lại thêm một con thuyền.</li><li><b>Vắng ba ngày liền thì có chuyện.</b> Một sự cố ngẫu nhiên xảy ra. Học một bài, ôn từ năm thẻ, hoặc đấu một ván là dẹp xong một sự cố. Công trình không bao giờ mất.</li></ul></div></div></section>`;
  const box = $('#tpt'), info = h => (box.innerHTML = h ? `<div>${h}<button class="x" aria-label="Đóng">${icon('dong')}</button></div>` : '');
  box.onclick = e => { if (e.target.closest('.x')) info(''); };
  const pick = b => {
    if (!b) return info('');
    if (b.p) { const n = D.next.find(x => x.s === b.s); return info(`<h3 class="${b.s}">${icon(b.s)}Khu đất kế tiếp, ${QUAN[b.s]}</h3><p>${esc(n.title)}</p>${n.href.startsWith('#hoc') ? `<a class="btn" href="${n.href}">Học bài này để xây</a>` : ''}`); }
    info(`<h3 class="${b.s}">${icon(b.s)}${esc(b.ten)}</h3><p>${esc(b.bai)}</p><p class="note">${QUAN[b.s]}. ${CAP[cap(b.best)]}, cao nhất ${b.best} điểm, dựng ${viDate(b.day).toLowerCase()}.</p><a class="btn alt" href="#hoc-${b.id}">${cap(b.best) < 3 ? 'Luyện lại để nâng cấp' : 'Xem lại bài'}</a>`);
  };
  const chuyen = () => { if (!su.length) return; const e = su[0]; info(`<h3 class="nguy">${icon('bao')}${SU[e.k][0]}</h3><p>${esc(SU[e.k][1](QUAN[e.khu]))}</p><p class="note">Bạn vắng ${e.gap} ngày.${su.length > 1 ? ` Còn ${su.length - 1} chuyện nữa sau chuyện này.` : ''} Làm một trong ba việc này là xử lý xong:</p><p class="row">${D.pick ? `<a class="btn" href="${D.pick}">Học một bài</a>` : ''}${D.due >= 5 ? '<a class="btn alt" href="#on">Ôn năm thẻ</a>' : ''}<a class="btn alt" href="#dau">Đấu một ván</a></p>`); };
  $$('.tpn button', app).forEach(b => (b.onclick = () => live && [a => a.zoom(.75), a => a.zoom(1.33), a => a.turn(.6), a => a.top(), a => a.home()][b.dataset.n](live)));
  $$('[data-b]', app).forEach(b => (b.onclick = () => { const x = K.nha.find(n => n.id === b.dataset.b); scrollTo({ top: 0, behavior: 'smooth' }); if (live) live.fly(...live.at[x.id]); pick(x); }));
  mount(app, K, { quay: 0, pick }).then(c => { if (c && su.length) setTimeout(() => { if (live === c) { c.toi(su[0]); chuyen(); } }, 900); else if (!c) $('.tpm', app)?.insertAdjacentHTML('beforeend', '<p class="khong">Máy này không vẽ được bản đồ 3D. Danh sách công trình ở bên dưới vẫn đầy đủ.</p>'); });
  if (su.length) chuyen();
}
