// Năm giao diện. Mỗi cái là một mô-đun trong js/ui/ và một file CSS trong ui/: tự vẽ thanh điều hướng, trang chính, trình học, thẻ ôn và màn kết.
import { $, $$, esc, md, getJSON, web, LANG } from './util.js';
import { phien, laAdmin } from './dongbo.js';
import { icon } from './icons.js';
import * as store from './store.js';
import { setArt } from './visuals.js';

export const THEMES = {
  dem: { name: 'Night', tone: 'Bold, sharp, graphic', idea: 'A dark dashboard. Four 3D character posters, numbers in neat tiles, an icon sidebar.', font: 'Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600;700' },
  nang: { name: 'Sunny', tone: 'Friendly, bright, light', idea: 'Rounded, colorful tiles. Each lesson is a chat: the professor talks, you answer, and you can scroll back through all of it.', font: 'Lexend:wght@400;500;600;700' },
  trinh: { name: 'Journey', tone: 'Adventure, discovery', idea: 'Open the app and you\'re in your city. Lessons are flags on the map, and each one moves stop by stop.', font: 'Chakra+Petch:wght@500;600;700&family=Sarabun:wght@400;500;600;700' },
  gon: { name: 'Clean', tone: 'Professional, quiet', idea: 'Three columns, like the software you work in. Quick search with Ctrl K, answers with number keys, terms in the margin.', font: 'Archivo:wdth,wght@75..100,400..700' },
  sac: { name: 'Vivid', tone: 'Strong, playful, big type', idea: 'Every screen is a block of color that flips sideways like a card. Lessons fill the screen, one idea at a time.', font: 'Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800' },
};
const LS = 'ghe5:ui', root = document.documentElement;
let U = null;
export const cur = () => U;
export const current = () => root.dataset.ui;
export const NAV = [['ban', 'Learn', 'hoc'], ['on', 'Review', 'on'], ['dau', 'Spar', 'dau'], ['thanh-pho', 'City', 'city'], ['nhat-ky', 'Journal', 'nk'], ['thuat-ngu', 'Glossary', 'tn'], ['huong-dan', 'Guide', 'hd'], ['giao-dien', 'Themes', 'gd']];
// Có tài khoản thì thêm xếp hạng, tài khoản, và quản trị nếu là quản trị viên
export const nav = () => (phien() ? [...NAV.slice(0, 5), ['xep-hang', 'Ranking', 'hang'], ...(laAdmin() ? [['quan-tri', 'Admin', 'qt']] : []), ...NAV.slice(5), ['tai-khoan', 'Account', 'tk']] : NAV);
export const khung = () => { $('#shell').innerHTML = U.shell(nav()); U.bind?.($('#shell')); };
export const link = ([h, t, i], c = '') => `<a href="#${h}" data-nav="${h}" class="${c}">${icon(i)}<span>${t}</span>${h === 'on' ? '<b data-due hidden></b>' : ''}</a>`;

