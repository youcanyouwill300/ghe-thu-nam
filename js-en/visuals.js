// Hình minh hoạ của bài học. Mỗi dạng là HTML/SVG nhỏ, dữ liệu lấy từ JSON bài.
import { esc, md, fmt } from './util.js';

const val = (n, unit) => (unit === '$' ? '$' + fmt(n, 2) : fmt(n, 2) + (unit ? (unit === '%' ? '%' : ' ' + esc(unit)) : ''));
const R = {
  bars(v) {
    const max = Math.max(...v.rows.map(r => Math.abs(r.value))) || 1;
    return `<div class="v-bars">${v.rows.map(r => `<div class="${r.hot ? 'hot' : ''}"><span>${esc(r.label)}</span><i><b style="width:${Math.max(1.5, 100 * Math.abs(r.value) / max)}%"></b></i><em>${val(r.value, v.unit)}</em></div>`).join('')}</div>`;
  },
  funnel(v) {
    const max = v.rows[0].value || 1;
    return `<div class="v-funnel">${v.rows.map((r, i) => {
      const w = Math.max(9, 100 * Math.pow(r.value / max, 0.35)), prev = v.rows[i - 1]?.value;
      return `<div>${i ? `<small>${prev ? fmt(100 * r.value / prev, 2) + '% move on' : ''}</small>` : ''}<p style="width:${w}%"></p><span><b>${fmt(r.value, 2)}</b> ${esc(r.label)}</span></div>`;
    }).join('')}</div>`;
  },
  range(v) {
    const x = n => 100 * (n - v.min) / (v.max - v.min);
    const lo = Math.max(...v.spans.slice(0, 2).map(s => s.from)), hi = Math.min(...v.spans.slice(0, 2).map(s => s.to));
    const both = v.spans.length === 2 && hi > lo;
    return `<div class="v-range">${v.spans.map(s => `<div class="sp ${esc(s.tone || 'a')}"><span>${esc(s.label)}</span><i><b style="left:${x(s.from)}%;width:${x(s.to) - x(s.from)}%"></b></i></div>`).join('')}
      <div class="ax">${both ? `<u style="left:${x(lo)}%;width:${x(hi) - x(lo)}%"></u>` : ''}${(v.marks || []).map(m => `<s style="left:${x(m.at)}%"><b>${val(m.at, v.unit)}</b>${esc(m.label)}</s>`).join('')}</div>
      <div class="ends"><span>${val(v.min, v.unit)}</span><span>${val(v.max, v.unit)}</span></div></div>`;
  },
  flow: v => `<ol class="v-flow">${v.steps.map(s => `<li><b>${esc(s.t)}</b>${s.d ? `<span>${md(s.d)}</span>` : ''}</li>`).join('')}</ol>`,
  compare: v => `<div class="v-cmp">${['left', 'right'].map(k => `<div class="${k}"><h4>${esc(v[k].head)}</h4><ul>${v[k].items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div>`).join('')}</div>`,
  matrix: v => `<div class="v-mx"><p class="y">${esc(v.yLabel || '')}: ${esc(v.y[1])} ↑</p><div>${[1, 0].map(r => [0, 1].map(c => `<span class="${r && c ? 'hot' : ''}">${md(v.cells[r][c])}</span>`).join('')).join('')}</div><p class="x">${esc(v.xLabel || '')}: ${esc(v.x[1])} →</p></div>`,
  stack(v) {
    const t = v.parts.reduce((a, p) => a + p.value, 0) || 1;
    return `<div class="v-stack"><div>${v.parts.map((p, i) => `<i class="${esc(p.tone || 'abcd'[i % 4])}" style="flex:${p.value / t}"></i>`).join('')}</div><ul>${v.parts.map((p, i) => `<li class="${esc(p.tone || 'abcd'[i % 4])}"><span>${esc(p.label)}</span><b>${val(p.value, v.unit)}</b><em>${fmt(100 * p.value / t, 1)}%</em></li>`).join('')}</ul></div>`;
  },
  table: v => `<div class="scroll"><table><thead><tr>${v.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${v.rows.map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
};
export const visual = v => (R[v?.type] ? `<figure class="vis"><figcaption>${esc(v.title)}</figcaption>${R[v.type](v)}${v.note ? `<p class="note">${md(v.note)}</p>` : ''}</figure>` : '');

// Hình của giáo sư và môn học: mỗi giao diện một kiểu, do mô-đun giao diện đưa vào. Chỉ để dễ nhớ môn, không phải người dạy.
let ART = {};
export const setArt = u => { ART = u; };
export const mask = (k, cls = '') => ART.avatar?.(k, cls) || '';
export const fig = k => ART.hero?.(k) || '';

export function edgeChart(pts) {
  if (pts.length < 2) return '';
  const x = i => 20 + i * 560 / (pts.length - 1), y = n => 80 - n * 13;
  return `<figure class="vis"><figcaption>Who had the edge after each of your lines</figcaption><svg class="edge" viewBox="0 0 600 160" role="img" aria-label="Who has the edge: ${pts.join(', ')}"><path d="M20,80H580" class="zero"/><text x="20" y="14">you have the edge</text><text x="20" y="156">they have the edge</text><polyline points="${pts.map((p, i) => x(i) + ',' + y(p)).join(' ')}"/>${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p)}" r="6" class="${p >= 0 ? 'up' : 'dn'}"/>`).join('')}</svg></figure>`;
}
