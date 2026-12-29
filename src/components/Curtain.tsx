'use client';

import * as React from 'react';
import { animate, useReducedMotion } from 'framer-motion';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

// Heavy cloth on a rail. Each half keeps its pleats as it draws, so the folds tighten and darken
// the way a real curtain does. "busy" is somebody's elbows pushing at it from the inside.
const FRAG = `precision highp float;
uniform vec2 uRes; uniform float uEdge,uOpen,uTime,uBusy,uDpr,uNight;
const float N=8.;
float h1(float n){return fract(sin(n*91.345+4.7)*47453.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float fold(float x,float y,float side,out float ao){
  float w=x*N+.20*sin(x*9.+1.3+side*2.)*pow(y,1.2)+.10*sin(y*3.1+x*14.+side)*y+.06*sin(x*31.+y*2.)*y;
  w+=.045*sin(uTime*.7+x*6.+side*3.)*y;
  float i=floor(w),f=w-i,o=h1(i+side*40.)-.5,a=.8+.4*h1(i*3.+side*17.);
  float g=clamp(f+o*.34*sin(3.14159*f)*y,0.,1.);
  float d=a*pow(sin(3.14159*g),.72+.25*(1.-y));
  ao=clamp(d,0.,1.);
  return (d+.17*sin(g*9.42478+o*12.)*clamp(y*1.5-.3,0.,1.))*(.55+.45*clamp(y*2.4,0.,1.));
}
float elbow(vec2 p){
  float t=uTime; vec2 a=vec2(.42+.10*sin(t*1.3),.46+.10*sin(t*.9+1.)),b=vec2(.60+.09*sin(t*1.1+2.),.62+.12*sin(t*1.7));
  float pa=max(0.,sin(t*1.9)),pb=max(0.,sin(t*1.5+2.2));
  return uBusy*(pa*exp(-dot((p-a)*vec2(9.,7.),(p-a)*vec2(9.,7.)))+pb*exp(-dot((p-b)*vec2(8.,7.),(p-b)*vec2(8.,7.))));
}
void main(){
  vec2 px=gl_FragCoord.xy; vec2 q=vec2(px.x/uRes.x,1.-px.y/uRes.y);
  float half_=mix(.512,uEdge,uOpen); float side=0.; float x=q.x/half_;
  if(x>1.){side=1.;x=(1.-q.x)/half_;} if(x>1.){gl_FragColor=vec4(0.);return;}
  float pw=half_*uRes.x/N, e=1./uRes.x, ey=2./uRes.y, dir=side<.5?1.:-1., ao,t;
  float z=fold(x,q.y,side,ao);
  float zx=(fold(x+e/half_,q.y,side,t)-z)*dir, zy=fold(x,q.y+ey,side,t)-z;
  float b=elbow(q),bx=elbow(q+vec2(e*3.,0.))-b,by=elbow(q+vec2(0.,ey))-b;
  float k=pw*.54*1.5;
  vec3 n=normalize(vec3(-(zx*k+bx*uRes.x*.035),-(zy*k*.5+by*uRes.y*.03),1.));
  vec3 l=normalize(vec3(-.62,-.38,.60)); float dif=clamp(dot(n,l),0.,1.);
  float A=.10+.90*pow(ao,.75);
  float fib=(h2(floor(vec2(x*uRes.x*half_/uDpr,px.y/(uDpr*2.5))))-.5)+(h2(floor(px/uDpr))-.5)*.5;
  vec3 c=vec3(.80,.155,.03)*(pow(dif,1.15)*vec3(1.75,1.55,1.4)*A+vec3(.20,.16,.20)*A)*(1.+.11*fib);
  c+=pow(clamp(1.-n.z,0.,1.),2.2)*vec3(.11,.05,.03)*A;
  c*=(1.03-.22*q.y)*mix(1.,.62,uNight);
  if(abs(q.y-.955)<.0014)c*=.62;
  c=pow(clamp(c/(1.+c*.16),0.,1.),vec3(1./2.05));
  float hem=1.-.010-.007*ao; float al=smoothstep(hem+.0015,hem-.0015,q.y);
  gl_FragColor=vec4(c*al,al);
}`;

interface CurtainProps {
  open: boolean;
  /** Someone is changing behind it. */
  busy?: boolean;
  night?: boolean;
  onSettled?: () => void;
  className?: string;
}

export function Curtain({ open, busy = false, night = false, onSettled, className }: CurtainProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const state = React.useRef({ open: open ? 1 : 0, busy: 0, night: night ? 1 : 0, draw: () => {} });
  const settled = React.useRef(onSettled);
  settled.current = onSettled;
  const [flat, setFlat] = React.useState(false);

  React.useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) { setFlat(true); return; }
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setFlat(true); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const loc = { res: u('uRes'), open: u('uOpen'), time: u('uTime'), busy: u('uBusy'), dpr: u('uDpr'), night: u('uNight'), edge: u('uEdge') };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const s = state.current;
    let raf = 0;
    let visible = true;
    const paint = (t: number) => {
      const w = Math.round(el.clientWidth * dpr), h = Math.round(el.clientHeight * dpr);
      if (!w || !h) return;
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(loc.res, w, h);
      gl.uniform1f(loc.open, s.open);
      gl.uniform1f(loc.time, t / 1000);
      gl.uniform1f(loc.busy, s.busy);
      gl.uniform1f(loc.dpr, dpr);
      gl.uniform1f(loc.edge, window.innerWidth < 640 ? 0.085 : 0.125);
      gl.uniform1f(loc.night, s.night);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // Moves only while somebody is behind it; otherwise it hangs still and costs nothing.
    const loop = (t: number) => { raf = 0; paint(t); if (s.busy > 0.01 && visible) raf = requestAnimationFrame(loop); };
    s.draw = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(s.draw);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; s.draw(); });
    io.observe(el);
    s.draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); s.draw = () => {}; };
  }, []);

  React.useEffect(() => {
    const s = state.current;
    const to = open ? 1 : 0;
    if (s.open === to) return;
    const a = animate(s.open, to, { duration: still ? 0 : open ? 1.25 : 0.85, ease: open ? [0.5, 0, 0.12, 1] : [0.45, 0, 0.2, 1], onUpdate: v => { s.open = v; s.draw(); }, onComplete: () => settled.current?.() });
    return () => a.stop();
  }, [open, still]);

  React.useEffect(() => {
    const s = state.current;
    const a = animate(s.busy, busy && !still ? 1 : 0, { duration: 0.6, onUpdate: v => { s.busy = v; s.draw(); } });
    return () => a.stop();
  }, [busy, still]);

  React.useEffect(() => { state.current.night = night ? 1 : 0; state.current.draw(); }, [night]);

  if (flat) {
    const cloth = 'absolute inset-y-0 bg-[repeating-linear-gradient(90deg,#5e1c06_0,#e4531b_14px,#ff7a3d_24px,#a8360d_38px)] transition-[width] duration-1000';
    return <div className={className} aria-hidden><div className={cloth} style={{ left: 0, width: open ? '12.5%' : '51%' }} /><div className={cloth} style={{ right: 0, width: open ? '12.5%' : '51%' }} /></div>;
  }
  return <canvas ref={canvas} className={className} aria-hidden />;
}
