// Năm giao diện. Mỗi cái là một mô-đun trong js/ui/ và một file CSS trong ui/: tự vẽ thanh điều hướng, trang chính, trình học, thẻ ôn và màn kết.
import { $, $$, esc, md, getJSON, web } from './util.js';
import { phien, laAdmin } from './dongbo.js';
import { icon } from './icons.js';
import * as store from './store.js';
import { setArt } from './visuals.js';
import * as thanh from './thanh.js';

export const THEMES = {
  dem: { name: 'Đêm', tone: 'Đậm, sắc, nhiều hình khối', idea: 'Bảng điều khiển nền tối. Bốn áp phích nhân vật 3D, số liệu nằm gọn trong ô, thanh bên có biểu tượng.', font: 'Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600;700' },
  nang: { name: 'Nắng', tone: 'Thân thiện, sáng, nhẹ nhàng', idea: 'Các ô bo tròn nhiều màu. Bài học là một cuộc trò chuyện: giáo sư nói, bạn đáp, kéo lên xem lại được hết.', font: 'Lexend:wght@400;500;600;700' },
  trinh: { name: 'Hành Trình', tone: 'Phiêu lưu, khám phá', idea: 'Mở app là thấy thành phố của bạn. Bài học cắm cờ ngay trên bản đồ, mỗi bài đi qua từng chặng.', font: 'Chakra+Petch:wght@500;600;700&family=Sarabun:wght@400;500;600;700' },
  gon: { name: 'Gọn', tone: 'Chuyên nghiệp, yên tĩnh', idea: 'Ba cột như phần mềm làm việc. Tìm nhanh bằng Ctrl K, trả lời bằng phím số, thuật ngữ nằm ở lề.', font: 'Archivo:wdth,wght@75..100,400..700' },
  sac: { name: 'Sắc', tone: 'Mạnh, vui mắt, chữ lớn', idea: 'Mỗi màn hình một mảng màu, lật ngang như thẻ. Bài học chiếm trọn màn hình, mỗi lần một ý.', font: 'Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800' },
};
const LS = 'ghe5:ui', root = document.documentElement;
let U = null;
export const cur = () => U;
export const current = () => root.dataset.ui;
export const NAV = [['ban', 'Học', 'hoc'], ['on', 'Ôn', 'on'], ['dau', 'Đấu tập', 'dau'], ['thanh-pho', 'Thành phố', 'city'], ['nhat-ky', 'Nhật ký', 'nk'], ['thuat-ngu', 'Thuật ngữ', 'tn'], ['huong-dan', 'Hướng dẫn', 'hd'], ['giao-dien', 'Giao diện', 'gd']];
// Có tài khoản thì thêm xếp hạng, tài khoản, và quản trị nếu là quản trị viên
export const nav = () => (phien() ? [...NAV.slice(0, 5), ['xep-hang', 'Xếp hạng', 'hang'], ...(laAdmin() ? [['quan-tri', 'Quản trị', 'qt']] : []), ...NAV.slice(5), ['tai-khoan', 'Tài khoản', 'tk']] : NAV);
let trongPho = false;
export const khung = () => trongPho ? $('#shell').replaceChildren() : thanh.khung($('#shell'), U, nav(), link);
export { thanh };
export const link = ([h, t, i], c = '') => `<a href="#${h}" data-nav="${h}" class="${c}">${icon(i)}<span>${t}</span>${h === 'on' ? '<b data-due hidden></b>' : ''}</a>`;


export async function apply(id) {
  if (!THEMES[id]) id = 'dem';
  const css = $('#uicss'), href = `ui/${id}.css`, m = import(`./ui/${id}.js`);
  if (css.getAttribute('href') !== href) await new Promise(r => { css.onload = css.onerror = r; css.href = href; setTimeout(r, 4000); });
  const f = `https://fonts.googleapis.com/css2?family=${THEMES[id].font}&display=swap`; if ($('#uifont').getAttribute('href') !== f) $('#uifont').href = f;
  U?.leave?.(); U = (await m).default; root.dataset.ui = id; setArt(U);
  try { localStorage.setItem(LS, id); } catch { /* bỏ qua */ }
  khung();
}
// Thành phố là một trang riêng, một kiểu dáng duy nhất cho mọi giao diện: vào thì đổi sang ui/pho.css, ra thì trả lại giao diện đang dùng
export async function vaoPho(co) {
  if (co === trongPho) return; trongPho = co; if (!co) return apply(saved() || 'dem');
  const css = $('#uicss'); await new Promise(r => { css.onload = css.onerror = r; css.href = 'ui/pho.css'; setTimeout(r, 4000); }); const f = 'https://fonts.googleapis.com/css2?family=' + THEMES.trinh.font + '&display=swap'; if ($('#uifont').getAttribute('href') !== f) $('#uifont').href = f;
  U?.leave?.(); root.dataset.ui = 'pho'; delete root.dataset.tb; khung();
}
export const saved = () => { try { return localStorage.getItem(LS); } catch { return null; } };
export async function choose(id) { await apply(id); return store.patch('cfg', { k: 'cfg', ui: id }); }
export const stale = () => { if (trongPho) return null; const c = store.get('cfg')?.ui; return THEMES[c] && c !== root.dataset.ui ? c : null; };   // máy khác vừa đổi

