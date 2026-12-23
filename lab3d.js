// 연구실 소개 3D 부품 모음: 로봇, 곡면 패널, 브래킷. style 'real' = 실물, 'twin' = 도면
import * as T from 'three';
import {mergeGeometries,mergeVertices} from './lib/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js';
export {T};
// 건국대 헤리티지 그린(#006F3E)이 기본, 주황은 힘·이상 표시에만
export const C={ink:'#0c2317',accent:'#006f3e',hot:'#ee5a12',lime:'#e1ef00',blue:'#1f6fb2',paper:'#ffffff',teal:'#06351f'};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)},ramp=(t,a,b)=>ease((t-a)/(b-a));
export const back=t=>{t=clamp(t);const c=1.7;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
export const res={value:new T.Vector2(1824,800)},lineW={value:1.7};
const REAL={body:['#00a05a',.42,.05],shell:['#b4beb7',.45,.05],tool:['#f0c419',.45,.05],dark:['#2a332e',.5,.3],steel:['#cbd3ce',.28,.85],alu:['#abb9b1',.4,.6],table:['#2c4a3b',.85,.1],white:['#c9d2cc',.5,.05],teal:['#2c7f57',.6,.1],cell:['#153f96',.35,.15],black:['#1b211e',.65,.1],nick:['#9ca5a0',.4,.6],tray:['#c98d05',.75,.02],glass:['#143326',.15,.4],paint:['#a4b1a9',.36,.15],lamp:['#fff6cf',.2,.1],pave:['#24493a',.95,0],steelgreen:['#1c5c40',.65,.15]};
const TWIN={body:'#bfe6d0',shell:'#ffffff',tool:'#fbeea6',dark:'#c0d0c7',steel:'#e5ede8',alu:'#edf3ef',table:'#f1f6f3',white:'#ffffff',teal:'#d0e6da',hot:'#ffc3a1',hit:'#ee5a12',cell:'#dbe8f7',black:'#b6c6bd',nick:'#ffffff',tray:'#edf3ef',glass:'#b8cdc1',paint:'#ffffff',lamp:'#fbeea6',pave:'#f1f6f3'};
const hullMat=new T.ShaderMaterial({side:T.BackSide,uniforms:{res,w:lineW,c:{value:new T.Color(C.ink)}},
 vertexShader:`attribute vec3 sn;uniform vec2 res;uniform float w;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalMatrix*sn;vec2 d=n.xy;float l=length(d);if(l>1e-4)d/=l;p.xy+=d*w*2.*p.w/res;gl_Position=p;}`,
 fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
export function smoothN(g){const p=g.attributes.position,n=g.attributes.normal,m=new Map(),k=i=>`${Math.round(p.getX(i)*500)},${Math.round(p.getY(i)*500)},${Math.round(p.getZ(i)*500)}`;
 for(let i=0;i<p.count;i++){const q=k(i),v=m.get(q)||m.set(q,V(0,0,0)).get(q);v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i)}
 const a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const v=m.get(k(i)).clone().normalize();a.set([v.x,v.y,v.z],i*3)}g.setAttribute('sn',new T.BufferAttribute(a,3));return g}
const mats={};
export function mat(style,c,o={}){const k=style+c+JSON.stringify(o);if(mats[k])return mats[k];
 if(style=='real'){const [q,r,m]=REAL[c]||[c,.5,.1];return mats[k]=new T.MeshStandardMaterial({color:q,roughness:r,metalness:m,envMapIntensity:.75,...o})}
 return mats[k]=new T.MeshLambertMaterial({color:TWIN[c]||c,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,...o})}
const edgeM=new T.LineBasicMaterial({color:C.ink});
export const lineMat=(c,o=1)=>new T.LineBasicMaterial({color:c,transparent:o<1,opacity:o});
// 기본 도형
export const cyl=(r,h,x=0,y=0,z=0,ax='y',r2=r,seg=28)=>{const g=new T.CylinderGeometry(r2,r,h,seg);if(ax=='z')g.rotateX(Math.PI/2);if(ax=='x')g.rotateZ(-Math.PI/2);return g.translate(x,y,z)};
export const box=(w,h,d,x=0,y=0,z=0,b=.05)=>(b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d)).translate(x,y,z);
export const caps=(r,l,x=0,y=0,z=0)=>new T.CapsuleGeometry(r,l,8,24).translate(x,y,z);
export function part(style,groups,{edge=28,shadow=true,mo}={}){const G=new T.Group();
 for(const c in groups){const gs=[].concat(groups[c]).map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);return g});
  const g=gs.length>1?mergeGeometries(gs):gs[0],m=new T.Mesh(g,mat(style,c,mo));G.add(m);m.userData.c=c;
  if(style=='real'){m.castShadow=shadow;m.receiveShadow=true}
  else{smoothN(g);const h=new T.Mesh(g,hullMat);h.userData.hull=1;G.add(h);if(edge)G.add(new T.LineSegments(new T.EdgesGeometry(g,edge),edgeM))}}
 return G}
