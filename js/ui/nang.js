// NẮNG: ô bo tròn nhiều màu, học như đang nói chuyện. Thầy cô nói, bạn đáp, cuộn lên là xem lại được hết.
import { icon, esc, plan, cta, news, miss, notes, event, link, pct, them, muc, han, ngu } from '../ui.js';
import { face, canh, dung } from '../scenes.js';
import { fmt } from '../util.js';

const AI = { sales: 'co-Vuong', marketing: 'Linh9', taxes: 'bac-Tam', social: 'Duyen2', boss: 'quan-thanh' };
export default {
  feed: true, feedTop: 96,
  shell: N => `<nav class="noi" aria-label="Chính"><a class="brand" href="#ban">Ghế Thứ Năm</a><div>${N.slice(0, 5).map(n => link(n)).join('')}</div><div class="le">${N.slice(5).map(n => link(n)).join('')}${ngu()}</div></nav>${them(N)}`,
  avatar: (k, c) => face(AI[k], 2, 'mask ' + c),
  hero: k => dung(AI[k]),
  home: D => { const L = D.next.find(x => x.lead) || D.next[0]; return `<div class="n">
    <section class="t chao"><div><p class="ng">${D.date}${D.streak > 1 ? `, ${D.streak} ngày liền` : ''}</p><h1>${D.hello}</h1><p>${D.sub}</p><p class="row">${cta(D)}</p></div>${L.canh ? canh(L.canh, L.id) : ''}</section>
    <section class="t tpn1"><div data-city="nho"></div><a href="#thanh-pho">${icon('city')}<span><b>${esc(D.K.bac.ten)}</b>${fmt(D.K.dan)} cư dân</span>${icon('di')}</a></section>
    ${event(D) || notes(D) ? `<div class="n-bao">${event(D)}${notes(D)}</div>` : ''}
    ${D.next.map(x => `<a class="t mon ${x.s}" href="${x.href}"><span class="dn">${face(AI[x.s], 2)}${x.moi ? '<em class="moi1">Mới</em>' : ''}<i>${icon(x.s)}</i></span><small>${esc(x.subject)}</small><b>${esc(x.title)}</b><span class="tk"><i style="width:${pct(x.count, x.all)}%"></i></span><small>${x.count}/${x.all} bài${x.min ? `, bài này ${x.min} phút` : ''}</small></a>`).join('')}
    <section class="t kh" data-z><h2>Hôm nay làm gì</h2>${plan(D)}<p class="cham" role="img" aria-label="${D.n} trên 5 bài">${[0, 1, 2, 3, 4].map(i => `<i class="${i < D.n ? 'on' : ''}">${i < D.n ? icon('nha') : i + 1}</i>`).join('')}</p></section>
    ${D.nu ? `<section class="t tin1" data-z><p class="nh">${icon('tin')}Hôm nay biết thêm</p>${news(D)}</section>` : ''}
    <section class="t nho1"><h2>${icon('nho')}Trí nhớ</h2><div>${D.next.map(x => `<p class="${x.s}"><span>${esc(x.subject)}</span><i><b style="height:${x.keep ?? 4}%"></b></i><em>${x.keep == null ? 'chưa học' : x.keep + '%'}</em></p>`).join('')}</div></section>
    ${D.ms.length ? `<section class="t vi1" id="viec"><h2>${icon('viec')}Chuyện ngoài đời, kể nghe</h2>${miss(D)}</section>` : ''}</div>`; },
  // Trang môn: giáo sư đứng đó nói một câu, mỗi bài là một tấm tranh
  mon: M => `<div class="n-m ${M.s}"><section class="t n-g">${dung(AI[M.s])}<div><small>${esc(M.subject)}</small><h1>${esc(M.line)}</h1><p>${esc(M.how)}</p>${M.next ? `<p class="row"><a class="btn" href="${M.next.href}">Học bài kế tiếp${icon('di')}</a></p>` : ''}</div></section>${M.lim}
    ${M.mods.map(g => `<h2>${esc(g.m)}</h2><div class="n-tr">${g.l.map(l => `<a class="t ${l.ke ? 'ke' : l.r != null ? 'did' : ''}" href="${l.href}">${l.canh ? canh(l.canh, l.id) : ''}<span>${l.r != null ? `<em>${icon('nha')}${l.r} điểm</em>` : l.ke ? '<em class="n-ke">Kế tiếp</em>' : l.moi ? '<em class="moi1">Mới</em>' : ''}<b>${esc(l.title)}</b><small>${l.minutes} phút ${han(l)}</small></span></a>`).join('')}</div>`).join('')}
    <div class="n-hai"><section class="t" id="tool"></section><section class="t"><h2>${M.dau}</h2><div id="sps"></div></section></div><div id="nextup"></div></div>`,
  // Đấu tập: như hộp thư, mỗi người nhắn cho bạn câu mở đầu
  cas: l => `<div class="n-thu">${l.map(x => `<a class="${x.s}" href="${x.href}">${face(x.id, 2)}<span><b>${esc(x.title)}</b><q>${esc(x.open)}</q><small>${esc(x.type)}</small></span><em>${x.best ? x.best + ' điểm' : x.lv}</em></a>`).join('')}</div>`,
  dau(T) { return `<div class="n-m n-hop"><header class="t"><h1>${T.h}</h1><p>${T.p}</p><p class="row">${T.btn}</p></header>${T.lim}<div class="n-hai">${T.all.map(g => `<section class="t ${g.s}"><h2>${icon(g.s)}${esc(g.subject)}</h2>${this.cas(g.l)}</section>`).join('')}</div></div>`; },
  player: ({ L, p, st, mask }) => `<header class="np">${mask}<div><b>${esc(p.name)}</b><small>${esc(L.title)}</small></div><div class="cham2">${st.map((x, i) => `<i data-buoc="${i}" title="${esc(x.ten)}"></i>`).join('')}</div><span id="pos"></span><a class="lnk" href="#${L.subject}" aria-label="Thoát bài">${icon('dong')}</a></header><div id="stage"></div>`,
  reply: t => `<p class="dap"><span>${esc(t.trim())}</span></p>`,
  recall: (Q, z) => `<div class="lat" data-z><p class="so1">${Array.from({ length: Q.total }, (_, i) => `<i class="${i < Q.i ? 'on' : ''}"></i>`).join('')}</p><div class="mat">${face(AI[Q.s], 2)}<div><small>${Q.note}</small><h2 class="rq">${Q.q}</h2></div></div>${z}</div>`,
  closing: D => { const q = D.qua; return `<section class="nk1"><div class="t kc" data-city="${q ? 'moi' : 'nho'}" ${q ? `data-id="${q.id}"` : 'data-xa="110"'}></div><div class="kt">${q ? `<div class="t kd"><span class="diem">${D.score}</span><p>${D.say}</p></div><div class="t kx ${D.s}"><small>${q.moi ? 'Vừa dựng xong ở' : q.len ? 'Vừa nâng cấp ở' : 'Vẫn đứng vững ở'} ${esc(q.khu)}</small><h1>${esc(q.ten)}</h1><p>${q.cap}${q.dan > 0 ? `. ${q.dan} người vừa dọn tới` : ''}.${q.bac ? ` <b>Nơi này giờ đã là ${q.bac.ten}.</b>` : q.con ? ` Thêm ${q.con.con} bài nữa là thành ${q.con.ten}.` : ''}</p>${q.dep ? `<p class="dep">${icon('viec')}${esc(q.dep)}</p>` : ''}</div>` : `<div class="t kx"><h1>${D.h}</h1><p>${D.say}</p></div>${D.mai ? `<div class="t kx ${D.mai.s}"><small>Mai mình học</small><h2>${esc(D.mai.title)}</h2><p>${esc(D.mai.hook.slice(0, 190))}${D.mai.hook.length > 190 ? '…' : ''}</p></div>` : ''}`}${D.warn ? `<div class="t">${esc(D.warn)}</div>` : ''}${D.mission ? `<div class="t kv">${icon('viec')}<p><small>Thử ngoài đời</small>${esc(D.mission)}</p></div>` : ''}<div class="t ks">${q ? `<h2>${D.h}</h2>` : ''}<p class="row">${D.btns}</p></div></div></section>`; },
};
