// The water, as a flat poster would paint it but moving as real water does.
// Caustics are computed: each point on the floor asks how strongly the wave surface above it gathers the sun.
// Used twice: once by scripts/paint.mjs for the still picture, once in the browser for the moving one.
const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
const N = 11;
const FRAG = `precision highp float;
varying vec2 v;
uniform vec2 size;      // pool, in units of the drawing
uniform vec4 par;       // parasol shadow: x, y, rx, ry
uniform vec4 bed;       // floating bed: x, y, turn, scale
uniform vec4 w[${N}];   // kx, ky, speed, strength
uniform float t, dark, steps;
uniform vec2 words;     // right and bottom edge of the lettering
uniform vec4 hush;      // box around the small sentence: light lines stay quiet there by day
uniform float tilt;     // 1 seen from straight above, more as the pool tips toward us
uniform sampler2D mask; // black where something painted stands in front of the water
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void surf(vec2 p,out vec2 g,out vec3 H){
  g=vec2(0.);H=vec3(0.);
  for(int i=0;i<${N};i++){vec4 q=w[i];float k=length(q.xy);vec2 n=q.xy/k;float a=dot(q.xy,p)+q.z*t;
    g+=n*(q.w/k)*cos(a);H-=vec3(n.x*n.x,n.y*n.y,n.x*n.y)*q.w*sin(a);}
}
void main(){
  float m=texture2D(mask,v).r;
  if(m<.01){gl_FragColor=vec4(0.);return;}
  vec2 p=v*size,g;vec3 H;
  vec2 q=vec2(p.x,p.y*tilt); // lay the waves flat when the pool tips toward us
  surf(q,g,H);
  vec2 f=p+g*vec2(.42,.30);  // where the eye lands on the floor
  vec2 fq=vec2(f.x,f.y*tilt),s=fq;
  for(int i=0;i<2;i++){surf(s,g,H);s=fq-g;}
  surf(s,g,H);
  float det=(1.+1.3*H.x)*(1.+1.3*H.y)-1.69*H.z*H.z;
  float light=1./(abs(det)+.13);
  float patch_=smoothstep(.62,1.02,light),line=smoothstep(1.5,2.2,light),core=smoothstep(3.,4.7,light);

  // floor, with the steps cut into the far end
  float run=steps<.5?(size.x-f.x):steps<1.5?(size.y-f.y):1e4; // 2: no steps
  float a1=1.-smoothstep(168.,171.,run),a2=1.-smoothstep(112.,115.,run),a3=1.-smoothstep(56.,59.,run);
  float rise=(a1+a2+a3)/3.;
  vec3 deep=mix(vec3(.408,.745,.808),vec3(.475,.796,.835),v.y);
  vec3 col=mix(deep,vec3(.69,.89,.885),rise*.95); // each tread a step lighter, so they read as steps
  col=mix(col,mix(vec3(.545,.835,.859),vec3(.745,.914,.902),rise),patch_*.62);
  float lip=(1.-smoothstep(1.5,4.,abs(run-170.)))+(1.-smoothstep(1.5,4.,abs(run-114.)))+(1.-smoothstep(1.5,4.,abs(run-58.)));
  col=mix(col,vec3(.93,.965,.925),min(lip,1.)*.72);

  // shade: the parasol, the right hand wall, the bed
  vec2 d=(f-par.xy)/par.zw;float ang=atan(d.y,d.x),r=length(d);
  float edge=.955+.045*abs(sin(ang*9.));
  float sh=1.-smoothstep(edge-.05,edge+.05,r);
  float wall=steps<1.5?1.-smoothstep(20.,34.,size.x-f.x+10.*sin(f.y*.02+t*.2)):0.;
  float top=1.-smoothstep(38.,62.,f.y);
  float cs=cos(bed.z),sn=sin(bed.z);vec2 b=f-bed.xy-vec2(-34.,40.)*(1.-dark);b.y*=tilt;b=vec2(b.x*cs+b.y*sn,-b.x*sn+b.y*cs)/bed.w; // flat on the floor, so it tips with the pool; after dark it sits right under the bed
  vec2 bb=abs(b)-vec2(30.,158.);float bs=1.-smoothstep(16.,52.,length(max(bb,0.))+min(max(bb.x,bb.y),0.));
  float shade=max(max(sh*.92,wall*.75),max(top*.62,bs*.9));
  vec3 cool=mix(vec3(.290,.608,.706),vec3(.345,.655,.737),patch_);
  col=mix(col,cool,shade*.86);
  vec2 hd=max(max(hush.xy-p,p-hush.zw),0.);float calm=(1.-smoothstep(0.,70.,length(hd)))*(1.-dark);
  line*=1.-.8*calm;core*=1.-.95*calm;
  float sun=1.-shade*.8;
  col=mix(col,vec3(.835,.953,.933),line*.80*sun);
  col=mix(col,vec3(1.,.984,.945),core*.90*sun);
  col=mix(col,vec3(.49,.79,.84),line*shade*.55);

  // after dark the pool is its own lamp
  vec2 lp=steps<.5?vec2(size.x*1.0,size.y*.30):vec2(size.x*.98,size.y*.90);
  float far=length((f-lp)/vec2(max(size.x,size.y)));
  vec2 wd=max(p-words,0.);float quiet=1.-smoothstep(0.,150.,length(wd)); // cream lettering needs dark water behind it
  float glow=exp(-far*far*5.2)*(1.-.72*quiet);
  vec3 nc=mix(vec3(.066,.255,.350),vec3(.255,.690,.730),glow);
  nc=mix(nc,nc*1.16+vec3(.0,.03,.03),patch_*.6+rise*.5);
  nc=mix(nc,mix(vec3(.14,.40,.48),vec3(.80,.97,.92),glow),line*(.42+.46*glow)*(1.-.5*quiet));
  nc=mix(nc,vec3(.93,1.,.93),core*glow*.8*(1.-quiet));
  nc=mix(nc,vec3(.07,.26,.36),bs*.55+top*.25);
  col=mix(col,nc,dark);

  // a little sky on the surface, then the tooth of the paper
  surf(q,g,H);
  float sky=smoothstep(26.,44.,dot(g,vec2(-.35,-.94)));
  col=mix(col,mix(vec3(.745,.914,.910),vec3(.16,.36,.46),dark),sky*mix(.34,.2,dark));
  vec2 cell=floor(p*1.5);
  col+=(h21(cell)-.5)*.026+(h21(floor(cell*.5)+7.)-.5)*.018;
  gl_FragColor=vec4(col*m,m);
}`;