// ── 6축 로봇 ───────────────────────────
export const R={h:1.62,a:3.35,b:3.05,t:1.35};
export function robot(style,tool='sensor'){const P=(g,o)=>part(style,g,o),root=new T.Group(),yaw=new T.Group(),sh=new T.Group(),el=new T.Group(),ro=new T.Group(),wr=new T.Group();
 root.add(P({dark:[cyl(.98,.22,0,.11,0),cyl(.74,.3,0,.36,0)]}),yaw);
 yaw.add(P({shell:[cyl(.62,.85,0,.92,0,'y',.56)],dark:cyl(.5,1.42,0,R.h,0,'z'),body:[cyl(.36,.1,0,R.h,.75,'z'),cyl(.36,.1,0,R.h,-.75,'z')]}));
 sh.position.y=R.h;yaw.add(sh);sh.add(P({shell:[caps(.36,R.a-.55,0,R.a/2,0)]}));
 el.position.y=R.a;sh.add(el);el.add(P({dark:cyl(.42,1.18,0,0,0,'z'),body:[cyl(.3,.08,0,0,.62,'z'),cyl(.3,.08,0,0,-.62,'z')],shell:[cyl(.31,R.b-1,0,(R.b-1)/2+.3,0,'y',.24)]}));
 el.add(ro);ro.add(P({dark:cyl(.235,.34,0,R.b-.55,0),shell:[box(.34,.62,.12,0,R.b-.1,.25),box(.34,.62,.12,0,R.b-.1,-.25)]}));
 wr.position.y=R.b;ro.add(wr);
 const spin=new T.Group();wr.add(P({dark:cyl(.2,.42,0,0,0,'z'),steel:[cyl(.17,.42,0,.3,0),cyl(.27,.09,0,.53,0)]}));
 if(tool=='nut'){wr.add(P({tool:[cyl(.25,.3,0,.7,0),box(.2,.3,.34,0,.72,.3,.05)],dark:cyl(.17,.08,0,.89,0)}),spin);spin.add(P({steel:[cyl(.07,.24,0,1.03,0),cyl(.135,.2,0,R.t-.1,0,'y',.135,12)],body:cyl(.142,.05,0,R.t-.16,0,'y',.142,12)}))}
 else wr.add(P({tool:box(.92,.5,.52,0,.84,0,.09),dark:[cyl(.13,.16,-.27,1.14,0),cyl(.13,.16,.27,1.14,0)],body:box(.94,.1,.54,0,.66,0,.02)}));
 const tip=new T.Object3D();tip.position.y=R.t;wr.add(tip);
 const o={root,yaw,sh,el,ro,wr,tip,spin,set(p,d){d=d.clone().normalize();const w=p.clone().addScaledVector(d,-R.t).sub(root.position),y=Math.atan2(-w.z,w.x),r=Math.hypot(w.x,w.z),h=w.y-R.h,D=Math.min(Math.hypot(r,h),R.a+R.b-.01);
  const t1=Math.atan2(r,h)-Math.acos(clamp((R.a**2+D**2-R.b**2)/(2*R.a*D),-1,1)),t2=Math.PI-Math.acos(clamp((R.a**2+R.b**2-D**2)/(2*R.a*R.b),-1,1));
  yaw.rotation.y=y;sh.rotation.z=-t1;el.rotation.z=-t2;
  const q=new T.Quaternion().setFromAxisAngle(V(0,1,0),y).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-t1-t2)).invert(),l=d.applyQuaternion(q);
  ro.rotation.y=Math.atan2(-l.z,l.x);wr.rotation.z=-Math.acos(clamp(l.y,-1,1));root.updateMatrixWorld(true)}};
 return o}