// Trang chọn giao diện: hình chụp thật của từng cái
export function picker(app, done) {
  app.innerHTML = `<section class="wrap top"><h1>Giao diện</h1><p>Năm cách trình bày, chung một tiến độ và một thành phố. Đổi lúc nào cũng được, không mất gì.</p><div id="o-tb"></div><h2>Kiểu trình bày</h2><div class="gds" data-kotn>${Object.entries(THEMES).map(([k, t]) => `<button class="gd ${k}" data-ui="${k}" aria-pressed="${k === current()}"><img src="img/ui-${k}.webp" alt="Trang chính của giao diện ${t.name}" width="800" height="500" loading="lazy"><span><b>${t.name}</b><em>${t.tone}</em><small>${t.idea}</small></span></button>`).join('')}</div></section>`;
  thanh.oChon($('#o-tb', app), done);
  $$('.gd', app).forEach(b => (b.onclick = async () => { b.setAttribute('aria-busy', true); const p = choose(b.dataset.ui); done(p); await p.catch(() => {}); }));
}

/* ---------- mảnh dữ liệu dùng chung, cách bày thì mỗi giao diện một kiểu ---------- */
export const five = n => `<span class="five" role="img" aria-label="${n} trên 5 bài hôm nay">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
export const plan = D => (D.plan.length ? `<ol class="plan">${D.plan.map(x => `<li class="${x.on ? 'done' : ''}"><a href="${x.href}">${icon(x.i || 'hoc')}<span>${esc(x.t)}</span><em>${x.on ? 'xong' : x.m ? x.m + ' phút' : ''}</em></a></li>`).join('')}</ol>` : '');
export const cta = (D, c = '') => (D.todo ? `<a class="btn go1 ${c}" href="${D.todo.href}">${D.go}${icon('di')}</a>${D.quick ? '<a class="lnk" href="#nam-phut">Chỉ có 5 phút</a>' : ''}` : `<a class="btn go1 ${c}" href="#thanh-pho">Xem thành phố${icon('di')}</a>`);
export const news = D => (D.nu ? `<h2>${esc(D.nu.title)}</h2><p>${md(D.nu.body)}</p><p class="use">${md(D.nu.use)}</p><p class="src">${/^https:\/\//.test(D.nu.url || '') ? `<a href="${esc(D.nu.url)}" target="_blank" rel="noopener">${esc(D.nu.src)}</a>` : ''}${D.nu.live ? '<span>Tin tìm tự động, nên mở nguồn đọc lại trước khi dùng.</span>' : D.search ? '<button class="ghost" id="fresh">Tìm tin mới trên mạng</button>' : ''}</p>` : '');
export const miss = D => D.ms.slice(0, 4).map(m => `<div class="viec ${esc(m.subject)}"><p><b>${esc(m.do)}</b><small>${esc(m.title)}, giao ${m.when}</small></p><span class="row"><button class="ghost" data-m="${esc(m.id)}" data-d="${m.day}">${icon('viec')}Kể lại</button><button class="lnk" data-bo="${esc(m.id)}" data-d="${m.day}">Không làm, bỏ qua</button></span></div>`).join('');
export const notes = D => [D.fresh && `<p><b>Lần đầu tới đây?</b> App chỉ tận nơi từng nút, từ dễ tới khó. Dừng lúc nào cũng được. <a href="#huong-dan" data-cd="0">Chỉ tôi từng bước</a> <a href="#giao-dien">Giao diện</a></p>`, D.fixed.length && `<p><b>Bài bạn đã học vừa được sửa số liệu:</b> ${D.fixed.map(x => `<a href="#hoc-${x.id}">${esc(x.title)}</a>`).join(', ')}</p>`, D.low.length && `<p><b>Sắp hết bài:</b> ${D.low.map(x => `${esc(x.subject)} còn ${x.left}`).join(', ')}. Giáo sư sẽ soạn thêm.</p>`, D.recap && `<p><b>Tuần qua:</b> ${D.recap}</p>`].filter(Boolean).map(x => `<div class="tbao">${x}</div>`).join('');
export const event = D => (D.K.cho.length ? `<a class="suco" href="#thanh-pho">${icon('bao')}<span><b>${D.K.cho[0].ten}${D.K.cho.length > 1 ? ` và ${D.K.cho.length - 1} chuyện khác` : ''}</b><small>${esc(D.K.cho[0].ke)}</small></span></a>` : '');
export const them = N => `<details class="mth"><summary aria-label="Thuật ngữ, hướng dẫn, giao diện">${icon('menu')}<span>Thêm</span></summary><nav aria-label="Thêm">${N.slice(5).map(n => link(n)).join('')}</nav></details>`;
export const muc = n => `<span class="muc" role="img" aria-label="Mức ${n} trên 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
export const han = l => (l.exp ? '<u>Số liệu quá hạn kiểm, chờ giáo sư soát lại</u>' : '');
export const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
export { icon, esc, md, $, $$, getJSON };
