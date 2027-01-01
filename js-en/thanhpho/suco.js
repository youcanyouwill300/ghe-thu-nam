// Tám chuyện xảy ra khi người học vắng lâu, vẽ ngay trên khu phố của họ. Luật và lời kể nằm ở kingdom.js.
import { T, U, R } from '../ba-d/nen.js';
import { Khoi, trongCay, vlNuoc } from '../ba-d/do.js';
import { P, MAU } from './pho.js';

// Khói, lửa, sương, mưa: các hạt trôi trong shader, gần như không tốn máy
function hat({ n, rong = 4, cao = 20, co = 6, mau = '#888', mo = .5, toc = .2, tan = .5, sang = 0, lo = 0, ngang = 0 }) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), r = R(n * 7 + cao | 0); for (let i = 0; i < n * 3; i++) p[i] = r(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: sang ? T.AdditiveBlending : T.NormalBlending, uniforms: { uT: U.t, uDem: U.dem, c: { value: new T.Color(mau) } }, vertexShader: `uniform float uT; varying float a; varying float s; void main(){ float k=fract(position.y+uT*${toc.toFixed(3)}); float g=position.x*6.283,d=sqrt(position.z)*${rong.toFixed(2)}*(1.+k*${tan.toFixed(2)}); vec3 q=vec3(cos(g)*d+${ngang.toFixed(1)}*k+sin(uT*.6+position.z*9.)*.6,${lo.toFixed(1)}+k*${cao.toFixed(1)},sin(g)*d); a=smoothstep(0.,.15,k)*(1.-k); s=position.z; vec4 v=modelViewMatrix*vec4(q,1.); gl_PointSize=min(420.,${co.toFixed(1)}*(.6+k)*projectionMatrix[1][1]*420./-v.z); gl_Position=projectionMatrix*v; }`, fragmentShader: `uniform vec3 c; uniform float uDem; varying float a,s; void main(){ float d=length(gl_PointCoord-.5)*2.; float q=smoothstep(1.,.0,d); gl_FragColor=vec4(c*${sang ? sang.toFixed(1) : '(.75+.35*s)*mix(1.,.28,uDem)'},q*a*${mo.toFixed(2)}); }` });
  const x = new T.Points(g, m); x.frustumCulled = false; x.renderOrder = 5; return x;
}
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