// ── 곡면 패널: 중심 PC, 4 x 2.8 ─────────
export const PC=V(3.4,1.05,0);
export const hz=(u,v)=>.62*Math.cos(.72*u)-.16*v*v*.9+.1*Math.sin(1.5*u+.6)*Math.cos(v);
export function surf(u,v){const e=1e-3,p=V(PC.x+u,PC.y+hz(u,v),PC.z+v),n=V(-(hz(u+e,v)-hz(u-e,v))/2/e,1,-(hz(u,v+e)-hz(u,v-e))/2/e).normalize();return{p,n}}
let plate;export const setPlate=p=>plate=p;
export function plateAt(u,v,k='w'){const x=clamp((u+2)/4)*40,y=clamp((v+1.4)/2.8)*28,i=Math.min(39,x|0),j=Math.min(27,y|0),a=x-i,b=y-j,q=plate[k],f=(i,j)=>q[j*41+i];return (f(i,j)*(1-a)+f(i+1,j)*a)*(1-b)+(f(i,j+1)*(1-a)+f(i+1,j+1)*a)*b}
export const JET=['#4a6fd0','#3f8ede','#39a9d6','#4fc9b4','#7fd069','#c9dc4b','#f6d23c','#f79a2b','#ec5325','#c21d1d'];
const jetTex=(()=>{const d=new Uint8Array(40);JET.forEach((c,i)=>{const n=parseInt(c.slice(1),16);d.set([n>>16,n>>8&255,n&255,255],i*4)});const t=new T.DataTexture(d,10,1);t.needsUpdate=true;return t})();
export const jet=s=>JET[Math.min(9,Math.max(0,s*10|0))];
export function contourMat(side=T.DoubleSide){return new T.ShaderMaterial({side,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,uniforms:{j:{value:jetTex},k:{value:1},mixv:{value:1},base:{value:new T.Color('#edf3ef').convertLinearToSRGB()},lx:{value:.35}},
 vertexShader:`attribute float s;varying float q;varying vec3 n;void main(){q=s;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D j;uniform float k,mixv,lx;uniform vec3 base;varying float q;varying vec3 n;void main(){vec3 c=texture2D(j,vec2(clamp(q*k,.02,.98),.5)).rgb;float l=abs(normalize(n).z);c=mix(base,c,mixv)*(1.-lx+lx*(.25+.75*l));gl_FragColor=vec4(c,1.);}`})}
