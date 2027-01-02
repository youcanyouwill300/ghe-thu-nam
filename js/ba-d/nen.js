// Sân khấu 3D dùng chung: trời theo giờ, bóng đổ, che khuất, loé sáng, xoá phông, camera bay, bấm chọn, nhãn, tự hạ chất lượng khi máy yếu.
import * as T from '../../vendor/three-day-du-0.188.0.min.js';
export { T };
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tron = (a, b, t) => a + (b - a) * t, muot = t => t * t * (3 - 2 * t);
export const R = n => { let s = (n >>> 0) || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296); };
export const bam = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const itChuyenDong = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Uniform dùng chung cho mọi vật liệu: giờ chạy và độ tối
export const U = { t: { value: 0 }, dem: { value: 0 }, uot: { value: 0 }, cau: { value: 0 }, sun: { value: new T.Vector3(0, 1, 0) } };

/* ---------- trời ---------- */
// mốc theo độ cao mặt trời: đỉnh trời, chân trời, màu nắng, cường độ nắng, cường độ trời
const MOC = [
  [-.30, '#0a1330', '#26365f', '#9db4f0', 1.15, 1.5], [-.10, '#152a5e', '#5b6a92', '#9fb0ea', 1.0, 1.5], [.0, '#33559a', '#f09a68', '#ff9552', 2.6, 1.25],
  [.12, '#4a82c4', '#fbc79a', '#ffb878', 5.2, 1.15], [.35, '#3e86d6', '#d3e5f2', '#ffe2b8', 5, 1.05], [1, '#2f78cf', '#c4def2', '#fff4e0', 5, 1.05],
];
const VTX = 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }';
const TROI = `varying vec3 vD; uniform vec3 uDinh,uChan,uNang,uHuong; uniform float uDem,uT,uMay;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(uChan,uDinh,pow(y,.45)); float s=max(dot(d,uHuong),0.);
 c+=uNang*(pow(s,8.)*.16+pow(s,64.)*.35)*(1.-uDem); c+=uNang*smoothstep(.9993,.9997,s)*(18.-uDem*14.);
 if(d.y>.02){ vec2 q=d.xz/(d.y+.12)*1.5+uT*.004; float f=smoothstep(.5,.85,fbm(q)*uMay); float l=fbm(q+uHuong.xz*.25); vec3 m=mix(uChan*.75+uNang*.04,vec3(1.)*(.35+.75*(1.-uDem))+uNang*.10,smoothstep(.35,.75,1.-l)); c=mix(c,m*mix(1.,.16,uDem),f*smoothstep(.02,.2,d.y)*.85);
  vec2 g=d.xz/(d.y+.3)*90.; float st=step(.9965,h(floor(g)))*smoothstep(.45,.1,length(fract(g)-.5)); c+=st*uDem*(1.-f)*1.3; }
 if(d.y<0.) c=mix(uChan,uChan*.55,min(1.,-d.y*3.)); gl_FragColor=vec4(c,1.); }`;

/* ---------- hậu kỳ ---------- */
const FS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const AO = `varying vec2 v; uniform sampler2D tZ; uniform mat4 uPI; uniform vec2 uPx; uniform float uR,uFocal; 
vec3 P(vec2 u){ float z=texture2D(tZ,u).x; vec4 p=uPI*vec4(vec3(u,z)*2.-1.,1.); return p.xyz/p.w; }
void main(){ float z0=texture2D(tZ,v).x; if(z0>.99999){gl_FragColor=vec4(1.);return;} vec3 p=P(v);
 vec3 r=P(v+vec2(uPx.x,0.))-p,l=p-P(v-vec2(uPx.x,0.)),t=P(v+vec2(0.,uPx.y))-p,b=p-P(v-vec2(0.,uPx.y)); vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b; vec3 n=normalize(cross(dx,dy));
 float R=uR*max(1.,-p.z/140.), sr=clamp(uFocal*R/-p.z,.002,.12), a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283, s=0.;
 for(int i=0;i<12;i++){ float k=(float(i)+.5)/12.; a+=2.4; vec3 q=P(v+vec2(cos(a)*uPx.x/uPx.y,sin(a))*k*sr)-p; float d2=dot(q,q); s+=max(0.,dot(q,n)-.02*R-.0015*-p.z)/(d2+.01*R*R)*smoothstep(R*R*4.,0.,d2); }
 gl_FragColor=vec4(clamp(1.-s*R*.17,0.,1.),0.,0.,1.); }`;
