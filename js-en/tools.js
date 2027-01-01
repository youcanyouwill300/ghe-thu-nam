// Dụng cụ riêng của mỗi môn: mỗi giáo sư một cách luyện, không phụ thuộc nhau.
import { $, $$, esc, fmt, money, clamp, words, getJSON } from './util.js';
import * as live from './live.js';

const slider = (id, label, min, max, step, value, unit = '$') => `<label class="sl" for="${id}"><span>${label}<output id="${id}o"></output></span><input type="range" id="${id}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const show = (n, u) => (u === '$' ? money(n) : fmt(n, 2) + u);
function wire(el, draw) {
  const get = () => Object.fromEntries($$('input,select', el).map(i => [i.id, i.type === 'range' || i.type === 'number' ? +i.value : i.value]));
  const upd = () => { $$('input[type=range]', el).forEach(i => ($('#' + i.id + 'o', el).textContent = show(+i.value, i.dataset.unit))); draw(get()); };
  el.addEventListener('input', upd); upd();
}

export const tools = {
  sales(el) {
    el.innerHTML = `<h2>The bargaining scale</h2><p>Drag both walk-away points and the deal price. See how much of the pie you're taking.</p><div class="tool"><div>
      ${slider('zs', 'Seller: the lowest you\'d accept', 0, 10000, 100, 4200)}${slider('zb', 'Buyer: the most they\'d pay', 0, 10000, 100, 6500)}${slider('zp', 'Deal price', 0, 10000, 50, 5000)}</div><div class="out" aria-live="polite"></div></div>`;
    wire(el, v => {
      const z = v.zb - v.zs, p = n => n / 100, out = $('.out', el);
      const pct = z > 0 ? clamp((v.zp - v.zs) / z, 0, 1) : 0;
      const say = z <= 0 ? 'There\'s no overlap. Better talking won\'t fix it. Change the terms (timing, volume, warranty) or walk away.'
        : v.zp < v.zs ? 'You just closed below your own walk-away point. You\'d have done better leaving.' : v.zp > v.zb ? 'They\'ll walk. This price is past their walk-away point.'
        : pct < 0.35 ? 'It feels like a good price because you\'re comparing it with your walk-away point. Compared with the overlap, you just gave nearly all of it away.' : pct > 0.65 ? 'Most of it is yours. Check whether they\'d still want to do business with you again.' : 'Fairly even. Now look for something cheap for you and valuable to them, and make the pie bigger.';
      out.innerHTML = `<div class="v-range"><div class="sp a"><span>You'd sell</span><i><b style="left:${p(v.zs)}%;width:${100 - p(v.zs)}%"></b></i></div><div class="sp b"><span>They'd buy</span><i><b style="left:0;width:${p(v.zb)}%"></b></i></div><div class="ax">${z > 0 ? `<u style="left:${p(v.zs)}%;width:${p(z)}%"></u>` : ''}<s style="left:${p(v.zp)}%"><b>${money(v.zp)}</b>deal</s></div></div>
        <p class="big">${z > 0 ? `${fmt(100 * pct)}% of the pie is yours` : 'No overlap'}</p><p>${say}</p>`;
    });
  },

  marketing(el) {
    el.innerHTML = `<h2>The funnel room</h2><p>Turn each valve, watch where the money goes and see which one to fix first.</p><div class="tool"><div>
      ${slider('mb', 'Monthly budget', 500, 50000, 500, 6000)}${slider('mc', 'CPM', 2, 80, 1, 18)}${slider('mt', 'CTR', 0.2, 8, 0.1, 1.4, '%')}${slider('mv', 'Clicks that become customers', 0.2, 20, 0.1, 2.5, '%')}${slider('ma', 'Gross profit per customer', 10, 2000, 10, 240)}</div><div class="out" aria-live="polite"></div></div>`;
    const calc = v => { const imp = v.mb / v.mc * 1000, clk = imp * v.mt / 100, cus = clk * v.mv / 100; return { imp, clk, cus, profit: cus * v.ma - v.mb, cpa: cus ? v.mb / cus : 0, cpc: clk ? v.mb / clk : 0 }; };
    wire(el, v => {
      const r = calc(v), alt = [['CPM down 20%', { ...v, mc: v.mc * .8 }], ['CTR up 20%', { ...v, mt: v.mt * 1.2 }], ['Conversion rate up 20%', { ...v, mv: v.mv * 1.2 }], ['Gross profit up 20%', { ...v, ma: v.ma * 1.2 }], ['Budget up 20%', { ...v, mb: v.mb * 1.2 }]].map(([n, x]) => [n, calc(x).profit - r.profit]);
      const max = Math.max(...alt.map(a => Math.abs(a[1]))) || 1;
      $('.out', el).innerHTML = `<p class="big ${r.profit < 0 ? 'neg' : ''}">${money(Math.round(r.profit))} ${r.profit < 0 ? 'loss' : 'profit'} a month</p>
        <dl class="data"><div><dt>Impressions</dt><dd>${fmt(r.imp)}</dd></div><div><dt>Click</dt><dd>${fmt(r.clk)}</dd></div><div><dt>CPC</dt><dd>$${fmt(r.cpc, 2)}</dd></div><div><dt>Customers</dt><dd>${fmt(r.cus, 1)}</dd></div><div><dt>CPA</dt><dd>$${fmt(r.cpa, 2)}</dd></div><div><dt>Break-even CPA</dt><dd>${money(v.ma)}</dd></div></dl>
        <h3>How much profit changes for each valve</h3><div class="v-bars">${alt.map(([n, d]) => `<div class="${d < 0 ? 'neg' : d === max ? 'hot' : ''}"><span>${n}</span><i><b style="width:${100 * Math.abs(d) / max}%"></b></i><em>${d > 0 ? '+' : ''}${money(Math.round(d))}</em></div>`).join('')}</div>
        <p>${r.profit < 0 ? 'If you lose money on every customer, a bigger budget only makes the loss bigger.' : 'This model assumes prices hold as you spend more. In real life CPM and CPA usually get worse as you scale.'}</p>`;
    });
  },

  async taxes(el) {
    const P = await getJSON('content/taxes/_params.json');
    const yrs = Object.keys(P.years).sort();
    el.innerHTML = `<h2>Scratch return</h2><p>An estimate to show how things work, not a substitute for a return. It leaves out QBI, child credits, SDI, Additional Medicare Tax and NIIT.</p><div class="tool"><div>
      <div class="two"><label for="ty">Tax year<select id="ty">${yrs.map(y => `<option>${y}</option>`).join('')}</select></label><label for="ts">Filing status<select id="ts"><option value="single">Single</option><option value="mfj">Married filing jointly</option><option value="hoh">Head of household</option></select></label></div>
      ${slider('tw', 'W-2 wages', 0, 400000, 1000, 75000)}${slider('tn', 'Net 1099 income (after expenses)', 0, 300000, 1000, 20000)}${slider('tk', 'Traditional 401(k)', 0, 30000, 500, 0)}${slider('th', 'HSA (self-only)', 0, 5000, 100, 0)}</div><div class="out" aria-live="polite"></div></div>`;
    const tax = (inc, br) => { let t = 0, lo = 0; for (const [up, r] of br) { const hi = up ?? Infinity; if (inc > lo) t += (Math.min(inc, hi) - lo) * r; lo = hi; } return t; };
    const top = (inc, br) => (br.find(([up]) => up === null || inc < up) || br.at(-1))[1];
    const run = v => {
      const y = P.years[v.ty], f = y.federal, c = y.california, s = v.ts;
      const k = Math.min(v.tk, f.k401, v.tw), h = Math.min(v.th, f.hsaSelf), base = v.tn * 0.9235;
      const se = base >= 400 ? Math.min(base, Math.max(0, f.ssWageBase - v.tw)) * 0.124 + base * 0.029 : 0;
      const agi = Math.max(0, v.tw + v.tn - k - h - se / 2), ti = Math.max(0, agi - f.standard[s]), ft = tax(ti, f.brackets[s]);
      let ct = null, cti = 0;
      if (c?.brackets?.[s]) { cti = Math.max(0, agi + h - c.standard[s]); ct = Math.max(0, tax(cti, c.brackets[s]) - (c.exemptionCredit?.[s] || 0)); }
      return { k, h, se, agi, ti, ft, ct, cti, total: ft + se + (ct || 0), fr: top(ti, f.brackets[s]), cr: ct === null ? null : top(cti, c.brackets[s]), f };
    };
    wire(el, v => {
      const r = run(v), gross = v.tw + v.tn, up = run({ ...v, tk: v.tk + 1000 }), can = up.k > r.k;
      const parts = [['Federal income tax', r.ft, 'a'], ['Self-employment', r.se, 'b'], ['California', r.ct || 0, 'c'], ['What\'s left', Math.max(0, gross - r.total), 'd']];
      $('.out', el).innerHTML = `<p class="big">${money(Math.round(r.total))} estimated tax</p>
        <div class="v-stack"><div>${parts.map(p => `<i class="${p[2]}" style="flex:${gross ? p[1] / gross : 0}"></i>`).join('')}</div><ul>${parts.map(p => `<li class="${p[2]}"><span>${p[0]}</span><b>${p[0] === 'California' && r.ct === null ? 'not available' : money(Math.round(p[1]))}</b></li>`).join('')}</ul></div>
        <dl class="data"><div><dt>Federal AGI</dt><dd>${money(Math.round(r.agi))}</dd></div><div><dt>Taxable income</dt><dd>${money(Math.round(r.ti))}</dd></div><div><dt>Top bracket</dt><dd>${fmt(100 * r.fr, 1)}%${r.cr !== null ? ` + CA ${fmt(100 * r.cr, 1)}%` : ''}</dd></div><div><dt>Total tax / total income</dt><dd>${gross ? fmt(100 * r.total / gross, 1) : 0}%</dd></div></dl>
        <p>${can ? `Put another $1,000 into the 401(k): about <b>${money(Math.round(r.total - up.total))}</b> less tax this year.` : r.k >= r.f.k401 ? `You've hit the ${esc(v.ty)} 401(k) limit: ${money(r.f.k401)}.` : 'You need W-2 wages to contribute to an employer 401(k). If you have 1099 income, see the solo 401(k)/SEP lesson.'}${v.ty !== '2026' && r.ct === null ? ' California hasn\'t published all of its figures for this year.' : ''}</p>
        <p class="note">Figures checked ${esc(P.verified)}: ${P.sources.slice(0, 4).map(s => /^https:/.test(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : '').join(', ')}</p>`;
    });
  },

  social(el, prof) {
    const SAY = ['I just moved to Irvine three months ago.', 'Work\'s been a little crazy lately.', 'I just got back from visiting my parents in Texas.', 'I mostly stay home and cook on weekends.', 'I used to play piano, but not anymore.', 'I\'ve been selling houses for twelve years.', "Honestly, I almost didn't come tonight.", 'My kid just started first grade.', "We're launching something new next month.", 'I studied architecture, and now I\'m in insurance.', 'I\'m training for a half marathon.', "It's been a weird year.", 'I come to this place every week.', "I'm more of a morning person.", 'I left my job last month.', 'I grew up with three sisters.', 'I met the host in college.', 'I\'m learning Vietnamese again.', 'I honestly hate networking.', 'My dad taught me how to fix cars.'];
    let cur = Math.floor(Math.random() * SAY.length), t0 = 0, tick;
    el.innerHTML = `<h2>Catch the thread</h2><p>They just said one thing. In 30 seconds, come up with <b>two follow-up questions</b> that build on their own words, without steering it back to you.</p><div class="tool one"><div class="b them say"></div><textarea id="thr" rows="3" placeholder="Your two questions"></textarea><p class="wc"><button class="ghost mic" hidden>Speak</button><span class="tm">Your 30 seconds start when you type</span></p><p><button class="main chk">Done</button> <button class="ghost nxt">Another line</button></p><div class="out" aria-live="polite"></div></div>`;
    const ta = $('textarea', el), out = $('.out', el), tm = $('.tm', el);
    const reset = () => { clearInterval(tick); t0 = 0; ta.value = ''; out.innerHTML = ''; tm.textContent = 'Your 30 seconds start when you type'; $('.say', el).textContent = SAY[cur]; };
    ta.oninput = () => { if (t0) return; t0 = Date.now(); tick = setInterval(() => { if (!ta.isConnected) return clearInterval(tick); const l = 30 - Math.round((Date.now() - t0) / 1000); tm.textContent = l > 0 ? `${l} seconds left` : 'Time\'s up. Go with what you have.'; if (l <= 0) clearInterval(tick); }, 500); };
    live.bindMic($('.mic', el), ta);
    $('.nxt', el).onclick = () => { cur = (cur + 1) % SAY.length; reset(); };
    $('.chk', el).onclick = async () => {
      clearInterval(tick); const a = ta.value, q = (a.match(/\?/g) || []).length;
      if (words(a) < 4) { out.innerHTML = '<p>Write two questions first.</p>'; return; }
      const stop = new Set(['been', 'when', 'come', 'place', 'every', 'that', 'this', 'just', 'with', 'from', 'more', 'have']);
      const keys = SAY[cur].toLowerCase().match(/[\p{L}]{3,}/gu).filter(w => !stop.has(w)), hit = keys.filter(k => a.toLowerCase().includes(k));
      const basic = `<ul class="rub"><li><b>${q >= 2 ? 'Yes' : 'Missing'}</b><span>Two questions, with question marks</span></li><li><b>${hit.length ? 'Yes' : 'Look again'}</b><span>${hit.length ? `Uses their words: ${esc(hit.slice(0, 4).join(', '))}` : 'None of their words came back. This question could be for anyone.'}</span></li></ul>`;
      out.innerHTML = basic;
      if (live.status.ai !== 'on') return;
      out.insertAdjacentHTML('beforeend', `<p class="wait">${esc(prof.name)} is listening back</p>`);
      try {
        const g = await live.grade(prof, { subject: 'social', title: 'Catch the thread', idea: ['A follow-up question that builds on what someone just said makes them feel heard.'] }, { q: `They just said: "${SAY[cur]}". Come up with two follow-up questions.`, model: '(none)', rubric: [{ c: 'Builds on a detail specific to them', pts: 4 }, { c: 'Opens the conversation up, not an interrogation or a yes/no question', pts: 3 }, { c: 'Sounds like something a real person would say', pts: 3 }] }, a);
        if (out.isConnected) out.innerHTML = `<p class="big">${g.score} points</p><ul class="rub">${g.items.map(r => `<li><b>${r.got}/${r.max}</b><span>${esc(r.c)}<small>${esc(r.note)}</small></span></li>`).join('')}</ul>${g.rewrite ? `<p><b>Try:</b> ${esc(g.rewrite)}</p>` : ''}`;
      } catch (e) { $('.wait', out)?.replaceWith(Object.assign(document.createElement('p'), { textContent: live.explain(e) })); }
    };
    reset();
  },
};