export function panel(style,{contour=false,grid=false,nu=40,nv=28,th=.07}={}){const G=new T.Group(),g=new T.BufferGeometry(),top=new Float32Array((nu+1)*(nv+1)*3),s=new Float32Array((nu+1)*(nv+1)),ix=[];
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}
 g.setAttribute('position',new T.BufferAttribute(top,3));g.setAttribute('s',new T.BufferAttribute(s,1));g.setIndex(ix);
 const cm=contour?contourMat():mat(style,'alu',{side:T.DoubleSide}),m=new T.Mesh(g,cm);if(style=='real'){m.castShadow=m.receiveShadow=true}G.add(m);
 // 두께(테두리 띠)
 const rim=[];for(let i=0;i<=nu;i++)rim.push([i,0]);for(let j=1;j<=nv;j++)rim.push([nu,j]);for(let i=nu-1;i>=0;i--)rim.push([i,nv]);for(let j=nv-1;j>=0;j--)rim.push([0,j]);
 const rg=new T.BufferGeometry(),rp=new Float32Array(rim.length*6),ri=[];for(let i=0;i<rim.length-1;i++){const a=i*2;ri.push(a,a+1,a+2,a+2,a+1,a+3)}rg.setAttribute('position',new T.BufferAttribute(rp,3));rg.setIndex(ri);
 G.add(new T.Mesh(rg,style=='real'?mat('real','steel',{side:T.DoubleSide}):mat('twin','dark',{side:T.DoubleSide})));
 let lg,ln=[];if(style=='twin'){const seg=[];const st=grid?2:0;if(grid){for(let j=0;j<=nv;j+=st)for(let i=0;i<nu;i++)seg.push([i,j,i+1,j]);for(let i=0;i<=nu;i+=st)for(let j=0;j<nv;j++)seg.push([i,j,i,j+1])}ln=seg;
  lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array(Math.max(1,seg.length)*6),3));G.add(new T.LineSegments(lg,lineMat(C.ink,.55)));
  }
 const og=new T.BufferGeometry();og.setAttribute('position',new T.BufferAttribute(new Float32Array(rim.length*3),3));const og2=og.clone();if(style=='twin')G.add(new T.Line(og,edgeM),new T.Line(og2,edgeM));
 const o={G,m,cm,lines:G.children[2],set(amp=0,k=1){for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=-2+4*i/nu,v=-1.4+2.8*j/nv,q=j*(nu+1)+i,w=plate?plateAt(u,v)*amp:0,S=surf(u,v);top[q*3]=S.p.x-S.n.x*w;top[q*3+1]=S.p.y-S.n.y*w;top[q*3+2]=S.p.z-S.n.z*w;s[q]=plate?plateAt(u,v,'s')*k:0}
  g.attributes.position.needsUpdate=g.attributes.s.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  const at=(i,j,l=0)=>{const q=(j*(nu+1)+i)*3;return[top[q],top[q+1]+l,top[q+2]]};
  rim.forEach(([i,j],q)=>{const a=at(i,j),b=at(i,j,-th);rp.set(a,q*6);rp.set(b,q*6+3);if(style=='twin'){og.attributes.position.array.set(at(i,j,.004),q*3);og2.attributes.position.array.set(b,q*3)}});rg.attributes.position.needsUpdate=og.attributes.position.needsUpdate=og2.attributes.position.needsUpdate=true;rg.computeVertexNormals();rg.computeBoundingSphere();og.computeBoundingSphere();og2.computeBoundingSphere();
  if(ln.length){ln.forEach(([a,b,c,d],q)=>{lg.attributes.position.array.set(at(a,b,.006),q*6);lg.attributes.position.array.set(at(c,d,.006),q*6+3)});lg.attributes.position.needsUpdate=true;lg.computeBoundingSphere()}}};
 o.set();return o}
export function table(style){const x=PC.x,g={table:[box(4.5,.16,3.7,x,.62,0,.04)],dark:[]};for(const a of[-2,2])for(const b of[-1.6,1.6])g.dark.push(box(.18,.55,.18,x+a,.27,b,0));
 const st=[];for(const a of[-1.85,1.85])for(const b of[-1.2,1.2]){const h=surf(a,b).p.y-.7-.07;st.push(cyl(.09,h,x+a,.7+h/2,b))}g.steel=st;return part(style,g)}
