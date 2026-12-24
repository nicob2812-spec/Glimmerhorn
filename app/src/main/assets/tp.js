'use strict';
// ================= Third Person in echtem 3D (WebGL) =================
// Die Spiellogik bleibt wie sie ist. Die Welt wird in 3D aufgebaut: der Boden als Fläche mit echter Perspektive,
// Mauern als Blöcke, Häuser als Körper, Bäume aus gekreuzten Flächen. Figuren werden mit dem bestehenden
// Zeichen-Code in einen Atlas gemalt und stehen als Tafeln in der Welt. Die Kamera kreist frei um die Figur.
// Effekte, Licht und Schilder liegen als 2D-Ebene darüber und werden über TP.at(y, null, x) platziert.
const TP = (() => {
  let want = true; try { want = localStorage.getItem('glimmer2-view') !== 'top'; } catch (e) {}
  const T = { on: false, gcam: { cx: 0, cy: 0, s: TS, zoom: 1 }, box: [0, 0, 0, 0], k: 1, ox: 0, oy: 0, yaw: 0 };
  try { T.yaw = Number(localStorage.getItem('glimmer2-yaw')) || 0; } catch (e) {}
  const G = document.createElement('canvas'), gx = G.getContext('2d'); T.G = G;
  const AT = document.createElement('canvas'), ax = AT.getContext('2d'); AT.width = 2048; AT.height = 1024;
  const CELL = 128, COLS = 16, ROWS = 8;
  const glc = document.createElement('canvas'); glc.id = 'gl3'; glc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none';
  cv.parentNode.insertBefore(glc, cv);
  let gl = null; try { gl = glc.getContext('webgl', { alpha: false, antialias: false, depth: true, stencil: true, premultipliedAlpha: true }); } catch (e) {}
  let prog, loc = {}, vbuf, vprog, vl = {}, FD = false;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('shader', gl.getShaderInfoLog(o)); return o; };
    const mk = (v, f) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, v)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(pr); return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null; };
    prog = mk('attribute vec3 p;attribute vec2 uv;attribute vec3 a;uniform mat4 m;uniform float t;uniform mediump vec4 gd;varying vec2 vU;varying vec2 vA;varying float vD;varying vec2 vG;void main(){vec3 q=p;q.x+=sin(t*1.3+p.x*.7+p.z*.3)*.05*a.y;gl_Position=m*vec4(q,1.);vU=uv;vA=a.xz;vD=gl_Position.w;vG=p.xz-gd.xy;}',
      'precision mediump float;\n#ifdef GL_FRAGMENT_PRECISION_HIGH\nvarying highp vec2 vG;\n#else\nvarying vec2 vG;\n#endif\nuniform sampler2D tx;uniform sampler2D nz;uniform vec4 gd;uniform vec4 wv;uniform vec3 fog;uniform vec2 fr;uniform vec4 cut;uniform vec2 fl;varying vec2 vU;varying vec2 vA;varying float vD;void main(){vec4 c=texture2D(tx,vU);if(c.a<.3)discard;float ck=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.);if(fl.y>.5){gl_FragColor=vec4(0.,0.,0.,.3);return;}if(vA.y<.99&&ck<1.)discard;if(fl.x>.5&&vD<cut.w&&distance(gl_FragCoord.xy,cut.xy)<cut.z*(ck<1.?1.:.82))discard;float f=clamp((vD-fr.x)/(fr.y-fr.x),0.,1.);vec3 col=c.rgb*vA.x;if(gd.z>.5){float isW=smoothstep(.06,.16,c.b-max(c.r,c.g))*gd.w;if(isW>.5){float r=texture2D(nz,vG*.42+wv.xy).r+texture2D(nz,vG*.6+wv.zw).g;col=col*(.8+.28*r)+vec3(.85,.93,1.)*smoothstep(1.4,1.66,r)*.3;}else{vec4 n=texture2D(nz,vG*.9);col*=.84+.3*n.r+.22*(texture2D(nz,vG*4.3).b-.5)-.12*n.g*n.g;}}gl_FragColor=vec4(mix(col,fog*c.a,f),c.a);}');
    if (!prog) gl = null;
    else {
      for (const n of ['m', 't', 'tx', 'fog', 'fr', 'cut', 'fl', 'gd', 'wv', 'nz']) loc[n] = gl.getUniformLocation(prog, n); for (const n of ['p', 'uv', 'a']) loc[n] = gl.getAttribLocation(prog, n); vbuf = gl.createBuffer();
      // Körper-Programm: jede Figur und jedes Ding ist ein Kasten, in dem der Strahl durch einen aus dem Pixelbild
      // aufgeblasenen (Figuren) oder um die Achse gedrehten (Bäume, Felsen) Körper läuft.
      const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); FD = !!gl.getExtension('EXT_frag_depth');
      if (hp && hp.precision > 0) vprog = mk('attribute vec3 p;attribute vec3 bs;attribute vec2 nr;attribute vec3 an;attribute vec4 bx;attribute vec3 ms;uniform mat4 m;uniform vec3 eye;uniform vec3 sun;varying vec3 vL;varying vec3 vE;varying vec3 vM;varying vec3 vS;varying vec4 vB;varying vec3 vN;varying float vD;void main(){vec3 N=vec3(nr.x,0.,nr.y),Tn=vec3(nr.y,0.,-nr.x);vec3 o=bs;vec3 r=p-o,e=eye-o;vL=vec3(dot(r,Tn),-r.y,dot(r,N))/an.z;vE=vec3(dot(e,Tn),-e.y,dot(e,N))/an.z;vS=vec3(dot(sun,Tn),sun.y,dot(sun,N));vB=bx;vM=ms;vN=vec3(an.xy,bs.x*.7+bs.z*.3);gl_Position=m*vec4(p,1.);vD=gl_Position.w;}',
        (FD ? '#extension GL_EXT_frag_depth : enable\n' : '') + 'precision highp float;uniform sampler2D tx;uniform vec2 ts;uniform vec3 fog;uniform vec2 fr;uniform vec4 cut;uniform float t;uniform vec2 dp;varying vec3 vL;varying vec3 vE;varying vec3 vM;varying vec3 vS;varying vec4 vB;varying vec3 vN;varying float vD;' +
        'vec4 S(vec2 q){if(q.x<vB.x||q.x>vB.z||q.y<vB.y||q.y>vB.w)return vec4(0.);return texture2D(tx,(vN.xy+q)/ts);}' +
        'bool occ(vec3 q,bool rev){if(rev){float r=length(q.xz);return S(vec2(q.x<0.?-r:r,q.y)).a>.3;}if(S(q.xy).a<.3)return false;float e=abs(q.z)*1.1-1.2;if(e<=0.)return true;return S(q.xy+vec2(e,0.)).a>.3&&S(q.xy-vec2(e,0.)).a>.3&&S(q.xy+vec2(0.,e)).a>.3&&S(q.xy-vec2(0.,e)).a>.3;}' +
        'void main(){bool rev=vM.y>.5&&abs(vM.y-2.)>.5;float k=vM.y>2.5?sin(t*1.3+vN.z)*.03:0.;vec3 E=vE;E.x+=k*E.y;vec3 Lp=vL;Lp.x+=k*Lp.y;vec3 d=Lp-E;float sl=length(d);d/=sl;vec3 dd=d;if(abs(dd.x)<1e-4)dd.x=1e-4;if(abs(dd.y)<1e-4)dd.y=1e-4;if(abs(dd.z)<1e-4)dd.z=1e-4;' +
        'vec3 lo=vec3(rev?-vM.x:vB.x,vB.y,-vM.x),hi=vec3(rev?vM.x:vB.z,vB.w,vM.x);vec3 a=(lo-E)/dd,b=(hi-E)/dd;vec3 tn=min(a,b),tf=max(a,b);float t0=max(max(tn.x,tn.y),max(tn.z,0.)),t1=min(min(tf.x,tf.y),tf.z);if(t1<=t0)discard;' +
        'float dt=rev?2.5:2.;float tt=t0+.05;bool hit=false;for(int i=0;i<56;i++){if(tt>t1)break;if(occ(E+d*tt,rev)){hit=true;break;}tt+=dt;}if(!hit)discard;' +
        'float ta=max(t0,tt-dt),tb=tt;for(int i=0;i<3;i++){float tm=(ta+tb)*.5;if(occ(E+d*tm,rev))tb=tm;else ta=tm;}vec3 q=E+d*tb;vec4 c=S(q.xy);if(rev){vec4 c1=S(vec2(q.x*.9,q.y+3.));if(c1.a>.3)c=c1;}if(rev&&c.a<.3){float r=length(q.xz)*.8;c=S(vec2(q.x<0.?-r:r,q.y+2.));if(c.a<.3)c=S(vec2(q.x<0.?-r*.6:r*.6,q.y+4.));}if(c.a<.05)discard;c.rgb/=c.a;' +
        'vec3 n;if(rev)n=normalize(vec3(q.x,length(q.xz)*.5+.01,q.z));else{float gx=step(.3,S(q.xy-vec2(3.,0.)).a)-step(.3,S(q.xy+vec2(3.,0.)).a);float gy=step(.3,S(q.xy-vec2(0.,3.)).a)-step(.3,S(q.xy+vec2(0.,3.)).a);n=normalize(vec3(gx*.75,-gy*.75,q.z>=0.?.7:-.7));}' +
        'float li=.72+.5*max(dot(n,vS),0.);float ck=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.);if(vM.y<.5&&(c.a<.9||vM.z<.99)&&ck<1.)discard;float wh=vD*tb/sl;if(vM.y>.5&&wh<cut.w&&distance(gl_FragCoord.xy,cut.xy)<cut.z*(ck<1.?1.:.82))discard;' +
        'float f=clamp((wh-fr.x)/(fr.y-fr.x),0.,1.);gl_FragColor=vec4(mix(c.rgb*li,fog,f),1.);' + (FD ? 'gl_FragDepthEXT=clamp((dp.x+dp.y/wh)*.5+.5,0.,1.);' : '') + '}');
      if (vprog) { for (const n of ['m', 't', 'tx', 'ts', 'fog', 'fr', 'cut', 'dp', 'eye', 'sun']) vl[n] = gl.getUniformLocation(vprog, n); for (const n of ['p', 'bs', 'nr', 'an', 'bx', 'ms']) vl[n] = gl.getAttribLocation(vprog, n); }
    }
  }
  T.ok = !!gl; T.on = want && T.ok;
  // ---------- Kamera ----------
  let rctx = null, rw = 0, rh = 0, inG = false, hn = 0, pend = false, last = null, inCell = false;
  let M = new Float32Array(16), eye = [0, 0, 0], F = [0, 0, -1], R = [1, 0, 0], U = [0, 1, 0], tanF = .4, P5 = 2.4, tgt = [0, 0, 0];
  const RAD = 22, FOV = .86;
  T.pitch = .46; try { const v = Number(localStorage.getItem('glimmer2-pitch')); if (v > .2 && v < 1.2) T.pitch = v; } catch (e) {}
  let bx0 = 0, by0 = 0, NT = RAD * 2 + 1, dist = 9, sx = -99, sz = -99, sscene = '', lastT = 0, nyaw = T.yaw, NX = 0, NZ = 1, SUN = [.3, .8, .5], SH = [0, 0];
  function camSetup(now) {
    const zm = clamp(window.__zoom || 1, .6, 1.8); dist = 8.2 / zm;
    const dtf = Math.min(.1, Math.max(0, (now - lastT) / 1000)); lastT = now;
    // Kamera zieht weich nach, Figuren drehen sich in Viertelschritten zur Kamera
    const key = scene + (dungeon ? dungeon.def.id : '');
    if (key !== sscene || Math.hypot(me.x - sx, me.y - sz) > 3) { sx = me.x; sz = me.y; sscene = key; } else { const k = 1 - Math.exp(-dtf * 14); sx += (me.x - sx) * k; sz += (me.y - sz) * k; }
    { const tq = Math.round(T.yaw / (Math.PI / 2)) * Math.PI / 2; let df = tq - nyaw; df = Math.atan2(Math.sin(df), Math.cos(df)); nyaw += df * (1 - Math.exp(-dtf * 16)); NX = Math.sin(nyaw); NZ = Math.cos(nyaw); }
    { // Sonnenstand
      let a = Math.PI / 2, moon = false; const p = DI.p || 0;
      if (scene === 'world') { if (p < .5) a = Math.PI * (.08 + .84 * p / .5); else if (p < .6) a = Math.PI * .92; else if (p < .9) moon = true; else a = Math.PI * .08; }
      let L = moon ? [-.45, .72, .5] : [Math.cos(a) * .8, .28 + .72 * Math.sin(a), .5]; const l = Math.hypot(L[0], L[1], L[2]); SUN = L.map(v => v / l); SUN.moon = moon;
      const c = Math.min(1.7, Math.hypot(SUN[0], SUN[2]) / SUN[1]), h = Math.hypot(SUN[0], SUN[2]) || 1; SH = [-SUN[0] / h * c, -SUN[2] / h * c];
    }
    const PITCH = T.pitch;
    const th = T.yaw, cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    tgt = [sx + shakeX / 40 - Math.sin(T.yaw) * 1.6, 1.1 + T.hgt(sx, sz), sz + shakeY / 40 - Math.cos(T.yaw) * 1.6];
    eye = [tgt[0] + dist * Math.sin(th) * cp, tgt[1] + dist * sp, tgt[2] + dist * Math.cos(th) * cp];
    F = [tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]]; const fl = Math.hypot(F[0], F[1], F[2]); F = F.map(v => v / fl);
    R = [Math.cos(th), 0, -Math.sin(th)];
    U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    const asp = vw / vh; tanF = Math.tan(FOV / 2); P5 = 1 / tanF;
    const n = .3, f = 80, A = (f + n) / (n - f), B = 2 * f * n / (n - f), ex = -(R[0] * eye[0] + R[1] * eye[1] + R[2] * eye[2]), ey = -(U[0] * eye[0] + U[1] * eye[1] + U[2] * eye[2]), ez = F[0] * eye[0] + F[1] * eye[1] + F[2] * eye[2];
    // M = P * V (spaltenweise)
    const px = P5 / asp;
    M[0] = R[0] * px; M[4] = R[1] * px; M[8] = R[2] * px; M[12] = ex * px;
    M[1] = U[0] * P5; M[5] = U[1] * P5; M[9] = U[2] * P5; M[13] = ey * P5;
    M[2] = -F[0] * A; M[6] = -F[1] * A; M[10] = -F[2] * A; M[14] = ez * A + B;
    M[3] = F[0]; M[7] = F[1]; M[11] = F[2]; M[15] = -ez;
  }
  // ---------- Gelände: sanfte Hügel, Wasser liegt tiefer, Städte und Ufer sind flach ----------
  let HV = null; const HW = W + 1, HH = H + 1;
  function buildH() {
    HV = new Float32Array(HW * HH); const dw = new Uint8Array(HW * HH).fill(60), df = new Uint8Array(HW * HH).fill(60);
    const tile = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? G.WATER : ground[y * W + x], wet = g => g === G.WATER || g === G.LAVA || g === G.BOG;
    const fl = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, g = ground[i]; if (g === G.PLAZA || g === G.BRIDGE) fl[i] = 1; if (obj[i] === O.HOUSE) for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) if (x + a < W && y + b < H) fl[(y + b) * W + x + a] = 1; }
    for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
      const i = y * HW + x;
      if (wet(tile(x - 1, y - 1)) || wet(tile(x, y - 1)) || wet(tile(x - 1, y)) || wet(tile(x, y))) dw[i] = 0;
      const f = (a, b) => a >= 0 && b >= 0 && a < W && b < H && fl[b * W + a]; if (f(x - 1, y - 1) || f(x, y - 1) || f(x - 1, y) || f(x, y)) df[i] = 0;
    }
    for (const d of [dw, df]) {
      for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) { const i = y * HW + x; let v = d[i]; if (x && d[i - 1] + 1 < v) v = d[i - 1] + 1; if (y && d[i - HW] + 1 < v) v = d[i - HW] + 1; d[i] = v; }
      for (let y = HH - 1; y >= 0; y--) for (let x = HW - 1; x >= 0; x--) { const i = y * HW + x; let v = d[i]; if (x < HW - 1 && d[i + 1] + 1 < v) v = d[i + 1] + 1; if (y < HH - 1 && d[i + HW] + 1 < v) v = d[i + HW] + 1; d[i] = v; }
    }
    const sm = t => t * t * (3 - 2 * t), vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi), a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
    for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
      const i = y * HW + x; if (!dw[i]) { HV[i] = -.3; continue; }
      const hill = .1 + 1.7 * vn(x / 17, y / 17, 411) + .35 * vn(x / 6, y / 6, 412);
      HV[i] = Math.min(hill, -.3 + dw[i] * .21, .04 + df[i] * .1);
    }
  }
  T.hgt = function (x, y) {
    if (scene !== 'world' || !T.on) return 0; if (!HV) buildH();
    x = x < 0 ? 0 : x > W - .001 ? W - .001 : x; y = y < 0 ? 0 : y > H - .001 ? H - .001 : y;
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, i = yi * HW + xi, a = HV[i], b = HV[i + 1], c = HV[i + HW], d = HV[i + HW + 1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  let gArr = null, gKey = '', gbuf = null;
  function groundMesh() {
    const key = bx0 + '|' + by0 + '|' + Math.round(SUN[0] * 8) + '|' + (SUN.moon ? 1 : 0); if (key === gKey) return; gKey = key; if (!HV) buildH();
    if (!gArr) gArr = new Float32Array(NT * NT * 48);
    const hv = (x, y) => HV[(y < 0 ? 0 : y > H ? H : y) * HW + (x < 0 ? 0 : x > W ? W : x)], shd = (x, y) => { const h = hv(x, y); if (h <= -.29) return 1; return clamp(1 + ((hv(x - 1, y) - hv(x + 1, y)) * SUN[0] + (hv(x, y - 1) - hv(x, y + 1)) * SUN[2]) * .8, .68, 1.25); };
    let n = 0; const put = (x, y) => { gArr[n++] = x; gArr[n++] = hv(x, y); gArr[n++] = y; gArr[n++] = (x - bx0) / NT; gArr[n++] = (y - by0) / NT; gArr[n++] = shd(x, y); gArr[n++] = 0; gArr[n++] = 1; };
    for (let y = by0; y < by0 + NT; y++) for (let x = bx0; x < bx0 + NT; x++) { put(x, y); put(x + 1, y); put(x, y + 1); put(x + 1, y); put(x + 1, y + 1); put(x, y + 1); }
    if (!gbuf) gbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gbuf); gl.bufferData(gl.ARRAY_BUFFER, gArr, gl.STATIC_DRAW);
  }
  // Weltpunkt (x, y auf der Karte, h = Höhe) -> Bildschirm
  T.proj = function (wx, wy, h) {
    h = (h || 0) + T.hgt(wx, wy);
    const w = M[3] * wx + M[7] * h + M[11] * wy + M[15];
    if (w < .5) return { x: -1e5, y: -1e5, kt: .01, k: .0003, d: w, ok: false };
    const X = (M[0] * wx + M[4] * h + M[8] * wy + M[12]) / w, Y = (M[1] * wx + M[5] * h + M[9] * wy + M[13]) / w, kt = P5 * vh / 2 / w;
    return { x: (X * .5 + .5) * vw, y: (.5 - Y * .5) * vh, kt, k: kt / TS, d: w, ok: w < RAD + 6 && Math.hypot(wx - me.x, wy - me.y) < RAD + 4 };
  };
  T.unproj = function (px, py) {
    const nx = (px / vw * 2 - 1) * tanF * vw / vh, ny = (1 - py / vh * 2) * tanF;
    const d = [F[0] + R[0] * nx + U[0] * ny, F[1] + R[1] * nx + U[1] * ny, F[2] + R[2] * nx + U[2] * ny];
    if (d[1] > -.02) { const l = Math.hypot(d[0], d[2]) || 1; return { x: me.x + d[0] / l * 8, y: me.y + d[2] / l * 8 }; }
    let t = Math.min(40, -eye[1] / d[1]); for (let i = 0; i < 5; i++) t = Math.min(40, (T.hgt(eye[0] + d[0] * t, eye[2] + d[2] * t) - eye[1]) / d[1]); return { x: eye[0] + d[0] * t, y: eye[2] + d[2] * t };
  };
  T.cam = () => inG ? T.gcam : { cx: me.x * TS - vw / 2, cy: me.y * TS - vh / 2, s: TS, zoom: 1 };
  T.vis = function (x, y, m) { const dx = x - me.x, dy = y - me.y; return dx * dx + dy * dy < (RAD - 1) * (RAD - 1) && (x - eye[0]) * F[0] + (y - eye[2]) * F[2] > -(m || 1); };
  T.rowX0 = () => T.box[0]; T.rowX1 = () => T.box[2];
  // Laufrichtung und Blickrichtung relativ zur Kamera
  T.move = function (vx, vy) { const c = Math.cos(T.yaw), s = Math.sin(T.yaw); return [vx * c + vy * s, -vx * s + vy * c]; };
  T.dir = function (d) { const q = Math.round(T.yaw / (Math.PI / 2)); return (((d - q) % 4) + 4) % 4; };
  // ---------- Bildaufbau ----------
  let cells = 0, bigs = 0, bills = [], objs = new Map(), vobjs = new Map(), texts = [], cur = null;
  T.begin = function (now) {
    if (inG) { ctx = rctx; vw = rw; vh = rh; inG = false; }
    if (inCell) { ax.restore(); inCell = false; ctx = rctx; }
    rctx = ctx; rw = vw; rh = vh; hn = 0; last = null; cells = 0; bigs = 0; bills = []; objs = new Map(); vobjs = new Map(); texts = []; cur = null; T.later = [];
    camSetup(now);
    bx0 = Math.floor(me.x) - RAD; by0 = Math.floor(me.y) - RAD;
    const B = NT * TS; if (G.width !== B) { G.width = B; G.height = B; }
    T.gcam.cx = bx0 * TS; T.gcam.cy = by0 * TS;
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalAlpha = 1;
    if (bx0 < 0 || by0 < 0 || bx0 + NT > MW || by0 + NT > MH || !(typeof GC !== 'undefined' && GC.on)) { gx.fillStyle = scene === 'world' ? '#2f6f9f' : '#0b0807'; gx.fillRect(0, 0, B, B); }
    ctx = gx; vw = B; vh = B; inG = true;
    return true;
  };
  T.ground = function (now) {
    ctx = rctx; vw = rw; vh = rh; inG = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, AT.width, AT.height); ax.imageSmoothingEnabled = false;
    T.box = [Math.max(0, bx0), Math.max(0, by0), Math.min(MW - 1, bx0 + NT - 1), Math.min(MH - 1, by0 + NT - 4)];
    pend = true;
    return T.cam();
  };
  // Messfühler: findet heraus, wo und wie groß ein frei gezeichnetes Ding ist
  const PRc = document.createElement('canvas'); PRc.width = PRc.height = 2; const pr = PRc.getContext('2d');
  let pb = null;
  {
    const proto = CanvasRenderingContext2D.prototype, add = (c, x, y) => { const m = c.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (X < pb[0]) pb[0] = X; if (X > pb[2]) pb[2] = X; if (Y < pb[1]) pb[1] = Y; if (Y > pb[3]) pb[3] = Y; };
    const box = (c, x, y, w, h) => { add(c, x, y); add(c, x + w, y + h); add(c, x + w, y); add(c, x, y + h); };
    pr.fillRect = function (x, y, w, h) { box(this, x, y, w, h); }; pr.strokeRect = pr.fillRect; pr.rect = pr.fillRect; pr.roundRect = pr.fillRect; pr.clearRect = function () {};
    pr.drawImage = function (im, a, b, c, d, e, f, g, h) { if (e != null) box(this, e, f, g, h); else if (c != null) box(this, a, b, c, d); else box(this, a, b, im.width, im.height); };
    pr.arc = function (x, y, r) { box(this, x - r, y - r, 2 * r, 2 * r); }; pr.ellipse = function (x, y, rx, ry) { box(this, x - rx, y - ry, 2 * rx, 2 * ry); };
    pr.moveTo = function (x, y) { add(this, x, y); }; pr.lineTo = pr.moveTo; pr.fill = pr.stroke = function () {}; pr.fillText = pr.strokeText = function (t, x, y) { box(this, x - 20, y - 10, 40, 12); };
    pr.createLinearGradient = function () { return proto.createLinearGradient.call(this, 0, 0, 1, 1); }; pr.createRadialGradient = function () { return proto.createRadialGradient.call(this, 0, 0, 0, 0, 0, 1); };
  }
  function probe(it) {
    pb = [1e9, 1e9, -1e9, -1e9]; const keep = ctx; ctx = pr; pr.setTransform(1, 0, 0, 1, 0, 0);
    try { pr.save(); it.draw(TS, T.cam(), 1, performance.now()); } catch (e) {} finally { pr.restore(); pr.setTransform(1, 0, 0, 1, 0, 0); ctx = keep; }
    return pb[2] >= pb[0] ? pb : null;
  }
  const xOf = it => it.k === 'o' ? it.x + .5 : it.k === 'c' ? it.c.x + .5 : it.k === 'n' ? it.n.x : it.k === 'v' ? it.v.x : it.k === 'cr' ? it.c.x : it.k === 'm' ? it.m.x : it.k === 'pet' ? pet.x : it.k === 'pf' ? it.p.px : it.k === 'p' ? it.p.x : it.k === 'd' ? it.d.x : me.x;
  function cellFor(big) {
    if (big) { const n = bigs, col = (n % 8) * 2, row = ROWS - 2 - Math.floor(n / 8) * 2; if (row < 0 || row * COLS < cells + COLS) return null; bigs++; return [col * CELL, row * CELL, CELL * 2, CELL * 2]; }
    const lim = (ROWS - Math.ceil(bigs / 8) * 2) * COLS; if (cells >= lim) return null; const n = cells++; return [(n % COLS) * CELL, Math.floor(n / COLS) * CELL, CELL, CELL];
  }
  function near(x, y) { // steht es zwischen Kamera und Figur?
    const dx = me.x - eye[0], dz = me.y - eye[2], l = Math.hypot(dx, dz) || 1, t = ((x - eye[0]) * dx + (y - eye[2]) * dz) / (l * l);
    if (t < .15 || t > .97) return false; const px = eye[0] + dx * t - x, pz = eye[2] + dz * t - y; return px * px + pz * pz < 1.7;
  }
  function pushObj(tex, arr) { let a = objs.get(tex); if (!a) { a = []; objs.set(tex, a); } for (let i = 0; i < arr.length; i++) a.push(arr[i]); }
  function quad(a, x0, y0, z0, x1, y1, z1, u0, v0, u1, v1, sh, sw, al) {
    // senkrechte Fläche von (x0,z0) nach (x1,z1), unten y0, oben y1
    a.push(x0, y1, z0, u0, v0, sh, sw, al, x1, y1, z1, u1, v0, sh, sw, al, x0, y0, z0, u0, v1, sh, 0, al, x1, y1, z1, u1, v0, sh, sw, al, x1, y0, z1, u1, v1, sh, 0, al, x0, y0, z0, u0, v1, sh, 0, al);
  }
  // Kasten für einen Körper: 36 Ecken zu je 17 Werten
  const FC = [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], [1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], FI = [0, 1, 2, 0, 2, 3];
  function vbox(a, bx, by, bz, nx, nz, ax, ay, ws, X0, X1, Y0, Y1, Zr, b0, b1, b2, b3, mode, al) {
    for (let f = 0; f < 20; f += 4) for (let k = 0; k < 6; k++) {
      const c = FC[f + FI[k]], lx = c[0] ? X1 : X0, ly = c[1] ? Y0 : Y1, lz = c[2] ? Zr : -Zr;
      a.push(bx + (nz * lx + nx * lz) * ws, by - ly * ws, bz + (-nx * lx + nz * lz) * ws, bx, by, bz, nx, nz, ax, ay, ws, b0, b1, b2, b3, Zr, mode, al);
    }
  }
  // einmal je Bild: wo sitzt es, wo ist die Achse, ist es rund genug zum Drehen?
  const infos = new WeakMap();
  function spInfo(c) {
    let I = infos.get(c); if (I) return I;
    I = { x0: 0, y0: 0, x1: c.width - 1, y1: c.height - 1, ax: c.width / 2, sym: false };
    try {
      const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1; const L = [], Rr = [];
      for (let y = 0; y < h; y++) { let l = -1, r = -1; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 80) { if (l < 0) l = x; r = x; } L.push(l); Rr.push(r); if (l >= 0) { if (l < x0) x0 = l; if (r > x1) x1 = r; if (y < y0) y0 = y; y1 = y; } }
      if (x1 >= 0) {
        let sa = 0, n = 0; for (let y = y1; y > y1 - 5 && y >= y0; y--) if (L[y] >= 0) { sa += (L[y] + Rr[y] + 1) / 2; n++; }
        const ax = n ? sa / n : (x0 + x1 + 1) / 2; let dv = 0, wd = 0, m = 0;
        for (let y = y0; y <= y1; y++) if (L[y] >= 0) { dv += Math.abs((ax - L[y]) - (Rr[y] + 1 - ax)); wd += Rr[y] + 1 - L[y]; m++; }
        I = { x0, y0, x1, y1, ax, sym: m > 0 && dv / wd < .38 && (x1 - x0) < TS * 3.2 };
      }
    } catch (e) {}
    infos.set(c, I); return I;
  }
  function staticObj(it) {
    const o = it.o; let sp = OBJ[o]; if (!sp || !sp.c) return false;
    if (scene === 'world' && window.objVar) { const v = objVar(o, it.x, it.ty); if (v) sp = v; }
    if (typeof M3D !== 'undefined' && M3D.claims(o, sp, it)) return true;
    const c = sp.c, w = c.width / TS, h = c.height / TS, cx = it.x + (sp.ox + c.width / 2) / TS, base = it.ty + Math.min(1, (sp.oy + c.height) / TS), a = [];
    const al = 1, hb = T.hgt(cx, base - .3);
    if (o === O.HOUSE) {
      const x0 = it.x + .08, x1 = it.x + 2.92, z0 = it.ty + .35, z1 = it.ty + 1.95;
      const hh = T.hgt(it.x + 1.5, it.ty + 1.2) - .12, ht = h + hh;
      quad(a, x0, hh, z1, x1, ht, z1, 0, 0, 1, 1, 1, 0, al); quad(a, x1, hh, z0, x0, ht, z0, 0, 0, 1, 1, .8, 0, al);
      quad(a, x0, hh, z0, x0, ht, z1, .12, 0, .88, 1, .7, 0, al); quad(a, x1, hh, z1, x1, ht, z0, .12, 0, .88, 1, .7, 0, al);
      // Dachfläche, damit man nicht in den Körper schaut
      const u = .5, v = .22, yh = h * .52 + hh; a.push(x0, yh, z0, u, v, .75, 0, al, x1, yh, z0, u + .02, v, .75, 0, al, x0, yh, z1, u, v + .02, .75, 0, al, x1, yh, z0, u + .02, v, .75, 0, al, x1, yh, z1, u + .02, v + .02, .75, 0, al, x0, yh, z1, u, v + .02, .75, 0, al);
      pushObj(c, a); return true;
    }
    const dx = cx - me.x, dz = base - me.y;
    if (vprog && dx * dx + dz * dz < VR * VR) {
      const I = spInfo(c), bz = base - .12; let va = vobjs.get(c); if (!va) { va = []; vobjs.set(c, va); }
      if (I.sym || SWAY.has(o)) { const r = Math.max(I.ax - I.x0, I.x1 + 1 - I.ax) + 1; vbox(va, it.x + (sp.ox + I.ax) / TS, hb, bz, Math.sin(T.yaw), Math.cos(T.yaw), I.ax, c.height, 1 / TS, -r, r, I.y0 - c.height - 1, 0, r, I.x0 - I.ax, I.y0 - c.height, I.x1 + 1 - I.ax, 0, SWAY.has(o) ? 3 : 1, 1); }
      else vbox(va, it.x + (sp.ox + I.ax) / TS, hb, bz, 0, 1, I.ax, c.height, 1 / TS, I.x0 - I.ax - 1, I.x1 + 2 - I.ax, I.y0 - c.height - 1, 0, 9, I.x0 - I.ax, I.y0 - c.height, I.x1 + 1 - I.ax, 0, 2, 1);
      return true;
    }
    if (SWAY.has(o) || (h > 1.25 && w > .9 && w < 2.4)) {
      const sw = SWAY.has(o) ? 1 : 0, r = w / 2, j = h2(it.x, it.ty, 91) * 1.05;
      for (let k = 0; k < 3; k++) { const an = j + k * 1.047, dx = Math.cos(an) * r, dz = Math.sin(an) * r * .9; quad(a, cx - dx, hb - .02, base - .15 - dz, cx + dx, h + hb, base - .15 + dz, 0, 0, 1, 1, k ? .9 : 1, sw, al); }
    } else quad(a, cx - R[0] * w / 2, hb - .02, base - .1 - R[2] * w / 2, cx + R[0] * w / 2, h + hb, base - .1 + R[2] * w / 2, 0, 0, 1, 1, 1, 0, al);
    pushObj(c, a); return true;
  }
  // Schrift aus den Figuren-Zellen wird nicht mit in den Körper gebacken, sondern später flach darüber gesetzt
  {
    const defer = (t, x, y) => { if (!cur) return; const m = ax.getTransform(); texts.push({ b: cur, dx: m.a * x + m.c * y + m.e - cur.ax, dy: m.b * x + m.d * y + m.f - cur.ay, t, font: ax.font, fill: ax.fillStyle, al: ax.textAlign }); };
    ax.fillText = function (t, x, y) { defer(t, x, y); }; ax.strokeText = function () {};
  }
  // Zeichen-Ziel für alles, was auf (x, y) steht. Mit it: Figur aus der Liste (kommt in den Atlas oder direkt in 3D).
  T.at = function (y, it, x) {
    if (inCell) { ax.restore(); inCell = false; ctx = rctx; }
    cur = null;
    if (!it) {
      if (x == null) x = me.x;
      const P = T.proj(x, y), k = P.k; ctx.globalAlpha = 1;
      if (!P.ok) { ctx.setTransform(.001, 0, 0, .001, -1e5, -1e5); return false; }
      T.k = k; T.ox = P.x - k * ((x - me.x) * TS + vw / 2); T.oy = P.y - k * ((y - me.y) * TS + vh / 2);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * T.ox, dpr * T.oy); return false;
    }
    last = null;
    let wx = xOf(it), cw = 60, up = 100, dn = 20, big = false, Xc = null;
    if (it.k === 'x') {
      const b = probe(it); if (!b) return true;
      Xc = (b[0] + b[2]) / 2; wx = me.x + (Xc - vw / 2) / TS; const Ya = (y - me.y) * TS + vh / 2;
      cw = (b[2] - b[0]) / 2 + 3; up = Math.max(8, Ya - b[1] + 3); dn = Math.max(4, b[3] - Ya + 3);
    } else if (it.k === 'o') {
      if (!DYN.has(it.o) && !(typeof DUNGEON_ENT !== 'undefined' && DUNGEON_ENT.has(it.o))) { if (T.vis(wx, y, 4)) staticObj(it); return true; }
      cw = 100; up = 190; dn = 30;
    } else if (it.k === 'm') { if (BOSS(it.m.t) || it.m.t === 7) { cw = 124; up = 215; dn = 36; } else if (it.m.elite) { cw = 124; up = 120; } }
    else if (it.k === 'me') { up = 104; }
    if (it.k !== 'me' && !T.vis(wx, y, 3)) return true;
    let sc = 1; big = cw > 62 || up > 106 || dn > 20;
    if (big) sc = Math.min(1, 126 / cw, 218 / up, 36 / dn);
    const cl = cellFor(big); if (!cl) return true;
    const axp = cl[2] / 2, ayp = big ? 220 : 106, Xa = Xc != null ? Xc : (wx - me.x) * TS + vw / 2, Ya = (y - me.y) * TS + vh / 2;
    ctx = ax; ax.save(); ax.beginPath(); ax.rect(cl[0] + 1, cl[1] + 1, cl[2] - 2, cl[3] - 2); ax.clip();
    ax.setTransform(sc, 0, 0, sc, cl[0] + axp - sc * Xa, cl[1] + ayp - sc * Ya); ax.globalAlpha = 1; inCell = true;
    const ws = 1 / (TS * sc);
    cur = { x: wx, z: y, ax: cl[0] + axp, ay: cl[1] + ayp, ws, x0: -Math.min(cw * sc, axp - 1), x1: Math.min(cw * sc, axp - 1), y0: -Math.min(up * sc, ayp - 1), y1: Math.min(dn * sc, cl[3] - ayp - 1), k: it.k, it, sc };
    bills.push(cur);
    last = { x: wx, y, Xa, Ya };
    return false;
  };
  T.heads = function (heads) {
    for (; hn < heads.length; hn++) {
      const h = heads[hn]; if (!last) { h.hd = 99; h.X = -1e4; continue; }
      const P = T.proj(last.x, last.y), zz = clamp(P.k, .85, 1.15);
      h.hd = P.ok ? Math.hypot(last.x - me.x, last.y - me.y) : 99;
      h.X = P.x + (h.X - last.Xa) * P.k; h.Y = P.y + (h.Y - last.Ya) * P.k - 62 * P.k + 62 * zz; h.z = zz;
    }
  };
  // ---------- 3D zeichnen ----------
  // Rauschbild für Oberflächen (Boden, Wasser, Stoff, Holz, Stein): einmal erzeugt, liegt auf Textur-Platz 1
  let nzTex = null;
  function noiseTex() {
    if (!nzTex) {
      const N = 128, d = new Uint8Array(N * N * 4); let sd = 1234567; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      const lay = (c, cell) => { const g = N / cell, v = new Float32Array(g * g); for (let i = 0; i < g * g; i++) v[i] = rnd(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / cell, fy = y / cell, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), a = v[y0 % g * g + x0 % g], b = v[y0 % g * g + (x0 + 1) % g], e = v[(y0 + 1) % g * g + x0 % g], h = v[(y0 + 1) % g * g + (x0 + 1) % g]; d[(y * N + x) * 4 + c] += ((a + (b - a) * sx) * (1 - sy) + (e + (h - e) * sx) * sy) * (cell === 1 ? 70 : 255 / 2.2); } };
      for (let c = 0; c < 3; c++) { lay(c, 16); lay(c, 4); lay(c, 1); } for (let i = 3; i < d.length; i += 4) d[i] = 255;
      nzTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, nzTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    } else { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, nzTex); }
    gl.activeTexture(gl.TEXTURE0);
  }
  T.noiseTex = noiseTex;
  const texs = new WeakMap();
  function texOf(src, fresh, linear) {
    let t = texs.get(src);
    if (!t) { t = { t: gl.createTexture() }; texs.set(src, t); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, linear ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); fresh = true; }
    gl.bindTexture(gl.TEXTURE_2D, t.t);
    if (fresh) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    return t;
  }
  let fa = new Float32Array(8 * 6 * 512);
  function drawArr(arr) {
    if (!arr.length) return;
    if (arr.length > fa.length) fa = new Float32Array(arr.length * 2);
    fa.set(arr); gl.bufferData(gl.ARRAY_BUFFER, fa.subarray(0, arr.length), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(loc.a, 3, gl.FLOAT, false, 32, 20);
    gl.drawArrays(gl.TRIANGLES, 0, arr.length / 8);
  }
  function cubes() {
    const a = [], home = !!(dungeon && dungeon.def && dungeon.def.home), HF = home ? 1.7 : 1.15, tw = atlas.width, th = atlas.height, e = .5 / tw;
    const x0 = Math.max(0, bx0), x1 = Math.min(MW - 1, bx0 + NT - 1), y0 = Math.max(0, by0), y1 = Math.min(MH - 1, by0 + NT - 1);
    const wall = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? true : GWALL.has(GR[y * MW + x]);
    const dme = (me.x - eye[0]) * F[0] + (me.y - eye[2]) * F[2];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * MW + x, g = GR[i]; if (!GWALL.has(g)) continue;
      const s = !wall(x, y + 1), n = !wall(x, y - 1), w = !wall(x - 1, y), ea = !wall(x + 1, y);
      if (!s && !n && !w && !ea && wall(x - 1, y - 1) && wall(x + 1, y - 1) && wall(x - 1, y + 1) && wall(x + 1, y + 1)) continue;
      const u0 = VAR[i] * TS / tw + e, u1 = (VAR[i] + 1) * TS / tw - e, v0 = g * TS / th + e, v1 = (g + 1) * TS / th - e;
      const al = 1, H = home && ((x + .5 - eye[0]) * F[0] + (y + .5 - eye[2]) * F[2]) < dme - .6 ? .3 : HF; // vordere Hauswände sind niedrig, damit man hineinsieht
      const tint = home ? 1.5 : 1;
      a.push(x, H, y, u0, v0, tint, 0, al, x + 1, H, y, u1, v0, tint, 0, al, x, H, y + 1, u0, v1, tint, 0, al, x + 1, H, y, u1, v0, tint, 0, al, x + 1, H, y + 1, u1, v1, tint, 0, al, x, H, y + 1, u0, v1, tint, 0, al);
      if (s) quad(a, x, 0, y + 1, x + 1, H, y + 1, u0, v0, u1, v1, .72 * tint, 0, al);
      if (n) quad(a, x + 1, 0, y, x, H, y, u0, v0, u1, v1, .5 * tint, 0, al);
      if (w) quad(a, x, 0, y, x, H, y + 1, u0, v0, u1, v1, .6 * tint, 0, al);
      if (ea) quad(a, x + 1, 0, y + 1, x + 1, H, y, u0, v0, u1, v1, .6 * tint, 0, al);
    }
    return a;
  }
  let atlasAge = 0, VR = 10;
  // Himmel
  const SKY = document.createElement('canvas'); SKY.width = 256; SKY.height = 128; const sk = SKY.getContext('2d'); let skyKey = '', skyTex = null, horiz = [.8, .9, .96];
  const SUNC = document.createElement('canvas'), MOONC = document.createElement('canvas');
  { for (const [c, moon] of [[SUNC, 0], [MOONC, 1]]) { c.width = c.height = 32; const g = c.getContext('2d'); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 15.5); if (d < (moon ? 9 : 8)) { g.fillStyle = moon ? (h2(x >> 1, y >> 1, 5) > .82 ? '#c9d2e6' : '#eef2fb') : (d < 6 ? '#fff8d0' : '#ffe27a'); g.fillRect(x, y, 1, 1); } else if (!moon && d < 15 && (Math.round(Math.atan2(y - 15.5, x - 15.5) * 8 / Math.PI) + 16) % 2 === 0 && d > 10) { g.fillStyle = '#ffe9a0'; g.fillRect(x, y, 1, 1); } } } }
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], css = c => 'rgb(' + c.map(v => Math.round(v * 255)).join(',') + ')';
  function sky() {
    const nk = clamp((DI.dk || 0) / .7, 0, 1), du = DI.dusk || 0, rain = raining(), key = Math.round(nk * 16) + '|' + Math.round(du * 16) + '|' + (rain ? 1 : 0);
    if (key === skyKey) return; skyKey = key;
    let zen = mixc([.22, .50, .86], [.10, .14, .34], nk), hor = mixc([.74, .88, .97], [.30, .38, .62], nk);
    hor = mixc(hor, [.98, .66, .42], du * .8); zen = mixc(zen, [.42, .34, .58], du * .5);
    if (rain) { zen = mixc(zen, [.45, .5, .56], .7); hor = mixc(hor, [.66, .7, .74], .7); }
    horiz = hor;
    const hy = Math.round(128 * .74); const g = sk.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, css(zen)); g.addColorStop(1, css(hor)); sk.fillStyle = g; sk.fillRect(0, 0, 256, hy); sk.fillStyle = css(hor); sk.fillRect(0, hy, 256, 128 - hy);
    if (nk > .3) { sk.fillStyle = 'rgba(255,255,255,' + (nk * .9).toFixed(2) + ')'; for (let i = 0; i < 90; i++) sk.fillRect(Math.floor(h2(i, 3, 7) * 256), Math.floor(h2(i, 9, 2) * hy * .9), 1, 1); }
    const cc = mixc(mixc([1, 1, 1], [.42, .46, .62], nk), [1, .8, .66], du * .6);
    for (let i = 0; i < (rain ? 26 : 11); i++) { const x = h2(i, 1, 31) * 256, y = hy * (.38 + h2(i, 2, 31) * .5), w = 14 + h2(i, 3, 31) * 22; for (let k = 0; k < 5; k++) { const ox = (h2(i, k, 77) - .5) * w, r = w * (.16 + h2(i, k, 78) * .14); sk.fillStyle = css(k < 2 ? mixc(cc, hor, .25) : cc); for (const xx of [x + ox, x + ox - 256, x + ox + 256]) sk.fillRect(Math.round(xx - r * 1.6), Math.round(y - r * .5 + (k < 2 ? 2 : 0)), Math.round(r * 3.2), Math.max(2, Math.round(r))); } }
    skyTex = texOf(SKY, true, true); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }
  function useSimple(now, fog, cutv) {
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    gl.enableVertexAttribArray(loc.p); gl.enableVertexAttribArray(loc.uv); gl.enableVertexAttribArray(loc.a);
    gl.uniformMatrix4fv(loc.m, false, M); gl.uniform1f(loc.t, (now / 1000) % 1000); gl.uniform1i(loc.tx, 0); gl.uniform3fv(loc.fog, fog); gl.uniform2f(loc.fr, dist + RAD * .45, dist + RAD - 3.5); gl.uniform4fv(loc.cut, cutv); gl.uniform2f(loc.fl, 0, 0); gl.uniform4f(loc.gd, 0, 0, 0, 0); gl.uniform1i(loc.nz, 1);
  }
  let fv = new Float32Array(18 * 30 * 256);
  function drawVol(arr) {
    if (!arr.length) return;
    if (arr.length > fv.length) fv = new Float32Array(arr.length * 2);
    fv.set(arr); gl.bufferData(gl.ARRAY_BUFFER, fv.subarray(0, arr.length), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(vl.p, 3, gl.FLOAT, false, 72, 0); gl.vertexAttribPointer(vl.bs, 3, gl.FLOAT, false, 72, 12); gl.vertexAttribPointer(vl.nr, 2, gl.FLOAT, false, 72, 24); gl.vertexAttribPointer(vl.an, 3, gl.FLOAT, false, 72, 32); gl.vertexAttribPointer(vl.bx, 4, gl.FLOAT, false, 72, 44); gl.vertexAttribPointer(vl.ms, 3, gl.FLOAT, false, 72, 60);
    gl.drawArrays(gl.TRIANGLES, 0, arr.length / 18);
  }
  function render(now) {
    const W = Math.round(vw * dpr), H = Math.round(vh * dpr); if (glc.width !== W || glc.height !== H) { glc.width = W; glc.height = H; }
    const world = scene === 'world' || !!(dungeon && dungeon.def && dungeon.def.out); if (world) sky();
    const fog = world ? horiz : [.043, .031, .027];
    const Pm = T.proj(me.x, me.y, .7), cutv = [Pm.x * dpr, (vh - Pm.y) * dpr, Pm.kt * 1.15 * dpr, Pm.d - .7];
    gl.viewport(0, 0, W, H); gl.clearColor(fog[0], fog[1], fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    useSimple(now, fog, cutv);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    // Himmel mit ziehenden Wolken, Sonne oder Mond
    if (world && skyTex) {
      gl.uniform2f(loc.fr, 1e4, 1e5); gl.bindTexture(gl.TEXTURE_2D, skyTex.t);
      const a = [], r = 40, yt = eye[1] + 34, yb = eye[1] - 12, u = (now * .0000025) % 1, c = [[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]];
      for (let k = 0; k < 4; k++) quad(a, eye[0] + c[k][0], yb, eye[2] + c[k][1], eye[0] + c[k + 1][0], yt, eye[2] + c[k + 1][1], u + k / 4, 0, u + (k + 1) / 4, 1, 1, 0, 1);
      drawArr(a);
      if (!raining() && (SUN.moon || (DI.dk || 0) < .5)) {
        texOf(SUN.moon ? MOONC : SUNC, false); const px = eye[0] + SUN[0] * 36, py = eye[1] + SUN[1] * 36, pz = eye[2] + SUN[2] * 36, s = 3.2, b = [];
        const v = (sx, sy, uu, vv) => b.push(px + R[0] * sx * s + U[0] * sy * s, py + U[1] * sy * s, pz + R[2] * sx * s + U[2] * sy * s, uu, vv, 1, 0, 1);
        v(-1, 1, 0, 0); v(1, 1, 1, 0); v(-1, -1, 0, 1); v(1, 1, 1, 0); v(1, -1, 1, 1); v(-1, -1, 0, 1); drawArr(b);
      }
      gl.uniform2f(loc.fr, dist + RAD * .45, dist + RAD - 3.5);
    }
    // Boden
    texOf(G, true, true); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    { const tt = now / 1000; noiseTex(); gl.uniform4f(loc.gd, Math.floor(me.x / 64) * 64, Math.floor(me.y / 64) * 64, 1, scene === 'world' ? 1 : 0); gl.uniform4f(loc.wv, (tt * .021) % 1, (tt * .013) % 1, (-tt * .017) % 1, (tt * .019) % 1); }
    const X0 = bx0, X1 = bx0 + NT, Z0 = by0, Z1 = by0 + NT;
    if (scene === 'world') {
      groundMesh(); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindBuffer(gl.ARRAY_BUFFER, gbuf);
      gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(loc.a, 3, gl.FLOAT, false, 32, 20); gl.drawArrays(gl.TRIANGLES, 0, NT * NT * 6);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); gl.disable(gl.DEPTH_TEST);
    } else drawArr([X0, 0, Z0, 0, 0, 1, 0, 1, X1, 0, Z0, 1, 0, 1, 0, 1, X0, 0, Z1, 0, 1, 1, 0, 1, X1, 0, Z0, 1, 0, 1, 0, 1, X1, 0, Z1, 1, 1, 1, 0, 1, X0, 0, Z1, 0, 1, 1, 0, 1]);
    gl.uniform4f(loc.gd, 0, 0, 0, 0);
    // Schatten der Figuren, nach Sonnenstand auf den Boden gelegt
    const tnx = NZ, tnz = -NX;
    if (bills.length) {
      texOf(AT, true); gl.uniform2f(loc.fl, 0, 1); const a = [], s0 = scene === 'dungeon' ? .45 : 1;
      for (const b of bills) {
        if (b.model) continue;
        const u0 = (b.ax + b.x0) / AT.width, u1 = (b.ax + b.x1) / AT.width, v1 = b.ay / AT.height, v0 = (b.ay + b.y0) / AT.height, hh = -b.y0 * b.ws * s0;
        const ax0 = b.x + tnx * b.x0 * b.ws, az0 = b.z + tnz * b.x0 * b.ws, ax1 = b.x + tnx * b.x1 * b.ws, az1 = b.z + tnz * b.x1 * b.ws, ox = SH[0] * hh, oz = SH[1] * hh + (s0 < 1 ? 0 : 0);
        const y0 = T.hgt(ax0, az0) + .03, y1 = T.hgt(ax1, az1) + .03, y2 = T.hgt(ax0 + ox, az0 + oz) + .03, y3 = T.hgt(ax1 + ox, az1 + oz) + .03;
        a.push(ax0 + ox, y2, az0 + oz, u0, v0, 1, 0, 1, ax1 + ox, y3, az1 + oz, u1, v0, 1, 0, 1, ax0, y0, az0, u0, v1, 1, 0, 1, ax1 + ox, y3, az1 + oz, u1, v0, 1, 0, 1, ax1, y1, az1, u1, v1, 1, 0, 1, ax0, y0, az0, u0, v1, 1, 0, 1);
      }
      drawArr(a); gl.uniform2f(loc.fl, 0, 0);
    }
    const env = { M, eye, F, R, SUN, SH, fog, cutv, fr: [dist + RAD * .45, dist + RAD - 3.5], now, world: scene === 'world', bx0, by0, NT };
    if (typeof M3D !== 'undefined') { try { M3D.shadows(env); } catch (e) { console.error(e); } useSimple(now, fog, cutv); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform2f(loc.fl, 1, 0);
    // Mauern
    if (scene !== 'world') { const a = cubes(); if (a.length) { texOf(atlas, (atlasAge++ % 600) === 0); drawArr(a); } }
    // Häuser und alles Ferne
    for (const [c, a] of objs) { texOf(c, false); drawArr(a); }
    gl.uniform2f(loc.fl, 0, 0);
    if (typeof M3D !== 'undefined') { try { M3D.draw(env); } catch (e) { console.error(e); } useSimple(now, fog, cutv); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); }
    if (!vprog) { // ohne Körper-Programm: Tafeln wie früher
      if (bills.length) { texOf(AT, false); const a = []; for (const b of bills) { if (b.model) continue; const u0 = (b.ax + b.x0) / AT.width, u1 = (b.ax + b.x1) / AT.width, v0 = (b.ay + b.y0) / AT.height, v1 = (b.ay + b.y1) / AT.height; quad(a, b.x + R[0] * b.x0 * b.ws, -b.y1 * b.ws, b.z + R[2] * b.x0 * b.ws, b.x + R[0] * b.x1 * b.ws, -b.y0 * b.ws, b.z + R[2] * b.x1 * b.ws, u0, v0, u1, v1, 1, 0, 1); } drawArr(a); }
      return;
    }
    // Körper: Bäume, Felsen, Dinge, dann Figuren
    gl.useProgram(vprog); for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); for (const n of ['p', 'bs', 'nr', 'an', 'bx', 'ms']) gl.enableVertexAttribArray(vl[n]);
    gl.uniformMatrix4fv(vl.m, false, M); gl.uniform1f(vl.t, (now / 1000) % 1000); gl.uniform1i(vl.tx, 0); gl.uniform3fv(vl.fog, fog); gl.uniform2f(vl.fr, dist + RAD * .45, dist + RAD - 3.5); gl.uniform4fv(vl.cut, cutv);
    gl.uniform3fv(vl.eye, eye); gl.uniform3fv(vl.sun, scene === 'world' ? SUN : [.25, .85, .45]); { const n = .3, f = 80; gl.uniform2f(vl.dp, -(f + n) / (n - f), 2 * f * n / (n - f)); }
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND);
    for (const [c, a] of vobjs) { texOf(c, false); gl.uniform2f(vl.ts, c.width, c.height); drawVol(a); }
    if (bills.length) {
      texOf(AT, false); gl.uniform2f(vl.ts, AT.width, AT.height); const a = [];
      for (const b of bills) if (!b.model) vbox(a, b.x, T.hgt(b.x, b.z), b.z, NX, NZ, b.ax, b.ay, b.ws, b.x0, b.x1, b.y0, b.y1, 9, b.x0, b.y0, b.x1, b.y1, 0, 1);
      drawVol(a);
    }
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND);
  }
  function drawTexts() {
    for (const t of texts) {
      const b = t.b, P = T.proj(b.x + NZ * t.dx * b.ws, b.z - NX * t.dx * b.ws, -t.dy * b.ws); if (!P.ok) continue;
      const s = clamp(P.k, .85, 1.15); ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * P.x, dpr * P.y); ctx.globalAlpha = 1;
      ctx.font = t.font; ctx.textAlign = t.al; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.fillStyle = t.fill; ctx.strokeText(t.t, 0, 0); ctx.fillText(t.t, 0, 0);
    }
    ctx.textAlign = 'left';
    for (const f of T.later) { const P = T.proj(f.x, f.z, f.h); if (!P.ok) continue; const s = clamp(P.k, .85, 1.15); ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * P.x, dpr * P.y); ctx.globalAlpha = 1; f.draw(ctx); }
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  T.map = T.mp = function () {
    if (inCell) { ax.restore(); inCell = false; }
    ctx = rctx; cur = null;
    if (pend) { pend = false; VR = typeof PQ !== 'undefined' ? [12, 10, 7, 0][PQ.lvl] : 10; try { render(performance.now()); drawTexts(); } catch (e) { console.error(e); } }
    T.at(me.y, null, me.x);
  };
  T.haze = function () {};
  T.gl = gl; T.later = [];
  // für m3d.js: aktuelle Figuren-Zelle und der Weltpunkt, an dem gerade gemalt wird (X, Y wie beim 2D-Zeichnen)
  T.cell = () => inCell ? cur : null;
  T.spot = function (X, Y) { const m = ax.getTransform(), dx = m.a * X + m.c * Y + m.e - cur.ax, dy = m.b * X + m.d * Y + m.f - cur.ay; return { x: cur.x + NZ * dx * cur.ws, z: cur.z - NX * dx * cur.ws, up: -dy * cur.ws, s: m.a / cur.sc }; };
  T.probing = () => ctx === pr;
  T.screen = function () { if (inCell) { ax.restore(); inCell = false; } ctx = rctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; };
  T.walls = function () {};
  // ---------- Antippen und Drehen ----------
  T.tap = function (px, py) {
    let best = null, bd = 1e9;
    for (const m of viewMonsters()) {
      const P = T.proj(m.x, m.y), big = BOSS(m.t); if (!P.ok) continue;
      if (Math.abs(px - P.x) < P.kt * (big ? 1.7 : .8) && py > P.y - P.kt * (big ? 3.2 : 1.7) && py < P.y + P.kt * .45 && P.d < bd) { bd = P.d; best = m; }
    }
    if (best) { target = best.sp; path = []; pendingInteract = null; return; }
    for (const it of interactables()) {
      const P = T.proj(it.x, it.y); if (!P.ok) continue;
      if (Math.abs(px - P.x) < P.kt * .9 && py > P.y - P.kt * 1.5 && py < P.y + P.kt * .5) { target = null; pendingInteract = it; path = findPath(Math.floor(it.x), Math.floor(it.y)); if (Math.hypot(it.x - me.x, it.y - me.y) < 1.5) { doInteract(it); pendingInteract = null; } return; }
    }
    const w = T.unproj(px, py);
    target = null; pendingInteract = null; path = findPath(Math.floor(w.x), Math.floor(w.y));
  };
  let drag = null;
  T.dragStart = function (e) { if (!T.on) return false; const r = cv.getBoundingClientRect(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX - r.left, y0: e.clientY - r.top, yaw: T.yaw, pitch: T.pitch, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (err) {} return true; };
  T.dragMove = function (e) {
    if (!drag || e.pointerId !== drag.id) return false;
    const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) + Math.abs(e.clientY - drag.y) > 12) drag.moved = true;
    if (drag.moved) { T.yaw = drag.yaw - dx * .009; T.pitch = clamp(drag.pitch + (e.clientY - drag.y) * .005, .26, 1.05); }
    return true;
  };
  T.dragEnd = function (e) {
    if (!drag || e.pointerId !== drag.id) return false; const d = drag; drag = null;
    if (!d.moved) { if (e.type === 'pointerup') T.tap(d.x0, d.y0); } else { T.yaw = ((T.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; try { localStorage.setItem('glimmer2-yaw', T.yaw.toFixed(3)); localStorage.setItem('glimmer2-pitch', T.pitch.toFixed(3)); } catch (err) {} }
    return true;
  };
  T.set = function (v) { T.on = !!v && T.ok; glc.style.display = T.on ? 'block' : 'none'; try { localStorage.setItem('glimmer2-view', v ? 'tp' : 'top'); } catch (e) {} if (window.groundDirty) groundDirty(); };
  glc.style.display = T.on ? 'block' : 'none';
  return T;
})();