const XUONG = `varying vec2 v; uniform sampler2D t; uniform vec2 uPx; uniform float uNg; void main(){ vec3 c=texture2D(t,v).rgb*.25; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.); c+=texture2D(t,v+o*uPx).rgb*.125; c+=texture2D(t,v+(i<2?vec2(o.y,0.):vec2(0.,o.y))*uPx*2.).rgb*.0625; } if(uNg>0.){ float l=max(c.r,max(c.g,c.b)); c=min(c*max(0.,l-uNg)/max(l,.001),vec3(12.)); } gl_FragColor=vec4(c,1.); }`;
const LEN = `varying vec2 v; uniform sampler2D t,t2; uniform vec2 uPx; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) c+=texture2D(t,v+vec2(x,y)*uPx).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.; gl_FragColor=vec4(texture2D(t2,v).rgb+c*.85,1.); }`;
const CUOI = `varying vec2 v; uniform sampler2D t,tA,tB,tN,tN2,tZ; uniform vec2 uPx,uPa; uniform float uAo,uLoe,uPhoi,uNet,uDof,uSat,uVi,uT,uAm; uniform mat4 uPI;
float Z(vec2 u){ vec4 p=uPI*vec4(vec3(u,texture2D(tZ,u).x)*2.-1.,1.); return -p.z/p.w; }
vec3 aces(vec3 x){ mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=a*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(b*x,0.,1.); }
void main(){ vec3 c=texture2D(t,v).rgb; float z=Z(v);
 if(uAo>0.){ float s=0.,w=0.; for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++){ vec2 u=v+(vec2(x,y)-.5)*uPa; float k=1./(.02+abs(Z(u)-z)/z*40.); s+=texture2D(tA,u).x*k; w+=k; } float ao=mix(1.,s/w,uAo*(1.-smoothstep(500.,1400.,z))); c*=mix(vec3(ao),vec3(1.),ao*ao*.25)*vec3(1.,mix(.98,1.,ao),mix(.96,1.,ao)); }
 if(uDof>0.){ float k=clamp((abs(z-uNet)/uNet-.10)*uDof,0.,1.); vec3 a=texture2D(tN,v).rgb,b=texture2D(tN2,v).rgb; c=k<.5?mix(c,a,k*2.):mix(a,b,k*2.-1.); }
 c+=texture2D(tB,v).rgb*uLoe; c=aces(c*uPhoi); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); c*=mix(vec3(1.),vec3(1.04,1.,.94),uAm);
 vec2 q=v-.5; c*=1.-dot(q,q)*uVi; c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5)-.5)*.014; gl_FragColor=vec4(c,1.); }`;