// ── 브래킷(실제 FEM 결과) ───────────────
export function bracket(style,d,{contour=false,lines=false,depth=1.5,color='alu',scale=1}={}){const n=d.p.length/2,nt=d.t.length/3,z=depth/2,G=new T.Group(),pos=[],nor=[],src=[],sv=[];
 const add=(i,zz,N)=>{src.push([i,zz]);nor.push(...N)};
 for(let e=0;e<nt;e++){const[a,b,c]=[0,1,2].map(q=>d.t[e*3+q]);const cr=(d.p[b*2]-d.p[a*2])*(d.p[c*2+1]-d.p[a*2+1])-(d.p[b*2+1]-d.p[a*2+1])*(d.p[c*2]-d.p[a*2]),q=cr>0?[a,b,c]:[a,c,b];q.forEach(i=>add(i,z,[0,0,1]));[q[0],q[2],q[1]].forEach(i=>add(i,-z,[0,0,-1]))}
 // 옆면: 경계 절점 평균 법선
 const adj=new Map(),bn={};for(let e=0;e<nt;e++)for(let q=0;q<3;q++){const a=d.t[e*3+q],b=d.t[e*3+(q+1)%3],c=d.t[e*3+(q+2)%3];adj.set(a<b?a+','+b:b+','+a,c)}
 const eds=[];for(let i=0;i<d.b.length;i+=2){let a=d.b[i],b=d.b[i+1];const c=adj.get(a<b?a+','+b:b+','+a);const dx=d.p[b*2]-d.p[a*2],dy=d.p[b*2+1]-d.p[a*2+1];if(dx*(d.p[c*2+1]-d.p[a*2+1])-dy*(d.p[c*2]-d.p[a*2])<0)[a,b]=[b,a];const ex=d.p[b*2]-d.p[a*2],ey=d.p[b*2+1]-d.p[a*2+1],l=Math.hypot(ex,ey);eds.push([a,b,ey/l,-ex/l])}
 for(const[a,b,x,y]of eds)for(const i of[a,b])(bn[i]||=[]).push([x,y]);
 const nv=(i,x,y)=>{let sx=0,sy=0;for(const[p,q]of bn[i])if(p*x+q*y>.7){sx+=p;sy+=q}const l=Math.hypot(sx,sy);return[sx/l,sy/l,0]};
 for(const[a,b,x,y]of eds){const A=nv(a,x,y),B=nv(b,x,y);add(a,z,A);add(a,-z,A);add(b,z,B);add(b,z,B);add(a,-z,A);add(b,-z,B)}
 const g=new T.BufferGeometry(),P=new Float32Array(src.length*3),S=new Float32Array(src.length);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(nor),3));g.setAttribute('s',new T.BufferAttribute(S,1));
 const cm=contour?contourMat(T.FrontSide):mat(style,color),m=new T.Mesh(g,cm);G.add(m);if(style=='real')m.castShadow=m.receiveShadow=true;
 // 외곽선 + 요소선
 const L=[];const corner=i=>{const q=bn[i];return q.length>1&&q[0][0]*q[1][0]+q[0][1]*q[1][1]<.8};const oseg=[],mseg=[];for(const[a,b]of eds)oseg.push([a,z,b,z],[a,-z,b,-z]);for(const i in bn)if(corner(i))oseg.push([+i,z,+i,-z]);
 const seen=new Set();for(let e=0;e<nt;e++)for(let q=0;q<3;q++){const a=d.t[e*3+q],b=d.t[e*3+(q+1)%3],k=a<b?a+','+b:b+','+a;if(!seen.has(k)){seen.add(k);mseg.push([a,z,b,z],[a,-z,b,-z])}}for(const i in bn)mseg.push([+i,z,+i,-z]);
 const mk=(seg,mt)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array(seg.length*6),3));const l=new T.LineSegments(q,mt);G.add(l);L.push([q,seg]);return l};
 let ol,ml;if(style=='twin'||contour)ol=mk(oseg,edgeM);if(lines)ml=mk(mseg,lineMat(C.ink,.6));
 let hull;if(style=='twin'||contour){hull=new T.Mesh(g,hullMat);G.add(hull)}
 const smax=Math.max(...d.s);
 const o={G,m,cm,ol,ml,smax,pt:(i,amp,zz=z)=>V(d.p[i*2]+d.u[i*2]*amp,d.p[i*2+1]+d.u[i*2+1]*amp,zz),d,set(amp=0,k=1,ref=smax){src.forEach(([i,zz],q)=>{P[q*3]=d.p[i*2]+d.u[i*2]*amp;P[q*3+1]=d.p[i*2+1]+d.u[i*2+1]*amp;P[q*3+2]=zz;S[q]=Math.min(1,Math.pow(d.s[i]/ref*k,.62))});g.attributes.position.needsUpdate=g.attributes.s.needsUpdate=true;
  for(const[q,seg]of L){const a=q.attributes.position.array;seg.forEach(([i,zi,j,zj],e)=>{a[e*6]=d.p[i*2]+d.u[i*2]*amp;a[e*6+1]=d.p[i*2+1]+d.u[i*2+1]*amp;a[e*6+2]=zi*1.004;a[e*6+3]=d.p[j*2]+d.u[j*2]*amp;a[e*6+4]=d.p[j*2+1]+d.u[j*2+1]*amp;a[e*6+5]=zj*1.004});q.attributes.position.needsUpdate=true}}};
 o.set(0,0);smoothN(g);g.boundingSphere=new T.Sphere(V(3,2,0),14);for(const[q]of L)q.boundingSphere=g.boundingSphere;return o}