// Nút đổi ngôn ngữ: ghi tên thứ tiếng kia bằng chính thứ tiếng đó. Bản Anh là bộ mã riêng (app/js-en) nên đổi là tải lại trang; bài đang dở được giữ.
const KIA = LANG === 'en' ? { l: 'vi', t: 'Tiếng Việt' } : { l: 'en', t: 'English' };
export const ngu = (c = '') => `<button type="button" class="ngu ${c}" data-ngu="${KIA.l}" lang="${KIA.l}" title="${KIA.t}" aria-label="${KIA.t}">${icon('ngu')}<span>${KIA.t}</span></button>`;
const NG = 'ghe5:ngu', ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* bỏ qua */ } return null; };
export async function doiNgu(l) {
  ls(NG, l); ls(NG + ':gui', '1');
  await Promise.race([store.patch('cfg', { k: 'cfg', ngu: l }).then(() => ls(NG + ':gui', null)).catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  location.reload();
}
// Ngôn ngữ đi theo tài khoản: máy này vừa chọn thì gửi lên, máy khác đã chọn thì theo. Trả về thứ tiếng cần đổi sang.
export function nguKhac() {
  const l = store.get('cfg')?.ngu; if (ls(NG + ':gui')) { if (store.state.mode !== 'loading') { ls(NG + ':gui', null); if (l !== LANG) store.patch('cfg', { k: 'cfg', ngu: LANG }); } return null; }
  if (!l || l === LANG || !['en', 'vi'].includes(l)) return null; ls(NG, l); return ls(NG) === l && document.documentElement.lang !== l ? l : null;
}

export async function apply(id) {
  if (!THEMES[id]) id = 'dem';
  const css = $('#uicss'), href = `ui/${id}.css`, m = import(`./ui/${id}.js`);
  if (css.getAttribute('href') !== href) await new Promise(r => { css.onload = css.onerror = r; css.href = href; setTimeout(r, 4000); });
  const f = `https://fonts.googleapis.com/css2?family=${THEMES[id].font}&display=swap`; if ($('#uifont').getAttribute('href') !== f) $('#uifont').href = f;
  U?.leave?.(); U = (await m).default; root.dataset.ui = id; setArt(U);
  try { localStorage.setItem(LS, id); } catch { /* bỏ qua */ }
  khung();
}
export const saved = () => { try { return localStorage.getItem(LS); } catch { return null; } };
export async function choose(id) { await apply(id); return store.patch('cfg', { k: 'cfg', ui: id }); }
export const stale = () => { const c = store.get('cfg')?.ui; return THEMES[c] && c !== root.dataset.ui ? c : null; };   // máy khác vừa đổi

// Trang chọn giao diện: hình chụp thật của từng cái
export function picker(app, done) {
  app.innerHTML = `<section class="wrap top"><h1>Themes</h1><p>Five ways to see the same progress and the same city. Switch anytime, nothing is lost.</p><p class="ngu-h">${ngu('ghost')}</p><div class="gds" data-kotn>${Object.entries(THEMES).map(([k, t]) => `<button class="gd ${k}" data-ui="${k}" aria-pressed="${k === current()}"><img src="img/ui-${k}${LANG === 'en' ? '-en' : ''}.webp" alt="Home page in the ${t.name} theme" width="800" height="500" loading="lazy"><span><b>${t.name}</b><em>${t.tone}</em><small>${t.idea}</small></span></button>`).join('')}</div></section>`;
  $$('.gd', app).forEach(b => (b.onclick = async () => { b.setAttribute('aria-busy', true); const p = choose(b.dataset.ui); done(p); await p.catch(() => {}); }));
}

/* ---------- mảnh dữ liệu dùng chung, cách bày thì mỗi giao diện một kiểu ---------- */
export const five = n => `<span class="five" role="img" aria-label="${n} of 5 lessons today">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
export const plan = D => (D.plan.length ? `<ol class="plan">${D.plan.map(x => `<li class="${x.on ? 'done' : ''}"><a href="${x.href}">${icon(x.i || 'hoc')}<span>${esc(x.t)}</span><em>${x.on ? 'done' : x.m ? x.m + ' min' : ''}</em></a></li>`).join('')}</ol>` : '');
export const cta = (D, c = '') => (D.todo ? `<a class="btn go1 ${c}" href="${D.todo.href}">${D.go}${icon('di')}</a>${D.quick ? '<a class="lnk" href="#nam-phut">Only 5 minutes?</a>' : ''}` : `<a class="btn go1 ${c}" href="#thanh-pho">See the city${icon('di')}</a>`);
export const news = D => (D.nu ? `<h2>${esc(D.nu.title)}</h2><p>${md(D.nu.body)}</p><p class="use">${md(D.nu.use)}</p><p class="src">${/^https:\/\//.test(D.nu.url || '') ? `<a href="${esc(D.nu.url)}" target="_blank" rel="noopener">${esc(D.nu.src)}</a>` : ''}${D.nu.live ? '<span>Found automatically, so open the source and read it before you rely on it.</span>' : D.search ? '<button class="ghost" id="fresh">Look for something new online</button>' : ''}</p>` : '');
export const miss = D => D.ms.slice(0, 4).map(m => `<div class="viec ${esc(m.subject)}"><p><b>${esc(m.do)}</b><small>${esc(m.title)}, assigned ${m.when}</small></p><span class="row"><button class="ghost" data-m="${esc(m.id)}" data-d="${m.day}">${icon('viec')}Report back</button><button class="lnk" data-bo="${esc(m.id)}" data-d="${m.day}">Didn't do it, skip</button></span></div>`).join('');
export const notes = D => [D.fresh && `<p><b>First time here?</b> See how it works in two minutes of pictures, or pick a theme you like. <a href="#huong-dan">How it works</a> <a href="#giao-dien">Themes</a> ${ngu('lnk')}</p>`, D.fixed.length && `<p><b>Figures were corrected in lessons you've taken:</b> ${D.fixed.map(x => `<a href="#hoc-${x.id}">${esc(x.title)}</a>`).join(', ')}</p>`, D.low.length && `<p><b>Running low on lessons:</b> ${D.low.map(x => `${esc(x.subject)}: ${x.left} left`).join(', ')}. The professors add more every day.</p>`, D.recap && `<p><b>Last week:</b> ${D.recap}</p>`].filter(Boolean).map(x => `<div class="tbao">${x}</div>`).join('');
export const event = D => (D.K.cho.length ? `<a class="suco" href="#thanh-pho">${icon('bao')}<span><b>${D.K.cho[0].ten}${D.K.cho.length > 1 ? ` and ${D.K.cho.length - 1} more` : ''}</b><small>${esc(D.K.cho[0].ke)}</small></span></a>` : '');
export const them = N => `<details class="mth"><summary aria-label="Glossary, guide, themes">${icon('menu')}<span>More</span></summary><nav aria-label="More">${N.slice(5).map(n => link(n)).join('')}${ngu()}</nav></details>`;
export const muc = n => `<span class="muc" role="img" aria-label="Level ${n} of 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
export const han = l => (l.exp ? '<u>Figures are past their check date, waiting for a professor to review them</u>' : '');
export const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
export { icon, esc, md, $, $$, getJSON };