export class San {
  constructor(el, o = {}) {
    U.uot.value = o.uot || 0; U.cau.value = o.cau || 0; U.t.value = 20;
    this.el = el; this.o = o = { gio: 16.5, may: 1.15, suong: .0011, phoi: 1.18, loe: .55, dof: 0, ao: 1, aoR: 1.6, sat: 1.12, vi: .5, bong: 130, gan: .5, xa: 4000, fov: 38, ...o };
    this.cs = document.createElement('canvas'); this.cs.tabIndex = 0; this.cs.setAttribute('role', 'img'); this.cs.setAttribute('aria-label', o.ten || 'Thành phố 3D'); el.append(this.cs);
    const r = this.r = new T.WebGLRenderer({ canvas: this.cs, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.info.autoReset = false;
    this.s = new T.Scene(); this.c = new T.PerspectiveCamera(o.fov, 1, o.gan, o.xa); this.c.position.set(120, 90, 150);
    this.nang = new T.DirectionalLight('#fff', 4); this.nang.castShadow = true; this.nang.shadow.mapSize.set(2048, 2048); this.nang.shadow.bias = -.0004; this.nang.shadow.normalBias = .06; this.s.add(this.nang, this.nang.target);
    this.hemi = new T.HemisphereLight('#fff', '#777', .2); this.s.add(this.hemi); if (!o.toi) this.s.fog = new T.FogExp2('#fff', o.suong);
    const u = this.ut = { uDinh: { value: new T.Color() }, uChan: { value: new T.Color() }, uNang: { value: new T.Color() }, uHuong: { value: new T.Vector3(0, 1, 0) }, uDem: U.dem, uT: U.t, uMay: { value: o.may } };
    const mt = new T.ShaderMaterial({ uniforms: u, vertexShader: VTX, fragmentShader: TROI, side: T.BackSide, depthWrite: false, depthTest: true, fog: false }), g = new T.SphereGeometry(10, 32, 24);
    this.vom = new T.Mesh(g, mt); this.vom.frustumCulled = false; this.vom.renderOrder = -10; if (!o.khongTroi) this.s.add(this.vom);
    this.sm = new T.Scene(); const v2 = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: TROI.replace('*(18.-uDem*14.)', '*2.'), side: T.BackSide })); this.sm.add(v2); this.pm = new T.PMREMGenerator(r);
    this.k = o.camera || new T.OrbitControls(this.c, this.cs); Object.assign(this.k, { enableDamping: true, dampingFactor: .07, zoomToCursor: true, maxPolarAngle: 1.45, minDistance: 12, maxDistance: 520, rotateSpeed: .55, screenSpacePanning: false, ...o.dk });
    // Lăn chuột chỉ phóng to khi người dùng đã chạm vào cảnh, để trang vẫn cuộn được
    this.dangChoi = !!o.toanTrang; this.cs.addEventListener('wheel', e => { if (!this.dangChoi) e.stopImmediatePropagation(); }, { capture: true, passive: true }); this.cs.addEventListener('pointerdown', () => { this.dangChoi = true; this.bay = null; this.theo = null; o.cham?.(); }); el.addEventListener('pointerleave', () => { this.dangChoi = !!o.toanTrang; });
    this.moi = []; this.nhan = []; this.chon = []; this.muc = o.muc ?? (matchMedia('(max-width: 700px)').matches ? 1 : 2);
    this.ong(); this.gio(o.gio); this.ro = new ResizeObserver(() => this.co()); this.ro.observe(el); this.co();
    this.thay = true; this.io = new IntersectionObserver(e => { this.thay = e.at(-1).isIntersecting; if (this.thay) this.chay(); }); this.io.observe(el); this.bat();
    this.tg = performance.now(); this.lap = this.lap.bind(this);
  }
  ong() {
    const q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(q); this.q = q; this.qc = new T.Camera();
    const M = (f, u) => new T.ShaderMaterial({ vertexShader: FS, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false });
    this.mA = M(AO, { tZ: null, uPI: new T.Matrix4(), uPx: new T.Vector2(), uR: 1, uFocal: 1 }); this.mX = M(XUONG, { t: null, uPx: new T.Vector2(), uNg: 0 }); this.mL = M(LEN, { t: null, t2: null, uPx: new T.Vector2() });
    this.mC = M(CUOI, { t: null, tA: null, tB: null, tN: null, tN2: null, tZ: null, uPx: new T.Vector2(), uPa: new T.Vector2(), uAo: 1, uLoe: 1, uPhoi: 1, uNet: 100, uDof: 0, uSat: 1, uVi: .5, uT: 0, uAm: .5, uPI: new T.Matrix4() });
  }
  co() {
    const w = this.el.clientWidth || 640, h = this.el.clientHeight || 400, d = Math.min(devicePixelRatio || 1, [.8, 1, 1.5][this.muc]) * (this.muc === 2 && w * h > 1.6e6 ? .8 : 1); this.w = w; this.h = h;
    this.r.setPixelRatio(1); const W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); if (W === this.W && H === this.H) return; this.W = W; this.H = H; this.r.setSize(W, H, false); this.c.aspect = w / h; this.ongkinh();
    this.rt?.forEach(x => { x.depthTexture?.dispose(); x.dispose(); }); const O = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, X = (k, q = {}) => new T.WebGLRenderTarget(Math.max(1, W >> k), Math.max(1, H >> k), { ...O, ...q });
    const z = new T.DepthTexture(W, H, T.UnsignedIntType); this.a = X(0, { samples: this.muc ? 4 : 0, depthBuffer: true, depthTexture: z }); this.ra = X(1, { type: T.UnsignedByteType }); this.xs = [1, 2, 3, 4, 5].map(k => X(k)); this.ls = [1, 2, 3, 4].map(k => X(k)); this.nh = [X(1), X(2), X(2)]; this.rt = [this.a, this.ra, ...this.xs, ...this.ls, ...this.nh]; this.ban = true;
  }
  // góc nhìn theo khung; le: phần khung bị bảng che hai bên, dời tâm cảnh vào giữa vùng trống
  ongkinh() { const { w, h, c, o } = this; c.fov = w / h < .8 ? o.fov * 1.35 : o.fov; const l = o.le?.(w, h); l && (l[0] || l[1] || l[2]) ? c.setViewOffset(w, h, (l[1] - l[0]) / 2, (l[2] || 0) / 2, w, h) : c.view && c.clearViewOffset(); c.updateProjectionMatrix(); }
  ve(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.qs, this.qc); }
  gio(g) { // 0..24
    this.g = g; const a = (g - 6) / 12 * Math.PI, cao = Math.sin(a), h = this.ut; let i = MOC.findLastIndex(m => cao >= m[0]); i = kep(i, 0, MOC.length - 2); const A = MOC[i], B = MOC[i + 1], t = kep((cao - A[0]) / (B[0] - A[0])), C = k => new T.Color(A[k]).lerp(new T.Color(B[k]), t);
    const dem = U.dem.value = muot(kep((.10 - cao) / .22)); h.uDinh.value.copy(C(1)); h.uChan.value.copy(C(2)); h.uNang.value.copy(C(3));
    const trang = cao < -.04, cc = trang ? .75 : Math.max(cao, .06), v = trang ? new T.Vector3(-.5, .8, .45) : new T.Vector3(Math.cos(a) * .95, cc, .42 + .2 * Math.sin(a)); this.huong = v.normalize(); h.uHuong.value.copy(this.huong); U.sun.value.copy(this.huong);
    this.nang.color.copy(h.uNang.value); this.nang.intensity = tron(A[4], B[4], t) * (trang ? 1 : muot(kep((cao + .04) / .1)) || .02); this.s.environmentIntensity = tron(A[5], B[5], t) * (this.o.env ?? .8); this.hemi.color.copy(h.uChan.value); this.hemi.groundColor.set('#6d6456'); this.hemi.intensity = .3 + .25 * dem;
    if (this.s.fog) { this.s.fog.color.copy(h.uChan.value).lerp(h.uDinh.value, .25); } this.phoi = tron(this.o.phoi, this.o.phoiDem ?? this.o.phoi * 1.25, dem);
    if (this.gx === undefined || Math.abs(this.gx - g) > .12) { this.gx = g; const e = this.pm.fromScene(this.sm, 0, .1, 100); this.env?.dispose(); this.env = e; this.s.environment = e.texture; } this.ban = true;
  }
  // Bấm chọn: vật có hộp chạm riêng, hoặc điểm động (người, xe) gần con trỏ
  bat() {
    let x0, y0, t0; const ray = new T.Raycaster(), p = new T.Vector2(), tai = e => { const b = this.cs.getBoundingClientRect(); p.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); this.px = [e.clientX - b.left, e.clientY - b.top]; ray.setFromCamera(p, this.c); };
    this.tim = (e, cham) => { tai(e); let g = null, gd = cham ? 30 : 18; const v = new T.Vector3(); this.dong?.((i, x, y, z, d) => { v.set(x, y, z).project(this.c); if (v.z > 1) return; const q = Math.hypot((v.x + 1) / 2 * this.w - this.px[0], (1 - v.y) / 2 * this.h - this.px[1]); if (q < gd && this.c.position.distanceTo(new T.Vector3(x, y, z)) < (this.o.tamNguoi || 170)) { gd = q; g = { dong: d, i, x, y, z }; } }); const h = ray.intersectObjects(this.chon.filter(c => c.visible !== false), false)[0]; if (g) { const xa = this.c.position.distanceTo(new T.Vector3(g.x, g.y, g.z)); if (!h || h.distance > xa - 3) return g; } return h ? { vat: h.object.userData.vat, diem: h.point } : null; };
    this.dat = e => { tai(e); const v = new T.Vector3(); return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -(this.o.matDat || 0)), v) ? v : null; }; this.tia = ray;
    this.cs.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); }); this.cs.addEventListener('pointerup', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 7 && performance.now() - t0 < 600) this.o.bam?.(this.tim(e, e.pointerType === 'touch'), e); });
    let cho; this.cs.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || e.buttons || cho) return; cho = 1; setTimeout(() => { cho = 0; const k = this.tim(e); this.cs.style.cursor = k ? 'pointer' : 'grab'; this.o.lia?.(k); }, 60); });
  }
  bayToi(tam, xa, goc, cao, lau = 1.4) { const d = this.c.position.clone().sub(this.k.target), s = new T.Spherical().setFromVector3(d); let g = goc ?? s.theta; while (g - s.theta > Math.PI) g -= 6.2832; while (g - s.theta < -Math.PI) g += 6.2832; const w = this.w / this.h < .8 ? 1.35 : 1; this.bay = { t: 0, lau: itChuyenDong() ? .01 : lau, a: this.k.target.clone(), b: tam.clone(), r: [s.radius, xa * w], g: [s.theta, g], c: [s.phi, cao ?? s.phi] }; this.theo = null; }
  nhanDan(html, vt, lop = '') { const e = document.createElement('div'); e.className = 'nh ' + lop; e.innerHTML = html; this.el.append(e); const n = { e, v: vt }; this.nhan.push(n); return { e, bo: () => { e.remove(); this.nhan = this.nhan.filter(x => x !== n); }, v: vt }; }
  chay() { if (!this.dc && !this.het) { this.dc = true; this.tg = performance.now(); requestAnimationFrame(this.lap); } }
  lap(now) {
    this.dc = false; if (this.het || !this.thay) return; if (!this.el.isConnected) return this.dong2(); this.dc = true; requestAnimationFrame(this.lap); if (this.o.nhip && now - this.tg < this.o.nhip) return; let dt = Math.min(.05, Math.max(.001, (now - this.tg) / 1000)); const tho = now - this.tg; this.tg = now; U.t.value += dt;
    // đo tốc độ thật, máy không theo kịp thì hạ một nấc
    if (tho < 400) { this.kt = (this.kt || 0) + tho; this.kn = (this.kn || 0) + 1; if (this.kn >= 50) { const tb = this.kt / this.kn; this.tb = tb; this.kt = this.kn = 0; if (tb > (this.o.nhip ? 52 : 27) && this.muc > 0 && !this.o.khoaMuc && document.hasFocus()) { this.muc--; this.W = 0; if (!this.muc) this.nang.shadow.mapSize.set(1024, 1024), this.nang.shadow.map?.dispose(), this.nang.shadow.map = null; this.co(); } } }
    const b = this.bay; if (b) { b.t = Math.min(1, b.t + dt / b.lau); const k = muot(b.t); this.k.target.lerpVectors(b.a, b.b, k); this.c.position.setFromSphericalCoords(tron(b.r[0], b.r[1], k) * (1 + Math.sin(k * Math.PI) * .06), tron(b.c[0], b.c[1], k), tron(b.g[0], b.g[1], k)).add(this.k.target); if (b.t >= 1) this.bay = null; }
    for (const f of this.moi) f(dt, U.t.value); if (this.theo) { const v = this.theo(); if (v) { const d = v.clone().sub(this.k.target).multiplyScalar(Math.min(1, dt * 4)); this.k.target.add(d); this.c.position.add(d); } } if (this.k.enabled !== false) this.k.update();
    this.velai(now);
  }
  velai() {
    const r = this.r, c = this.c, o = this.o, B = o.bong; const tam = o.tamBong ? o.tamBong() : this.k.target, xa = Math.min(B * 2.2, Math.max(o.bongMin || 40, c.position.distanceTo(tam) * 1.05)), q = xa / 1024, sx = Math.round(tam.x / q / 8) * q * 8, sz = Math.round(tam.z / q / 8) * q * 8;
    const L = this.nang, S = L.shadow.camera; if (Math.abs((this.bx || 0) - xa) > xa * .08) { this.bx = xa; S.left = S.bottom = -xa; S.right = S.top = xa; S.near = 1; S.far = xa * 4 + 400; S.updateProjectionMatrix(); L.shadow.normalBias = xa / 1024 * 1.1; } if (o.tuBong) o.tuBong(L); else { L.target.position.set(sx, tam.y, sz); L.position.copy(this.huong).multiplyScalar(xa * 2 + 150).add(L.target.position); }
    c.updateMatrixWorld(); r.info.reset(); r.setRenderTarget(this.a); r.setClearColor(o.nen || '#000', 1); r.clear(); r.render(this.s, c); this.tamgiac = r.info.render.triangles; this.goi = r.info.render.calls;
    const m = this.mC.uniforms, Z = this.a.depthTexture; m.uAo.value = this.muc ? (this.trongNha ? .45 : o.ao) : 0; if (this.muc && o.ao) { const u = this.mA.uniforms; u.tZ.value = Z; u.uPI.value.copy(c.projectionMatrixInverse); u.uPx.value.set(1 / this.W, 1 / this.H); u.uR.value = this.trongNha ? .45 : o.aoR; u.uFocal.value = c.projectionMatrix.elements[5] / 2; this.ve(this.mA, this.ra); }
    let t = this.a; this.xs.forEach((x, i) => { const u = this.mX.uniforms; u.t.value = t.texture; u.uPx.value.set(1 / t.width, 1 / t.height); u.uNg.value = i ? 0 : 1.15; this.ve(this.mX, x); t = x; });
    for (let i = 3; i >= 0; i--) { const u = this.mL.uniforms; u.t.value = t.texture; u.t2.value = this.xs[i].texture; u.uPx.value.set(1 / t.width, 1 / t.height); this.ve(this.mL, this.ls[i]); t = this.ls[i]; }
    if (o.dof && this.muc) { let a = this.a; this.nh.forEach((x, i) => { const u = this.mX.uniforms; u.t.value = a.texture; u.uNg.value = 0; u.uPx.value.set(1.4 / a.width, 1.4 / a.height); this.ve(this.mX, x); a = x; }); }
    Object.entries({ t: this.a.texture, tA: this.ra.texture, tB: this.ls[0].texture, tN: this.nh[0].texture, tN2: this.nh[2].texture, tZ: Z, uLoe: o.loe * .18, uPhoi: this.phoi, uNet: c.position.distanceTo(this.k.target), uDof: this.muc ? o.dof : 0, uSat: o.sat, uVi: o.vi, uT: U.t.value % 10, uAm: o.am ?? .6 }).forEach(([k, v]) => { m[k].value = v; }); m.uPa.value.set(1 / this.ra.width, 1 / this.ra.height); m.uPI.value.copy(c.projectionMatrixInverse); this.ve(this.mC, null);
    const v = new T.Vector3(); for (const n of this.nhan) { const p = typeof n.v === 'function' ? n.v() : n.v; if (!p) { n.e.style.visibility = 'hidden'; continue; } v.copy(p).project(c); const an = v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1; n.e.style.visibility = an ? 'hidden' : 'visible'; if (!an) n.e.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) / 2 * this.w).toFixed(1)}px,${((1 - v.y) / 2 * this.h).toFixed(1)}px)`; }
  }
  dong2() { this.het = true; this.ro.disconnect(); this.io.disconnect(); this.k.dispose?.(); this.s.traverse(o => { o.geometry?.dispose(); }); this.rt.forEach(x => x.dispose()); this.env?.dispose(); this.pm.dispose(); this.r.dispose(); this.r.forceContextLoss?.(); this.o.giu ? (this.cs.remove(), this.nhan.forEach(n => n.e.remove())) : this.el.replaceChildren(); }
}