export function boltsWall(style){const G=part(style,{table:box(.5,7.5,3.2,-.27,3.05,0,.03)});const b=[];for(const y of[5,3.3])b.push(cyl(.36,.14,1,y,.8,'z'),cyl(.24,.22,1,y,.95,'z',.24,6));G.add(part(style,{dark:b}));return G}
// 화살표
export function arrow(color,len=1.4,r=.09,lit=true){const G=new T.Group(),m=lit?new T.MeshStandardMaterial({color,roughness:.5,emissive:color,emissiveIntensity:.35}):new T.MeshBasicMaterial({color});const s=new T.Mesh(new T.CylinderGeometry(r,r,1,16),m),h=new T.Mesh(new T.ConeGeometry(r*2.7,r*5.5,20),m);G.add(s,h);G.set=(from,dir,l)=>{G.visible=l>.02;const k=Math.min(1,l/(r*7));h.scale.setScalar(k);const L=Math.max(.001,l-r*5.5*k);s.scale.set(k,L,k);s.position.y=L/2;h.position.y=L+r*2.75*k;G.position.copy(from);G.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize())};return G}
let dot;const dotTex=()=>{if(dot)return dot;const n=64,d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){const x=(i%n)-31.5,y=(i/n|0)-31.5;d.set([255,255,255,Math.hypot(x,y)<30?255:0],i*4)}dot=new T.DataTexture(d,n,n);dot.needsUpdate=true;return dot};
export function cloud(pts,color,size=.06){const g=new T.BufferGeometry().setFromPoints(pts);return new T.Points(g,new T.PointsMaterial({color,size,map:dotTex(),alphaTest:.5,sizeAttenuation:true}))}
export function lights(scene,style,env){if(style=='real'){scene.environment=env;const k=new T.DirectionalLight('#fff2e2',2.6);k.position.set(5,11,7);k.castShadow=true;k.shadow.mapSize.set(1536,1536);const s=k.shadow.camera;s.left=-8;s.right=9;s.top=9;s.bottom=-6;s.far=32;k.shadow.bias=-.0006;k.shadow.normalBias=.03;k.target.position.set(2,1,0);scene.add(k,k.target);const r=new T.DirectionalLight('#a9f2cd',1.25);r.position.set(-6,5,-8);scene.add(r,new T.HemisphereLight('#d3eedd','#13281d',.6));
  const f=new T.Mesh(new T.CircleGeometry(26,48),new T.ShadowMaterial({opacity:.42}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;scene.add(f)}
 else{scene.add(new T.HemisphereLight('#ffffff','#bccdc3',2.5));const k=new T.DirectionalLight('#ffffff',1.15);k.position.set(5,9,7);scene.add(k)}}
export function floorLines(scene,style,cx=2,cz=0){const c=style=='real'?'#7fd6a6':'#8fb09f',mk=(r,a,b)=>{const q=[];for(let i=0;i<=48;i++){const t=a+(b-a)*i/48;q.push(V(cx+Math.cos(t)*r,.01,cz+Math.sin(t)*r))}return new T.Line(new T.BufferGeometry().setFromPoints(q),lineMat(c,style=='real'?.35:.6))};
 if(style=='real'){for(let i=0;i<10;i++)scene.add(mk(7.4,i*.6283,i*.6283+.4));scene.add(mk(5.2,0,6.2832))}
 else{const q=[];for(let i=-14;i<=14;i++)q.push(V(cx+i,0,cz-14),V(cx+i,0,cz+14),V(cx-14,0,cz+i),V(cx+14,0,cz+i));scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(q),lineMat('#bcd3c6',.55)))}}
// 스캔 경로: 0..1 → (u,v), 표면 위 거리 off
export function scanUV(t){const rows=5,x=clamp(t)*rows,i=Math.min(rows-1,x|0),f=x-i,s=i%2?-1:1,v=-1.1+2.2*(i+(f>.86?ease((f-.86)/.14):0))/rows;return[s*lerp(-1.65,1.65,ease(Math.min(1,f/.86)))*1,Math.min(v,1.1)]}
