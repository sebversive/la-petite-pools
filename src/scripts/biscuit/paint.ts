// The paint: every surface in the Biscuit story is one of a few unlit materials.
// No scene lights, no shadow mapping per frame, no fog, no bloom. Form is two tones from one fixed sun
// (light and shade, as the paintings do), static cast shadows come from a sun depth picture drawn once,
// and the moving things carry painted shadow shapes of their own.
import * as THREE from 'three';
import { day } from '../../art/palette.js';

// Upper right and a little behind, as in every painting: a shadow falls left and a little toward us,
// 0.9 of the height across and 0.2 toward the viewer (sun(h) in src/art/scenes.js).
export const SUN = new THREE.Vector3(0.9, 1, -0.2).normalize();
export const pal = day as Record<string, string>;
export const col = (hex: string) => new THREE.Color(hex);

// The pool, in feet: x east, z toward the camera that starts the story, water at y 0.
export const POOL = { x0: -8, z0: -5, w: 16, d: 10, deep: 4 };
// Units of the hero drawing to the foot, so the light in the water has the hero's grain.
const U = 70;

export const shared = {
  uTime: { value: 0 },
  uSun: { value: SUN },
  uCaus: { value: null as THREE.Texture | null },
  uShadow: { value: null as THREE.Texture | null },
  uShadowMat: { value: new THREE.Matrix4() },
  uPool: { value: new THREE.Vector4(POOL.x0, POOL.z0, POOL.w, POOL.d) },
  uCam: { value: new THREE.Vector3() },
  uNear: { value: 0.25 },
  uHat: { value: new THREE.Vector4() },     // the hat over her face: its brim's centre, and how much it shades (0 off)
  uHatN: { value: new THREE.Vector3(0, 1, 0) }, // the way its crown points
};

const HASH = 'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
const CAUS = `uniform sampler2D uCaus;uniform vec4 uPool;
vec4 caus(vec2 xz){vec2 uv=clamp((xz-uPool.xy)/uPool.zw,.001,.999);return texture2D(uCaus,uv);}`;
// Static cast shadows from the once-drawn sun depth: four bilinear comparisons, a tent three texels wide, so
// the edge stays clean even right in front of the lens, then firmed up a little.
const SHADOW = `uniform sampler2D uShadow;uniform mat4 uShadowMat;
float shadow1(vec2 t,float z){
  float ts=1./2048.;vec2 g=t-.5;vec2 f=fract(g);vec2 b=(floor(g)+.5)*ts;
  float s00=step(texture2D(uShadow,b).r,z),s10=step(texture2D(uShadow,b+vec2(ts,0.)).r,z);
  float s01=step(texture2D(uShadow,b+vec2(0.,ts)).r,z),s11=step(texture2D(uShadow,b+vec2(ts)).r,z);
  return mix(mix(s00,s10,f.x),mix(s01,s11,f.x),f.y);
}
float shadowAt(vec3 w){
  vec4 s=uShadowMat*vec4(w,1.);vec3 c=s.xyz/s.w*.5+.5;
  if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 0.;
  vec2 t=c.xy*2048.;float z=c.z-.0009;
  float v=shadow1(t+vec2(-.5,-.5),z)+shadow1(t+vec2(.5,-.5),z)+shadow1(t+vec2(-.5,.5),z)+shadow1(t+vec2(.5,.5),z);
  return smoothstep(.18,.82,v*.25);
}`;

// Every painted thing. Per vertex: ca and cb are two colors (cb is the stripe or the speckle), look is
// x: stripe coordinate, y: kind, z: which shade family, w: painted-in darkness.
// Kinds: 0 plain, 1 stripes, 2 leaves with light speckle, 3 limestone pavers, 4 lawn, 5 pool tile.
const PAINT_V = `attribute vec3 ca;attribute vec3 cb;attribute vec4 look;
uniform vec3 uSun;
varying vec3 vA;varying vec3 vB;varying vec4 vL;varying float vLit;varying vec3 vW;varying vec3 vN;
void main(){
  vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;
  vN=normalize(mat3(modelMatrix)*normal);vLit=dot(vN,uSun);
  vA=ca;vB=cb;vL=look;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const PAINT_F = `uniform float uTime;uniform float uRecv;uniform float uWet;