// Starts compiling. Asking whether it worked would make the page wait, so build() does not ask.
export function build(gl) {
  gl.getExtension('KHR_parallel_shader_compile');
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  return prog;
}
// True once the driver has finished, where it can tell us without blocking.
export const built = (gl, prog) => { const ext = gl.getExtension('KHR_parallel_shader_compile'); return !ext || gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR); };
export function setup(gl, scene, prog = build(gl)) {
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const waves = [];
  for (let i = 0; i < N; i++) {
    const k = 0.0185 * 1.155 ** i, ang = i * 2.399 + 0.6;
    waves.push(Math.cos(ang) * k, Math.sin(ang) * k, Math.sqrt(k) * 2.9 * (i % 2 ? 1 : -1), 0.31 * (1 - Math.abs(i - 5) * 0.06));
  }
  gl.uniform4fv(u('w'), new Float32Array(waves));
  gl.uniform2f(u('size'), scene.pool[2], scene.pool[3]);
  gl.uniform4f(u('par'), ...scene.shade);
  gl.uniform1f(u('steps'), scene.steps);
  gl.uniform2f(u('words'), ...(scene.words ?? [-9e3, -9e3]));
  gl.uniform4f(u('hush'), ...(scene.hush ?? [9e3, 9e3, 9e3, 9e3]));
  gl.uniform1f(u('tilt'), scene.tilt ?? 1.45);
  const us = u('size');
  const ut = u('t'), ud = u('dark'), ub = u('bed');
  return {
    mask(from) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
      for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    },
    // A pool that changes shape: its size in units of the drawing.
    area(w, h) { gl.uniform2f(us, w, h); },
    draw(t, dark, [x, y, s, turn] = scene.float ?? [-9e3, -9e3, 1, 0]) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform1f(ut, t); gl.uniform1f(ud, dark); gl.uniform4f(ub, x, y, (turn * Math.PI) / 180, s);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
// The still picture is the water at this moment, so the moving one can start from the same frame.
export const T0 = 40;
