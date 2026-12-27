// Water you can see in the air and under the surface: splash, drips and bubbles, all soft sprites.
// Each kind is one draw. Positions are worked out on the GPU from a seed per sprite and a few numbers.
import * as THREE from 'three';
import { sprites } from './paint';

function cloud(n: number, seed: number) {
  const g = new THREE.BufferGeometry();
  const s = new Float32Array(n * 4);
  let r = seed;
  const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n * 4; i++) s[i] = rnd();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('seed', new THREE.BufferAttribute(s, 4));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  return g;
}

// A thrown crown of water: each drop goes up and out and falls back. age is in seconds.
export function makeSplash(n = 150) {
  const mat = sprites(
    `varying float vA;varying float vK;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;if(d>1.)discard;
      float a=(1.-smoothstep(.35,1.,d))*vA*.95;vec3 c=mix(vec3(1.,1.,.985),vec3(.80,.94,.94),smoothstep(.3,1.,d+q.y*.6));gl_FragColor=vec4(c,a);}`,
    `attribute vec4 seed;uniform vec3 uO;uniform float uAge;uniform float uScale;uniform float uPow;varying float vA;varying float vK;
    void main(){float a=seed.x*6.2832;float sp=(.6+seed.y*1.9)*uPow;float up=(2.6+seed.z*4.6)*uPow;float t=uAge*(.8+seed.w*.4);
      vec3 p=uO+vec3(cos(a)*sp*t,up*t-11.*t*t,sin(a)*sp*t);
      vA=(uAge>0.&&p.y>-.05&&t<1.3)?1.:0.;vK=seed.y;
      vec4 mv=viewMatrix*vec4(p,1.);gl_PointSize=min(vA*(.05+seed.y*.08)*uPow*uScale/max(-mv.z,.05),34.);gl_Position=projectionMatrix*mv;}`,
    { uO: { value: new THREE.Vector3() }, uAge: { value: -1 }, uPow: { value: 1 } },
  );
  const pts = new THREE.Points(cloud(n, 7), mat);
  pts.frustumCulled = false;
  return { pts, mat };
}

// Bubbles rise from up to three places; how many come from each is its fourth number.
export function makeBubbles(n = 160) {
  const mat = sprites(
    `varying float vA;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;if(d>1.)discard;
      float ring=smoothstep(.55,.72,d)*(1.-smoothstep(.86,1.,d));float hi=1.-smoothstep(.0,.22,length(q-vec2(-.15,-.15)));
      gl_FragColor=vec4(vec3(.97,1.,1.),max(ring*.85,hi*.9)*vA);}`,
    `attribute vec4 seed;uniform vec4 uE0;uniform vec4 uE1;uniform vec4 uE2;uniform float uTime;uniform float uScale;varying float vA;
    void main(){float k=seed.x*3.;vec4 E=k<1.?uE0:k<2.?uE1:uE2;
      float life=1.3+seed.y*1.4;float ph=fract(uTime/life+seed.z);
      vec3 j=vec3(seed.w-.5,0.,fract(seed.w*7.31)-.5)*.55;
      vec3 p=E.xyz+j+vec3(sin(uTime*3.1+seed.z*20.)*.07*ph,ph*(2.+seed.y*1.6),cos(uTime*2.7+seed.y*20.)*.07*ph);
      vA=(fract(seed.y*13.7)<E.w&&p.y<-.04)?1.-smoothstep(.85,1.,ph):0.;
      vec4 mv=viewMatrix*vec4(p,1.);gl_PointSize=vA*(.035+seed.y*.06)*(.7+ph*.5)*uScale/max(-mv.z,.05);gl_Position=projectionMatrix*mv;}`,
    { uE0: { value: new THREE.Vector4(0, -9, 0, 0) }, uE1: { value: new THREE.Vector4(0, -9, 0, 0) }, uE2: { value: new THREE.Vector4(0, -9, 0, 0) } },
  );
  const pts = new THREE.Points(cloud(n, 11), mat);
  pts.frustumCulled = false;
  return { pts, mat };
}