varying vec3 vA;varying vec3 vB;varying vec4 vL;varying float vLit;varying vec3 vW;varying vec3 vN;
${HASH}
${CAUS}
${SHADOW}
float h31(vec3 p){return h21(p.xy+p.z*17.13);}
// The brim's soft shadow: follow the sun ray from this point up to the brim's plane; inside the brim, it is shaded.
uniform vec4 uHat;uniform vec3 uHatN;uniform vec3 uSun;
float hatShade(vec3 w){
  float dn=dot(uSun,uHatN);
  if(uHat.w<=0.||dn<.05)return 0.;
  float t=dot(uHat.xyz-w,uHatN)/dn;
  if(t<.01)return 0.;
  return (1.-smoothstep(.7,.92,length(w+uSun*t-uHat.xyz)))*uHat.w;
}
vec3 tintOf(float i){return i<.5?vec3(.78,.85,.93):i<1.5?vec3(.80,.69,.64):i<2.5?vec3(.66,.74,.80):vec3(1.);}
float square(float s){float w=max(fwidth(s),1e-4);return clamp((abs(fract(s)-.5)*2.-.5)/(w*2.)+.5,0.,1.);}
void main(){
  float kind=vL.y;vec3 a=vA,b=vB,base=a;
  if(kind>.5&&kind<1.5){base=mix(a,b,square(vL.x));}
  else if(kind>2.5&&kind<3.5){ // limestone pavers in running bond, each a little different
    float row=floor(vW.z/1.25);float x=vW.x+mod(row,2.)*1.2;float c=floor(x/2.4);
    float r=h21(vec2(c,row)+3.1);
    base=r<.34?a:r<.67?b:mix(a,vec3(1.,.99,.96),.45);
    vec2 e=vec2(abs(fract(x/2.4)-.5)*2.4,abs(fract(vW.z/1.25)-.5)*1.25);
    float j=max(smoothstep(1.165,1.185,e.x),smoothstep(.595,.612,e.y));
    base=mix(base,a*vec3(.91,.89,.86),j*.85);
  }
  else if(kind>3.5&&kind<4.5){base=mix(a,b,square(vW.x/5.)*.7);}
  vec3 tint=tintOf(vL.z);
  float lit=vLit;
  float edge=max(fwidth(lit)*1.2,.004);
  float L=clamp((lit+.2)/edge+.5,0.,1.); // faces turned a little from the sun still read lit, as in the paintings
  if(uRecv>.5&&kind<4.5)L*=1.-shadowAt(vW+vN*.06)*step(.05,lit); // faces turned from the sun are not shadowed by themselves
  L*=1.-hatShade(vW+vN*.01);
  vec3 c=mix(base*tint,base,L);
  if(kind>1.5&&kind<2.5){ // leaves: sunlit speckle on the lit side only
    vec3 q=vW*1.7;vec3 i=floor(q);vec3 f=fract(q)-.5;float r=h31(i);
    float d=length(f+vec3(r-.5,0.,0.)*.3);
    c=mix(c,b,step(r,.42)*(1.-smoothstep(.2,.26,d))*L);
  }
  if(vL.z>.5&&vL.z<1.5)c*=1.-uWet*.13; // wet fur reads a little darker, until he shakes it off
  if(kind>4.5&&kind<5.5){ // pool tile, under the water: caustic light, and the waterline band of blue tiles
    vec2 f=vW.xz+vN.xz*(-vW.y)*.8;
    float l=caus(f).r*6.;
    float patch_=smoothstep(.62,1.02,l),line=smoothstep(1.5,2.2,l),core=smoothstep(3.,4.7,l);
    float wallish=1.-abs(vN.y);
    c=mix(c,c*1.07+.03,patch_*.6);
    c=mix(c,vec3(.86,.97,.95),line*mix(.78,.55,wallish));
    c=mix(c,vec3(1.,.99,.95),core*.8);
    if(wallish>.5&&vW.y>-.5){
      float t=mod(floor(vL.x/.25)+floor(vW.y/.25),2.);
      vec3 tile=mix(vec3(.37,.60,.73),vec3(.98,.98,.95),t);
      c=mix(c,tile*mix(.9,1.,L),1.);
    }
  }else if(vW.y<0.&&vW.x>uPool.x&&vW.x<uPool.x+uPool.z&&vW.z>uPool.y&&vW.z<uPool.y+uPool.w){
    // anything in the water reads through it: tinted and rippled with light (the lawn round the pool is lower than the water, but dry)
    float l=caus(vW.xz+vec2(vW.y*.5,0.)).r*6.;
    c=mix(c,vec3(.45,.80,.84),.16);
    c=mix(c,vec3(.90,.99,.97),smoothstep(1.8,2.6,l)*.22);
  }
  c*=1.-vL.w*.22;
  c+=(h21(gl_FragCoord.xy)-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`;

export function paint(recv = true) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uRecv: { value: recv ? 1 : 0 }, uWet: { value: 0 } },
    vertexShader: PAINT_V,
    fragmentShader: PAINT_F,
  });
}

// The ink line around Biscuit, and only Biscuit: the back faces pushed out a little, in navy.
export function ink() {
  return new THREE.ShaderMaterial({
    uniforms: { uW: { value: 0.0032 }, uC: { value: col('#1D2A38') } },
    vertexShader: `uniform float uW;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);mv.xyz+=n*uW*max(-mv.z,.6);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}`,
    side: THREE.BackSide,
  });
}

// The light in the water, worked out once per frame into a small picture of the pool and read by the
// surface, the tile and anything under water. The same waves and the same curvature caustics as src/scripts/pool.js.
const N = 11;
const waves: number[] = [];
for (let i = 0; i < N; i++) {
  const k = 0.0185 * 1.155 ** i, ang = i * 2.399 + 0.6;
  waves.push(Math.cos(ang) * k, Math.sin(ang) * k, Math.sqrt(k) * 2.9 * (i % 2 ? 1 : -1), 0.31 * (1 - Math.abs(i - 5) * 0.06));
}
export function causticPass(renderer: THREE.WebGLRenderer) {
  const rt = new THREE.WebGLRenderTarget(512, 320, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });
  const mat = new THREE.ShaderMaterial({
    uniforms: { w: { value: Array.from({ length: N }, (_, i) => new THREE.Vector4(waves[i * 4], waves[i * 4 + 1], waves[i * 4 + 2], waves[i * 4 + 3])) }, t: { value: 40 }, size: { value: new THREE.Vector2(POOL.w * U, POOL.d * U) } },
    vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform vec4 w[${N}];uniform float t;uniform vec2 size;
void surf(vec2 p,out vec2 g,out vec3 H){g=vec2(0.);H=vec3(0.);
  for(int i=0;i<${N};i++){vec4 q=w[i];float k=length(q.xy);vec2 n=q.xy/k;float a=dot(q.xy,p)+q.z*t;
    g+=n*(q.w/k)*cos(a);H-=vec3(n.x*n.x,n.y*n.y,n.x*n.y)*q.w*sin(a);}}
void main(){
  vec2 p=v*size,g;vec3 H;
  vec2 s=p;for(int i=0;i<2;i++){surf(s,g,H);s=p-g;}
  surf(s,g,H);
  float det=(1.+1.3*H.x)*(1.+1.3*H.y)-1.69*H.z*H.z;
  float light=1./(abs(det)+.13);
  surf(p,g,H);
  gl_FragColor=vec4(clamp(light/6.,0.,1.),g/120.+.5,1.);
}`,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const sc = new THREE.Scene();
  sc.add(quad);
  const cam = new THREE.Camera();
  return {
    texture: rt.texture,
    draw(t: number) {
      mat.uniforms.t.value = t;
      renderer.setRenderTarget(rt);
      renderer.render(sc, cam);
      renderer.setRenderTarget(null);
    },
  };
}