export function dungSuCo(pho, san, ds, tinh) {
  const moi = f => san.moi.push((dt, t) => f(tinh ? 20 : t, tinh ? 0 : dt)), G = pho.g;
  const cua = e => pho.ds.filter(b => b.s === e.khu), tam = e => { const l = cua(e).slice(0, 4); return l.length ? [l.reduce((a, b) => a + b.x, 0) / l.length, l.reduce((a, b) => a + b.z, 0) / l.length] : [0, 0]; }, khoi = e => new Set(cua(e).map(b => b.o[0] + ',' + b.o[1]));
  const VE = {
    bao(e, x, z) {
      G.add(at(hat({ n: 46, rong: 46, cao: 9, co: 46, mau: '#39424d', mo: .55, toc: .03, tan: .1 }), x, 58, z));
      const n = 1400, p = new Float32Array(n * 6), r = R(5); for (let i = 0; i < n; i++) { const a = (r() - .5) * 110, b = (r() - .5) * 110, y = r() * 60; p.set([a, y, b, a + .5, y - 2.4, b], i * 6); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
      const mua = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#b9cfe0', transparent: true, opacity: .42, depthWrite: false })); mua.frustumCulled = false; G.add(mua);
      const K = new Khoi(); let q = [x + 6, 56, z - 4]; for (let i = 0; i < 9; i++) { const w = [q[0] + (r() - .5) * 9, q[1] - 5.4, q[2] + (r() - .5) * 7]; K.thanh(q, w, .22, '#eaf4ff', 'sang'); q = w; } const set = K.xong(); G.add(set);
      moi(t => { mua.position.set(x, -((t * 46) % 30) + 10, z); const k = t % 5.3; set.visible = !tinh && (k < .09 || (k > .18 && k < .26)); });
    },
    chay(e, x, z) {
      cua(e).slice(0, 3).forEach((b, i) => { const c = Math.min(pho.nha.get(b.id).cao, 16); G.add(at(hat({ n: 34, rong: 4.4, cao: 9 + c * .5, co: 7, mau: '#ff6a1e', mo: .75, toc: .55, tan: -.5, sang: 2.4 }), b.x, c * .35, b.z), at(hat({ n: 30, rong: 3.4, cao: 46, co: 15, mau: '#3b3835', mo: .62, toc: .1, tan: 2.4, ngang: 14 }), b.x + i, c * .7, b.z)); });
      // xe cứu hoả đứng trước nhà, đèn nháy
      const b = cua(e)[0]; if (!b) return; const s = b.ry ? -1 : 1, K = new Khoi(); K.trong(k => { k.bo(0, .5, -.6, 2.3, 2.2, 5.4, '#c22d22', .14); k.bo(0, .5, 3.1, 2.3, 2, 1.9, '#c22d22', .2); k.hop(0, 1.4, 3.4, 2.34, .8, 1.34, '#1b232b', { vl: 'toi' }); for (const a of [-1.1, 1.1]) for (const c of [-2.1, 2.9]) k.gan(new T.CylinderGeometry(.5, .5, .36, 14), '#1a1c1f', 'dac', a, .5, c, 0, 0, Math.PI / 2); for (const a of [-.5, .5]) k.thanh([a, 2.9, -3], [a, 5.4, 2.6], .07, '#d9dcdb'); for (let i = 0; i < 7; i++) k.thanh([-.5, 3.1 + i * .36, -2.6 + i * .8], [.5, 3.1 + i * .36, -2.6 + i * .8], .045, '#d9dcdb'); }, b.x, .06, b.z + 17 * s, Math.PI / 2); G.add(K.xong());
      const d = new T.Mesh(new T.SphereGeometry(.3, 10, 8), new T.MeshBasicMaterial({ color: new T.Color('#4aa0ff').multiplyScalar(4) })); G.add(at(d, b.x + 2.6, 2.9, b.z + 17 * s)); moi(t => { d.visible = tinh || t % .7 < .35; });
    },
    lu(e) {
      const m = vlNuoc('#2c6f7d', '#6fb4b4'); Object.assign(m, { transparent: true, opacity: .84 }); const ms = [...khoi(e)].map(k => { const [i, j] = k.split(',').map(Number), q = new T.Mesh(new T.PlaneGeometry(P + 2, P + 2).rotateX(-Math.PI / 2), m); q.receiveShadow = true; G.add(at(q, i * P, 1, j * P)); return q; });
      const K = new Khoi(); [...khoi(e)].slice(0, 5).forEach((k, n) => { const [i, j] = k.split(',').map(Number); K.trong(q => { q.bo(0, 0, 0, 1.3, .5, 3.4, '#9a6a3e', .2); q.hop(0, .46, 0, 1, .06, 2.9, '#5a3f2a'); q.tru(0, .5, -.7, .2, .16, .8, MAU[e.khu], 'dac', 8); q.cau(0, 1.5, -.7, .16, '#c98f62'); q.thanh([-1.2, .4, -.3], [.5, 1, -.6], .03, '#6a4c32', 'dac'); }, i * P + 29, 1.02, j * P + n * 5 - 8, n); }); const th = K.xong(); G.add(th);
      moi(t => { const y = 1.05 + Math.sin(t * .8) * .12; ms.forEach(q => (q.position.y = y)); th.position.y = y - 1.05; });
    },
    suong(e, x, z) { G.add(at(hat({ n: 120, rong: 58, cao: 13, co: 42, mau: '#dfe5ea', mo: .34, toc: .022, tan: .2 }), x, -1, z)); },
    rong(e, x, z) {
      const c1 = '#2f7d54', c2 = '#e0b04a', seg = [], m = c => new T.MeshStandardMaterial({ color: c, roughness: .5, flatShading: true }); for (let i = 0; i < 26; i++) { const s = new T.Mesh(new T.IcosahedronGeometry(i < 5 ? 1.5 + i * .34 : 3.1 * (1 - (i - 5) / 24), 1), m(i % 3 === 1 ? '#3f9a68' : c1)); s.castShadow = true; G.add(s); seg.push(s); }
      const canh = s => { const K = new Khoi(); K.tamGiac([[0, 0, 0], [2, .2, s * 12], [-6, 0, s * 9], [0, 0, 0], [-6, 0, s * 9], [-7, 0, 0]], c2).tamGiac([[0, 0, 0], [-6, 0, s * 9], [2, .2, s * 12], [0, 0, 0], [-7, 0, 0], [-6, 0, s * 9]], c1); K.thanh([0, .1, 0], [2, .3, s * 12], .24, c1, 'dac'); const g = K.xong(); G.add(g); return g; }, w1 = canh(1), w2 = canh(-1);
      const K = new Khoi(); K.bo(2, -1.2, 0, 4.6, 2.3, 2.6, c1, .6).bo(4.9, -1, 0, 2.6, 1.2, 1.9, '#3f9a68', .4).cau(3, 1, .9, .34, '#ffe9a0', 'sang').cau(3, 1, -.9, .34, '#ffe9a0', 'sang'); for (const s of [-1, 1]) K.thanh([.8, .9, s * .8], [-2.4, 2.9, s * 1.5], .2, c2, 'dac'); const dau = K.xong(); G.add(dau); const lua = at(hat({ n: 40, rong: .6, cao: 15, co: 4.4, mau: '#ff7a24', mo: .8, toc: .9, tan: 5, sang: 2.6 }), 6, 0, 0); lua.rotation.z = -Math.PI / 2; dau.add(lua);
      const vt = t => { const a = t * .34; return [x + Math.cos(a) * 42, 44 + Math.sin(t * .8) * 5, z + Math.sin(a) * 42]; }; moi(t => { seg.forEach((s, i) => s.position.set(...vt(t - i * .19))); const p = vt(t), q = vt(t + .1), h = Math.atan2(-(q[2] - p[2]), q[0] - p[0]), b = vt(t - .9), f = Math.sin(t * 4) * .55; dau.position.set(...p); dau.rotation.y = h; w1.position.set(...b); w2.position.set(...b); w1.rotation.set(-f, h, 0, 'YXZ'); w2.rotation.set(f, h, 0, 'YXZ'); lua.visible = t % 7 < 2.4; });
    },
    cuopbien() {
      for (let i = 0; i < 3; i++) { const K = new Khoi(); K.trong(k => { const s = new T.Shape(); s.moveTo(-2, -6); s.lineTo(2, -6); s.quadraticCurveTo(2.6, 2, 0, 8); s.quadraticCurveTo(-2.6, 2, -2, -6); k.gan(new T.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 1 }).rotateX(Math.PI / 2), '#211d1c', 'dac', 0, 2, 0); k.bo(0, 2.1, -4.6, 3.6, 1.6, 2.6, '#2c2523', .08); for (const [z, h, w] of [[2.6, 12, 6], [-1.6, 14, 7]]) { k.tru(0, 2, z, .18, .1, h, '#4a382a', 'dac', 8); for (const [y, l] of [[h * .3, w], [h * .66, w * .7]]) { k.hop(0, y + 2, z + .3, l, h * .28, .14, '#171416'); k.hop(0, y + 2 + h * .28, z, l + .6, .14, .14, '#4a382a'); } } k.cau(0, 8.6, -1.2, .7, '#e6dccb'); k.thanh([-1.1, 7.2, -1.2], [1.1, 8, -1.2], .13, '#e6dccb', 'dac'); k.thanh([1.1, 7.2, -1.2], [-1.1, 8, -1.2], .13, '#e6dccb', 'dac'); k.hop(.9, 16, -1.6, 1.8, 1, .05, '#b8322a'); }); const g = K.xong(); g.scale.setScalar(1.9); G.add(g); moi(t => { g.position.set(45 + i * 46, -1.4 + Math.sin(t * .9 + i) * .35, 226 + (i % 2) * 16); g.rotation.set(Math.sin(t * .7 + i) * .03, Math.PI + .4 * (i - 1), Math.sin(t * .6 + i) * .05); }); }
      G.add(at(hat({ n: 20, rong: 2, cao: 14, co: 12, mau: '#e9e6e0', mo: .3, toc: .12, tan: 3 }), 91, 1, 208));
    },
    rung(e) { const r = R(e.seed), L = [], ks = [...khoi(e)].map(k => k.split(',').map(Number)); for (let i = 0; i < 110 && ks.length; i++) { const [a, b] = ks[i % ks.length], n = i % 4; const q = (r() - .5) * 62, w = (r() > .5 ? 1 : -1) * (n ? 31 + (r() - .5) * 9 : 23 + r() * 3); L.push([a * P + (i % 2 ? q : w), .05, b * P + (i % 2 ? w : q), .55 + r() * .75, r() > .55 ? 1 : 0]); } if (L.length) G.add(trongCay(L, { mau: ['#4f7a3a', '#3f6a34', '#6a8a3c', '#5b7f45'] })); },
    thienthach(e, x, z) { const b = cua(e)[0], X = b ? b.o[0] * P + P / 2 : x + 20, Z = b ? b.o[1] * P + P / 2 : z + 20, K = new Khoi(); K.gan(new T.TorusGeometry(6.4, 2, 7, 22).rotateX(Math.PI / 2), '#5a4a3e', 'dac', 0, .1, 0, 0, 0, 0, 1, .7, 1).gan(new T.CircleGeometry(6, 24).rotateX(-Math.PI / 2), '#1c1512', 'dac', 0, .16, 0); const r = R(3); for (let i = 0; i < 16; i++) { const a = i * .4, d = 8 + r() * 5; K.gan(new T.DodecahedronGeometry(.3 + r() * .7), '#5d5147', 'dac', Math.cos(a) * d, .2, Math.sin(a) * d, a, a); } G.add(at(K.xong(), X, 0, Z)); const m = new T.MeshStandardMaterial({ color: '#2e2220', emissive: '#ff4f16', emissiveIntensity: 1.4, flatShading: true }), g = new T.Mesh(new T.IcosahedronGeometry(3.5, 1), m); g.castShadow = true; g.rotation.set(.5, .3, .2); G.add(at(g, X, 2.2, Z), at(hat({ n: 26, rong: 3, cao: 34, co: 13, mau: '#4a4442', mo: .6, toc: .09, tan: 2.2, ngang: 9 }), X, 3, Z), at(hat({ n: 18, rong: 4, cao: 5, co: 8, mau: '#ff5a1e', mo: .5, toc: .3, tan: 0, sang: 1.6 }), X, .4, Z)); moi(t => { m.emissiveIntensity = 1.3 + Math.sin(t * 2.4) * .7; }); },
  };
  ds.forEach(e => VE[e.k]?.(e, ...tam(e)));
  // chỗ nên đưa máy quay tới để thấy rõ chuyện
  return e => (e.k === 'cuopbien' ? [91, 196, 120] : [...tam(e), { rong: 170, bao: 170, lu: 130, rung: 130 }[e.k] || 105]);
}