// The water: from above, the hero's water (deep blue-green, lighter treads at the east steps, light lines,
// the parasol's shade where the sun throws it, the bed's shade on the floor); from below, bright and full of light.
export function waterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uBed: { value: new THREE.Vector4(0, 0, 0, 0) }, // x, z, turn, visible
      uBedSize: { value: new THREE.Vector2(1.05, 3.0) },
      uDog: { value: new THREE.Vector4(0, 0, 0, 0) }, // x, z, radius, strength
      uRing: { value: new THREE.Vector4(0, 0, 0, 0) }, // x, z, age, strength
      uRing2: { value: new THREE.Vector4(0, 0, 0, 0) },
    },
    vertexShader: `uniform float uTime;varying vec3 vW;
void main(){vec4 w=modelMatrix*vec4(position,1.);
  w.y+=.016*sin(w.x*1.7+uTime*1.3)+.012*sin(w.z*2.3-uTime*1.1)+.008*sin((w.x+w.z)*3.1+uTime*2.);
  vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float uTime;uniform vec3 uCam;uniform float uNear;uniform vec3 uSun;
uniform vec4 uBed;uniform vec2 uBedSize;uniform vec4 uDog;uniform vec4 uRing;uniform vec4 uRing2;
varying vec3 vW;
${HASH}
${CAUS}
${SHADOW}
float bedAt(vec2 p){ // the air bed's outline, softened
  vec2 d=p-uBed.xy;float c=cos(uBed.z),s=sin(uBed.z);d=vec2(d.x*c+d.y*s,-d.x*s+d.y*c);
  vec2 q=abs(d)-uBedSize+.35;return (1.-smoothstep(.3,.62,length(max(q,0.))+min(max(q.x,q.y),0.)))*uBed.w;
}
float ring(vec2 p,vec4 r){if(r.w<=0.)return 0.;float rad=.3+r.z*2.4;float d=abs(length(p-r.xy)-rad);return (1.-smoothstep(.02,.09+r.z*.05,d))*r.w*(1.-r.z);}
void main(){
  vec3 V=normalize(vW-uCam);
  float dn=length(vW-uCam)-uNear*1.02;float rim=1.-smoothstep(.0,.09,dn);float rimEdge=smoothstep(.07,.1,dn)*(1.-smoothstep(.1,.16,dn)); // the waterline where it crosses the lens
  vec2 g=(caus(vW.xz).gb-.5)*120.;
  if(gl_FrontFacing){
    // where the eye lands on the floor, bent a little by the water
    float deep=4.;float run=(uPool.x+uPool.z)-vW.x;
    deep=run<1.?.75:run<2.?1.75:run<3.?2.75:deep;
    vec2 f=vW.xz+V.xz/max(-V.y,.3)*deep*.45+g*vec2(.42,.30)/70.;
    vec4 cs=caus(f);float light=cs.r*6.;
    float patch_=smoothstep(.62,1.02,light),line=smoothstep(1.5,2.2,light),core=smoothstep(3.,4.7,light);
    float fr=(uPool.x+uPool.z)-f.x;
    float a1=1.-smoothstep(2.97,3.03,fr),a2=1.-smoothstep(1.97,2.03,fr),a3=1.-smoothstep(.97,1.03,fr);
    float rise=(a1+a2+a3)/3.;
    vec3 deepC=mix(vec3(.408,.745,.808),vec3(.475,.796,.835),clamp((f.y-uPool.y)/uPool.w,0.,1.));
    vec3 c=mix(deepC,vec3(.69,.89,.885),rise*.95);
    c=mix(c,mix(vec3(.545,.835,.859),vec3(.745,.914,.902),rise),patch_*.62);
    float lip=(1.-smoothstep(.02,.06,abs(fr-3.)))+(1.-smoothstep(.02,.06,abs(fr-2.)))+(1.-smoothstep(.02,.06,abs(fr-1.)));
    c=mix(c,vec3(.93,.965,.925),min(lip,1.)*.72);
    // shade: what the sun's picture says about the surface, the bed's shade on the floor, the dog's on the water
    vec2 back=vec2(.976,-.217)*deep*.6; // follow the bent sunlight back up to the surface
    float sh=max(shadowAt(vec3(f.x,0.,f.y)+vec3(back.x,0.,back.y)),shadowAt(vW+vec3(0.,.02,0.))*.85);
    float bs=bedAt(f+back);
    float ds=(1.-smoothstep(uDog.z*.7,uDog.z,length(vW.xz-uDog.xy)))*uDog.w;
    float shade=max(max(sh*.92,bs*.9),ds*.8);
    vec3 cool=mix(vec3(.290,.608,.706),vec3(.345,.655,.737),patch_);
    c=mix(c,cool,shade*.86);
    float sun=1.-shade*.8;
    c=mix(c,vec3(.835,.953,.933),line*.80*sun);
    c=mix(c,vec3(1.,.984,.945),core*.90*sun);
    c=mix(c,vec3(.49,.79,.84),line*shade*.55);
    float sky=smoothstep(26.,44.,dot(g,vec2(-.35,-.94)));
    c=mix(c,vec3(.745,.914,.910),sky*.34);
    float rg=max(ring(vW.xz,uRing),ring(vW.xz,uRing2));
    c=mix(c,vec3(.97,1.,.98),rg*.85);
    c=mix(c,vec3(.98,1.,.99),rim);c=mix(c,vec3(.24,.55,.65),rimEdge*.7);
    c+=(h21(gl_FragCoord.xy)-.5)*.022;
    gl_FragColor=vec4(c,1.);
  }else{
    // from below: the bright underside, the light lines running across it, darker toward the edges of sight
    float light=caus(vW.xz).r*6.;
    float line=smoothstep(1.4,2.2,light),core=smoothstep(2.8,4.4,light);
    vec3 c=mix(vec3(.62,.88,.89),vec3(.80,.95,.93),smoothstep(.15,.9,abs(V.y)));
    c=mix(c,vec3(.95,1.,.97),line*.7);
    c=mix(c,vec3(1.),core*.6);
    float rg=max(ring(vW.xz,uRing),ring(vW.xz,uRing2));
    c=mix(c,vec3(1.),rg*.6);
    c=mix(c,vec3(1.),rim);c=mix(c,vec3(.24,.55,.65),rimEdge*.7);
    c+=(h21(gl_FragCoord.xy)-.5)*.02;
    gl_FragColor=vec4(c,1.);
  }
}`,
    side: THREE.DoubleSide,
  });
}

// A painted shadow that moves: a soft-edged ellipse that darkens whatever it falls on by the same shade tone.
export function shadowDecal() {
  return new THREE.ShaderMaterial({
    uniforms: { uS: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uS;varying vec2 v;void main(){float r=length(v);float m=(1.-smoothstep(.72,1.,r))*uS;gl_FragColor=vec4(mix(vec3(1.),vec3(.78,.85,.93),m),1.);}`,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.DstColorFactor,
    blendDst: THREE.ZeroFactor,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}

// Soft sprites, for splash, drips and bubbles. Their own small shader; one draw for each kind.
export function sprites(frag: string, vert: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, ...uniforms, uScale: { value: 400 } },
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
  });
}
