import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {N8AOPass} from 'n8ao';
import {ROOMS,SEGS,SOLIDS,CHARTS,LM,PV,H,T_IN,T_OUT,chartOf,roomAt} from './plan.js';
import {buildAsset,CAT,worldUV} from './furniture.js';
import oak from '../tex/oak.webp';import walnut from '../tex/walnut.webp';import herringbone from '../tex/herringbone.webp';import marble from '../tex/marble.webp';import marble_top from '../tex/marble_top.webp';import terrazzo from '../tex/terrazzo.webp';import kota from '../tex/kota.webp';import microcement from '../tex/microcement.webp';import athangudi from '../tex/athangudi.webp';import veneer from '../tex/veneer.webp';import linen from '../tex/linen.webp';import boucle from '../tex/boucle.webp';
const SRC={oak,walnut,herringbone,marble,marble_top,terrazzo,kota,microcement,athangudi,veneer,linen,boucle};
export const FLOORS={oak:{n:'Oak planks',m:2.16,r:.5,b:1.6,a:[.46,.33,.2],rate:3200},herringbone:{n:'Oak herringbone',m:.96,r:.48,b:1.6,a:[.45,.32,.19],rate:4600},walnut:{n:'Walnut planks',m:2.16,r:.45,b:1.6,a:[.17,.10,.06],rate:4900},marble:{n:'White marble',m:2.4,r:.14,b:.35,a:[.8,.79,.76],rate:5400},terrazzo:{n:'Terrazzo',m:1.6,r:.24,b:.2,a:[.68,.65,.59],rate:3400},kota:{n:'Kota stone',m:2.4,r:.34,b:1,a:[.2,.23,.19],rate:1500},athangudi:{n:'Athangudi tile',m:1.0,r:.3,b:.7,a:[.45,.38,.29],rate:2800},microcement:{n:'Microcement',m:2.6,r:.55,b:.5,a:[.45,.43,.39],rate:2600}};
export const floorSrc=id=>SRC[id];
const U={tLM:{value:null},tPV:{value:null},uPVm:{value:new THREE.Vector3(...PV.min)},uPVn:{value:new THREE.Vector3(...PV.n)},uMode:{value:1},uSkyA:{value:new THREE.Color(1,1,1)},uGndA:{value:new THREE.Color(.5,.5,.5)},uBmin:{value:new THREE.Vector3()},uBmax:{value:new THREE.Vector3()},uBpos:{value:new THREE.Vector3()},uEref:{value:1},uWG:{value:1},uFlat:{value:.12},uSunK:{value:.8},uAvg:{value:.3}};
export const uniforms=U;
const GLSL_PARS=`
varying vec3 vWP;
#ifdef GI_LM
varying vec2 vLM;
#endif
uniform sampler2D tLM;uniform highp sampler3D tPV;uniform vec3 uPVm,uPVn,uSkyA,uGndA,uBmin,uBmax,uBpos;uniform float uMode,uEref,uFlat,uSunK,uAvg;
vec3 pvF(vec3 g,float f){float y=clamp(g.y,0.,uPVn.y-1.);return texture(tPV,vec3((g.x+.5)/uPVn.x,(f*uPVn.y+y+.5)/(uPVn.y*6.),(g.z+.5)/uPVn.z)).rgb;}
vec3 giProbe(vec3 p,vec3 n){vec3 g=(p+n*.16-uPVm)/${PV.step.toFixed(2)};vec3 q=n*n;return q.x*pvF(g,n.x>0.?0.:1.)+q.y*pvF(g,n.y>0.?2.:3.)+q.z*pvF(g,n.z>0.?4.:5.);}
vec3 giAt(vec3 n){
 if(uMode<.5)return mix(vec3(1.0),vec3(2.3),n.y*.5+.5)+vec3(.7)*max(0.,dot(n,normalize(vec3(-.5,.4,.7))));
#ifdef GI_EXT
 return mix(uGndA,uSkyA,n.y*.5+.5);
#elif defined(GI_LM)
 return texture2D(tLM,vLM).rgb;
#elif defined(GI_THIN)
 return giProbe(vWP,n)*.55+giProbe(vWP,-n)*.45;
#else
 return giProbe(vWP,n);
#endif
}
#ifdef USE_ENVMAP
vec3 giEnv(vec3 V,vec3 N,float r,vec3 E){vec3 R=reflect(-V,N);R=normalize(mix(R,N,r*r));R=inverseTransformDirection(R,viewMatrix);
 #ifndef GI_EXT
 if(uMode>.5&&all(greaterThan(vWP,uBmin-.05))&&all(lessThan(vWP,uBmax+.05))){vec3 a=(uBmax-vWP)/R,b=(uBmin-vWP)/R,m=max(a,b);float d=min(min(m.x,m.y),m.z);R=normalize(vWP+R*d-uBpos);}
 #endif
 vec3 c=textureCubeUV(envMap,R,max(r,.02)).rgb*envMapIntensity;
 float l=dot(E,vec3(.3,.6,.1));return uMode<.5?c:c*clamp(pow(l/uEref,.65),.08,1.7);}
#endif
`;
const MAPS=`
#ifdef GI_EXT
 reflectedLight.directDiffuse*=0.;reflectedLight.directSpecular*=0.;
#endif
#if defined( RE_IndirectDiffuse )
 vec3 giN=inverseTransformDirection(geometryNormal,viewMatrix);vec3 giE=giAt(giN);
#ifndef GI_EXT
 if(uMode>.5){giE*=pow(max(dot(giE,vec3(.3,.6,.1)),.002)/uAvg,-uFlat);reflectedLight.directDiffuse*=uSunK;}
#endif
 irradiance=giE;
 #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  radiance+=giEnv(geometryViewDir,geometryNormal,material.roughness,giE);
  #ifdef USE_CLEARCOAT
   clearcoatRadiance+=giEnv(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness,giE);
  #endif
 #endif
#endif`;
export function patch(m,kind='',rv=0){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vWP;\n${kind==='LM'?'attribute vec2 aLM;varying vec2 vLM;':''}`).replace('#include <project_vertex>',`#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;${kind==='LM'?'vLM=aLM;':''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <envmap_physical_pars_fragment>','#include <envmap_physical_pars_fragment>\n'+(kind?`#define GI_${kind}\n`:'')+GLSL_PARS).replace('#include <lights_fragment_maps>',MAPS).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n${rv?`#ifdef USE_MAP\nroughnessFactor=clamp(roughnessFactor+(.5-dot(sampledDiffuseColor.rgb,vec3(.33)))*${rv.toFixed(2)},.04,1.);\n#endif`:''}`)};
  m.customProgramCacheKey=()=>'gi'+kind+rv;return m}
/* ---------- textures ---------- */
const texCache=new Map();let onTex=()=>{};export const setOnTex=f=>onTex=f;
function img(name){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=SRC[name]})}
function heightNormal(im,size,str){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,size,size);const d=x.getImageData(0,0,size,size),s=d.data,h=new Float32Array(size*size);for(let i=0;i<h.length;i++)h[i]=(s[i*4]+s[i*4+1]+s[i*4+2])/765;
  const m=size-1;for(let j=0;j<size;j++)for(let i=0;i<size;i++){const dx=(h[j*size+((i+1)&m)]-h[j*size+((i-1)&m)])*str,dy=(h[((j+1)&m)*size+i]-h[((j-1)&m)*size+i])*str,l=1/Math.sqrt(dx*dx+dy*dy+1),o=(j*size+i)*4;s[o]=(-dx*l*.5+.5)*255;s[o+1]=(dy*l*.5+.5)*255;s[o+2]=(l*.5+.5)*255;s[o+3]=255}x.putImageData(d,0,0);return c}
export let aniso=8;export const setAniso=a=>aniso=a;
function tex(name,m,nstr,nsize=512){const k=name;if(texCache.has(k))return texCache.get(k);const mk=srgb=>{const t=new THREE.Texture();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/m,1/m);t.anisotropy=aniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};const r={map:mk(true),normalMap:mk(false)};
  const px=document.createElement('canvas');px.width=px.height=1;const g=px.getContext('2d');g.fillStyle='#bbb';g.fillRect(0,0,1,1);const pn=document.createElement('canvas');pn.width=pn.height=1;const q=pn.getContext('2d');q.fillStyle='rgb(128,128,255)';q.fillRect(0,0,1,1);r.map.image=px;r.normalMap.image=pn;r.map.needsUpdate=r.normalMap.needsUpdate=true;
  r.ready=img(name).then(i=>{r.map.dispose();r.map.image=i;r.map.needsUpdate=true;r.normalMap.dispose();r.normalMap.image=heightNormal(i,nsize,nstr);r.normalMap.needsUpdate=true;onTex()});texCache.set(k,r);return r}
export const texturesReady=()=>Promise.all([...texCache.values()].map(t=>t.ready));
let plasterN;function plaster(){if(plasterN)return plasterN;const n=256,h=new Float32Array(n*n);let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(const[k,a]of[[8,.9],[32,.5],[96,.35]]){const g=Array.from({length:k*k},r);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n*k,y=j/n*k,X=x|0,Y=y|0,u=x-X,v=y-Y,f=(a,b)=>g[(b%k)*k+a%k],uu=u*u*(3-2*u),vv=v*v*(3-2*v);h[j*n+i]+=a*((f(X,Y)*(1-uu)+f(X+1,Y)*uu)*(1-vv)+(f(X,Y+1)*(1-uu)+f(X+1,Y+1)*uu)*vv)}}
  const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const m=n-1,dx=(h[j*n+((i+1)&m)]-h[j*n+((i-1)&m)])*.9,dy=(h[((j+1)&m)*n+i]-h[((j-1)&m)*n+i])*.9,l=1/Math.hypot(dx,dy,1),o=(j*n+i)*4;d.data[o]=(-dx*l*.5+.5)*255;d.data[o+1]=(dy*l*.5+.5)*255;d.data[o+2]=(l*.5+.5)*255;d.data[o+3]=255}x.putImageData(d,0,0);plasterN=new THREE.CanvasTexture(c);plasterN.wrapS=plasterN.wrapT=THREE.RepeatWrapping;plasterN.repeat.set(1.1,1.1);plasterN.anisotropy=aniso;return plasterN}
/* ---------- printed things (all original) ---------- */
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;return t}
const grain=(x,w,h,a)=>{let s=9;for(let i=0;i<w*h/26;i++){s=(s*16807)%2147483647;const px=s%w,py=(s>>8)%h;x.fillStyle=`rgba(${s&1?255:0},${s&1?250:0},${s&1?240:0},${a})`;x.fillRect(px,py,2,2)}};
const ART=[(x,w,h)=>{x.fillStyle='#e9dfcd';x.fillRect(0,0,w,h);x.fillStyle='#c98f3c';x.beginPath();x.arc(w*.62,h*.30,w*.19,0,7);x.fill();const L=['#8d9b84','#5f7566','#3c5650','#223b38'];L.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h);const b=h*(.50+i*.115);for(let u=0;u<=40;u++){const t=u/40;x.lineTo(t*w,b+Math.sin(t*5+i*1.9)*h*.045+Math.sin(t*11+i*3)*h*.014)}x.lineTo(w,h);x.fill()});grain(x,w,h,.05)},
 (x,w,h)=>{x.fillStyle='#ece5d8';x.fillRect(0,0,w,h);const P=[['#9c4f36',.30,.36,.25,.15],['#24403c',.60,.55,.27,.21],['#d3a24f',.42,.72,.19,.12],['#b9b39f',.70,.25,.16,.11]];P.forEach(([c,a,b,r,q],i)=>{x.fillStyle=c;x.globalAlpha=.93;x.beginPath();x.ellipse(a*w,b*h,r*w,q*h*1.15,i*.7-.4,0,7);x.fill()});x.globalAlpha=1;x.strokeStyle='#24302d';x.lineWidth=w*.006;x.beginPath();x.moveTo(w*.12,h*.88);x.bezierCurveTo(w*.3,h*.2,w*.65,h*.95,w*.88,h*.1);x.stroke();grain(x,w,h,.05)},
 (x,w,h)=>{x.fillStyle='#dfe3dc';x.fillRect(0,0,w,h);x.strokeStyle='#2f4d48';x.lineCap='round';const br=(X,Y,a,L,d)=>{const x2=X+Math.sin(a)*L,y2=Y-Math.cos(a)*L;x.lineWidth=Math.max(1.5,w*.0035*d);x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo((X+x2)/2+L*.08,(Y+y2)/2,x2,y2);x.stroke();for(let k=0;k<7;k++){const t=.2+k*.12,px=X+(x2-X)*t,py=Y+(y2-Y)*t,s=k%2?1:-1;x.fillStyle=k%3?'#3f665c':'#7d9a86';x.beginPath();x.ellipse(px+s*w*.045*Math.cos(a),py+s*w*.045*Math.sin(a)-w*.02,w*.052,w*.019,a+s*.85-Math.PI/2+(s>0?.2:-.2),0,7);x.fill()}};br(w*.5,h*.94,-.05,h*.74,3);br(w*.5,h*.74,.62,h*.42,2);br(w*.49,h*.66,-.68,h*.40,2);grain(x,w,h,.04)},
 (x,w,h)=>{x.fillStyle='#b9543a';x.fillRect(0,0,w,h);const n=6,c=['#efe3cf','#e0a94e','#2c4642','#efe3cf'];const s=w/4;for(let j=0;j<Math.ceil(h/s);j++)for(let i=0;i<4;i++){const k=(i*3+j*5)%7;x.fillStyle=c[(i+j*2)%4];x.save();x.translate(i*s,j*s);x.beginPath();if(k<2){x.arc(0,0,s,0,Math.PI/2);x.lineTo(0,0)}else if(k<4){x.arc(s,s,s,Math.PI,Math.PI*1.5);x.lineTo(s,s)}else if(k<6){x.arc(s/2,s/2,s*.34,0,7)}else x.rect(0,0,s,s/2);x.fill();x.restore()}grain(x,w,h,.05)}];
const RUGS={plain:(x,w,h,c)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,250,240,.5)';for(const m of[.035,.05]){x.fillRect(0,h*m,w,h*.006);x.fillRect(0,h*(1-m),w,h*.006)}},
 stripe:(x,w,h,c)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const P=[[.06,.02,'#2b3f3b'],[.10,.05,'#efe6d6'],[.17,.008,'#a8482f'],[.21,.035,'#d29b45'],[.27,.008,'#2b3f3b']];for(const s of[0,1])P.forEach(([p,t,k])=>{x.fillStyle=k;x.fillRect((s?1-p-t:p)*w,0,t*w,h)});},
 kilim:(x,w,h,c)=>{x.fillStyle=c;x.fillRect(0,0,w,h);const n=8,m=5,a=w/n,b=h/m,K=['#efe6d6','#2b3f3b','#c98d3d'];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const X=(i+.5)*a,Y=(j+.5)*b;[[.47,0],[.33,1],[.19,2]].forEach(([r,k])=>{x.fillStyle=K[(k+i+j)%3];x.beginPath();const st=7;for(let q=0;q<=st;q++){x.lineTo(X+a*r*(q/st),Y-b*r*(1-Math.ceil(q)/st));x.lineTo(X+a*r*Math.min(1,(q+1)/st),Y-b*r*(1-q/st))}for(let q=st;q>=0;q--)x.lineTo(X+a*r*q/st,Y+b*r*(1-q/st));for(let q=0;q<=st;q++)x.lineTo(X-a*r*q/st,Y+b*r*(1-q/st));for(let q=st;q>=0;q--)x.lineTo(X-a*r*q/st,Y-b*r*(1-q/st));x.fill()})}}};
export const RUG_STYLES={plain:'Plain with border',stripe:'Banded',kilim:'Diamond kilim'};
export const ART_N=ART.length;
const weave=(x,w,h)=>{const im=x.getImageData(0,0,w,h),d=im.data;let s=3;for(let j=0;j<h;j++){const r=1+(((j*2654435761>>>0)%100)/100-.5)*.07;for(let i=0;i<w;i++){s=(s*16807)%2147483647;const k=((i>>1)+(j>>1)&1?.93:1.03)*r*(.97+(s%100)/1700),o=(j*w+i)*4;d[o]*=k;d[o+1]*=k;d[o+2]*=k}}x.putImageData(im,0,0)};
/* ---------- materials by slot ---------- */
const M=new Map();const P=(o,kind,rv)=>patch(new THREE.MeshPhysicalMaterial(o),kind,rv);
export const lampMats={shade:null,bulb:null,rattan:null,screen:null};
const FIX={brass:{c:'#b9965a',r:.28,m:1},black:{c:'#24262a',r:.45,m:.3},blackg:{c:'#0d0e10',r:.08,m:0},steel:{c:'#b9bcbd',r:.3,m:.95},steelD:{c:'#6d7173',r:.35,m:.9},cer:{c:'#eeece6',r:.16,cc:.5},cer2:{c:'#8a9a8c',r:.38,cc:.3},pot:{c:'#cfc4b2',r:.75},soil:{c:'#3a2c22',r:1},basket:{c:'#a88557',r:.9},frame:{c:'#33291f',r:.45},mat:{c:'#f3f0e8',r:.95},fringe:{c:'#e4dac6',r:1},pA:{c:'#b5573c',r:.7},pB:{c:'#2f4d48',r:.7},pC:{c:'#e0d6c2',r:.75},pD:{c:'#caa053',r:.7},fruit:{c:'#d98b2b',r:.45},fruit2:{c:'#c4632d',r:.45},tilew:{c:'#cfd3cb',r:.2}};
export function mat(slot,o={}){const c=o.c||'#ffffff',k=slot+c+(o.v||'');if(M.has(k))return M.get(k);let m;
  if(['fab','fab2','fab3','sheet'].includes(slot)){const b=o.v==='boucle',t=b?tex('boucle',.26,2.2,1024):tex('linen',.22,1.5,1024);m=P({color:c,map:t.map,normalMap:t.normalMap,normalScale:new THREE.Vector2(.55,.55),roughness:.95,sheen:.35,sheenRoughness:.6,sheenColor:new THREE.Color(c).lerp(new THREE.Color('#fff'),.5)});m.color.multiplyScalar(b?1.45:1.22)}
  else if(slot==='wood'){const t=tex('veneer',.95,1.1,1024);m=P({color:c,map:t.map,normalMap:t.normalMap,normalScale:new THREE.Vector2(.35,.35),roughness:.5},'',.35);m.color.multiplyScalar(2.1)}
  else if(slot==='cab')m=P({color:c,roughness:.42});
  else if(slot==='stone'){const t=tex('marble_top',1.5,.2,256);m=P({color:c,map:t.map,roughness:.16,clearcoat:.3,clearcoatRoughness:.08})}
  else if(slot==='glass')m=P({color:'#e8f3f0',roughness:.03,transparent:true,opacity:.13,depthWrite:false,envMapIntensity:1.6,side:THREE.DoubleSide});
  else if(slot==='mirror')m=P({color:'#eef1f0',roughness:.0,metalness:1});
  else if(slot==='screen'){m=P({color:'#0a0b0d',roughness:.12,clearcoat:1,clearcoatRoughness:.05})}
  else if(slot==='shade'){m=P({color:'#efe4d0',roughness:.9,side:THREE.DoubleSide,emissive:'#ffd2a0'},'THIN');lampMats.shade=m}
  else if(slot==='rattan'){const t=canvasTex(512,128,(x,w,h)=>{x.fillStyle='#b98d5a';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle=i%16?'rgba(80,50,25,.45)':'rgba(255,230,190,.35)';x.fillRect(i,0,3,h)}for(let j=0;j<h;j+=8){x.fillStyle='rgba(60,38,20,.38)';x.fillRect(0,j,w,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,5);m=P({color:'#e2c199',map:t,roughness:.85,side:THREE.DoubleSide,emissive:'#ff9d4a',emissiveMap:t},'THIN');lampMats.rattan=m}
  else if(slot==='bulb'){m=new THREE.MeshBasicMaterial({color:'#ffe9c8'});lampMats.bulb=m}
  else if(slot==='leaf'){m=P({color:'#52733f',roughness:.42,side:THREE.DoubleSide},'THIN')}
  else if(slot==='stem')m=P({color:'#6b6a45',roughness:.8});
  else if(slot==='drape'){const t=tex('linen',.22,1.5,1024);m=P({color:c,map:t.map,normalMap:t.normalMap,normalScale:new THREE.Vector2(.4,.4),roughness:1,side:THREE.DoubleSide},'THIN')}
  else if(slot==='sheer')m=P({color:'#fbf8f2',roughness:1,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide},'THIN');
  else if(slot==='rug'){const t=canvasTex(1024,720,(x,w,h)=>{RUGS[o.v||'plain'](x,w,h,c);weave(x,w,h)});m=P({map:t,roughness:1,normalMap:tex('linen',.22,1.5,1024).normalMap,normalScale:new THREE.Vector2(.5,.5),sheen:.2})}
  else if(slot.startsWith('art')){m=P({map:canvasTex(560,760,ART[+slot.slice(3)%ART.length]),roughness:.75})}
  else{const f=FIX[slot]||{c:'#ccc',r:.7};m=P({color:f.c,roughness:f.r,metalness:f.m||0,clearcoat:f.cc||0,clearcoatRoughness:.12})}
  M.set(k,m);return m}
const TEXMEAN={fab:.72,fab2:.72,fab3:.72,sheet:.72,drape:.72,wood:.8};
const lin=c=>{const q=new THREE.Color(c);return[q.r,q.g,q.b]};
export const albedo=(slot,f)=>{if(slot==='stone')return[.78,.77,.74];if(slot==='leaf')return[.09,.17,.06];const c=f[slot]||FIX[slot]?.c||'#bdb6aa',k=slot==='wood'?.75:TEXMEAN[slot]?.9:1;return lin(c).map(v=>Math.min(.85,v*k))};
/* ---------- furniture instance ---------- */
export const DEF={fab:'#d9cfbf',fab2:'#8c5a42',fab3:'#5e6f63',sheet:'#efece4',wood:'#a98560',cab:'#dcd8cc',stone:'#ffffff',drape:'#d8cdbb',rug:'#c9b79a'};
export function makeItem(it){const A=buildAsset(it.a,it.s||CAT[it.a].s,it.v),f={...DEF,...it.f},g=new THREE.Group();for(const slot in A.geo){const o={c:f[slot]};if(slot==='rug')o.v=it.v||'plain';if(slot==='fab'&&it.t==='boucle')o.v='boucle';if(FIX[slot]&&slot!=='cab')delete o.c;const m=new THREE.Mesh(A.geo[slot],mat(slot,o));m.castShadow=!['glass','sheer','bulb','rug','fringe','mirror','screen'].includes(slot);m.receiveShadow=slot!=='bulb';if(slot==='glass'||slot==='sheer')m.renderOrder=slot==='glass'?3:2;m.userData.id=it.id;g.add(m)}g.userData.id=it.id;return g}
/* ---------- the shell ---------- */
const quad=(o,a,b,c,d,uv,lm)=>{o.p.push(...a,...b,...c,...a,...c,...d);const Q=uv||[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,1,2,0,2,3]){o.u.push(...Q[i]);if(lm)o.l.push(...lm[i])}};
const geo=o=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));if(o.l.length)g.setAttribute('aLM',new THREE.Float32BufferAttribute(o.l,2));g.computeVertexNormals();return g};
const bag=()=>({p:[],u:[],l:[]});
export class Shell{
 constructor(scene){this.root=new THREE.Group();scene.add(this.root);this.walls=[];this.floors={};this.ceils=[];
  this.capM=new THREE.MeshBasicMaterial({color:'#26342f'});this.extM=P({color:'#dcdbd4',roughness:.9,normalMap:plaster()},'EXT');this.trim=P({color:'#efede7',roughness:.5});this.frameM=P({color:'#2d3331',roughness:.4,metalness:.4});this.doorM=mat('wood',{c:'#8a6a4c'});
  ROOMS.forEach(r=>{const mk=(k,poly)=>{const s=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ShapeGeometry(s),p=g.attributes.position,uv=g.attributes.uv,l=new Float32Array(p.count*2),c=chartOf(k,r.id);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);uv.setXY(i,x+.37*ROOMS.indexOf(r),-z);const u=THREE.MathUtils.clamp((x-r.bb[0])/c.W,0,1)*c.w,v=THREE.MathUtils.clamp((z-r.bb[1])/c.D,0,1)*c.h;l[i*2]=(c.x+u)/LM;l[i*2+1]=(c.y+v)/LM;p.setXYZ(i,x,k?H:0,z)}
     // ShapeGeometry winds for +z; in x/z that faces down, so flip floors
     if(!k){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}}g.setAttribute('aLM',new THREE.BufferAttribute(l,2));g.computeVertexNormals();return g};
    // doorway thresholds would stretch if the floor were one polygon clamped at the edge, so split: inner floor + centre-line apron
    const f=new THREE.Mesh(mk(0,r.inner),null);f.receiveShadow=true;f.userData={floor:r.id};this.root.add(f);const ap=new THREE.Mesh(mk(0,r.poly),null);ap.position.y=-.0015;ap.receiveShadow=true;ap.userData={floor:r.id};this.root.add(ap);this.floors[r.id]=[f,ap];
    const c=new THREE.Mesh(mk(1,r.inner),P({color:'#f4f2ec',roughness:.95},'LM'));c.userData={ceil:1};this.ceils.push(c);this.root.add(c)});
  SEGS.forEach(s=>this.walls.push(this.wall(s)));
  // roof and walls that only cast shadow, so sun enters through windows even when the roof is lifted off
  const g=[];SOLIDS.forEach(b=>{const y1=b.y1>=H?H+.1:b.y1,q=new THREE.BoxGeometry(b.x1-b.x0,y1-b.y0,b.z1-b.z0);q.translate((b.x0+b.x1)/2,(b.y0+y1)/2,(b.z0+b.z1)/2);g.push(q)});ROOMS.forEach(r=>{const xs=r.poly.map(p=>p[0]),zs=r.poly.map(p=>p[1]);const parts=r.id==='living'?[[0,0,5.8,4.4],[0,4.4,3.2,6.9]]:r.id==='hall'?[[5.8,0,6.9,5.7],[6.9,4.6,11.6,5.7]]:[[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]];parts.forEach(([a,b,c,d])=>{const q=new THREE.BoxGeometry(c-a+.3,.12,d-b+.3);q.translate((a+c)/2,H+.06,(b+d)/2);g.push(q)})});
  const sc=new THREE.Mesh(mergeGeometries(g),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,shadowSide:THREE.FrontSide}));sc.castShadow=true;sc.renderOrder=-10;sc.userData.nopick=1;this.root.add(sc);
  // slab
  const slabs=[];ROOMS.forEach(r=>{const parts=r.id==='living'?[[0,0,5.8,4.4],[0,4.4,3.2,6.9]]:r.id==='hall'?[[5.8,0,6.9,5.7],[6.9,4.6,11.6,5.7]]:[[r.poly[0][0],r.poly[0][1],r.poly[2][0],r.poly[2][1]]];parts.forEach(([a,b,c,d])=>{const q=new THREE.BoxGeometry(c-a+.32,.22,d-b+.32);q.translate((a+c)/2,-.115,(b+d)/2);slabs.push(q)})});
  this.slab=new THREE.Mesh(mergeGeometries(slabs),P({color:'#6f7a74',roughness:.95},'EXT'));this.slab.castShadow=true;this.slab.userData.nopick=1;this.root.add(this.slab);
 }
 wall(s){const g=new THREE.Group();g.userData={seg:s.i};const c=chartOf(2,s.i),n=s.ax?s.N[0]:s.N[1];
  const pt=(u,y,q)=>s.ax?[q,y,u]:[u,y,q];const inn=bag(),out=bag(),cap=bag(),rev=bag();
  // winding: flip so faces look toward the given normal sign
  const flip=(s.ax?-1:1)*n>0;
  const face=(o,u0,u1,y0,y1,q,fl,lm)=>{if(u1-u0<1e-4||y1-y0<1e-4)return;const A=pt(u0,y0,q),B=pt(u1,y0,q),C=pt(u1,y1,q),D=pt(u0,y1,q),uv=[[u0,y0],[u1,y0],[u1,y1],[u0,y1]];const L=lm&&uv.map(([u,y])=>[(c.x+(u-s.s0)/c.W*c.w)/LM,(c.y+y/H*c.h)/LM]);fl?quad(o,A,B,C,D,uv,L):quad(o,B,A,D,C,[uv[1],uv[0],uv[3],uv[2]],L&&[L[1],L[0],L[3],L[2]])};
  const strip=(o,u0,u1,q,fl,lm)=>{let k=u0;s.ops.forEach(p=>{face(o,k,p.s0,0,H,q,fl,lm);face(o,p.s0,p.s1,0,p.sill,q,fl,lm);face(o,p.s0,p.s1,p.sill+p.h,H,q,fl,lm);k=p.s1});face(o,k,u1,0,H,q,fl,lm)};
  strip(inn,s.s0,s.s1,s.inner,flip,true);if(s.ext)strip(out,s.x0,s.x1,s.outer,!flip);
  {const a=pt(s.s0,H,s.inner),b=pt(s.s1,H,s.inner),d=pt(s.x1,H,s.outer),e=pt(s.x0,H,s.outer);flip?quad(cap,a,b,d,e):quad(cap,b,a,e,d);
   for(const[u,x]of[[s.s0,s.x0],[s.s1,s.x1]]){const A=pt(u,0,s.inner),B=pt(x,0,s.outer),C=pt(x,H,s.outer),D=pt(u,H,s.inner);quad(cap,A,B,C,D);quad(cap,B,A,D,C)}}
  s.ops.forEach(p=>{const I=s.inner,O=s.outer,y0=p.sill,y1=p.sill+p.h;const qd=(a,b,c2,d)=>{quad(rev,a,b,c2,d,[[0,0],[.2,0],[.2,1],[0,1]]);};const both=(a,b,c2,d,ref)=>{const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).cross(new THREE.Vector3(...c2).sub(new THREE.Vector3(...a)));(v.dot(new THREE.Vector3(...ref))>0)?qd(a,b,c2,d):qd(b,a,d,c2)};
   const du=s.ax?[0,0,1]:[1,0,0];both(pt(p.s0,y0,I),pt(p.s0,y0,O),pt(p.s0,y1,O),pt(p.s0,y1,I),du);both(pt(p.s1,y0,I),pt(p.s1,y0,O),pt(p.s1,y1,O),pt(p.s1,y1,I),du.map(v=>-v));both(pt(p.s0,y1,I),pt(p.s1,y1,I),pt(p.s1,y1,O),pt(p.s0,y1,O),[0,-1,0]);if(y0)both(pt(p.s0,y0,I),pt(p.s1,y0,I),pt(p.s1,y0,O),pt(p.s0,y0,O),[0,1,0])});
  const m=P({color:'#ddd',roughness:.92,normalMap:plaster(),normalScale:new THREE.Vector2(.35,.35)},'LM');const rm=P({color:'#eee',roughness:.8});
  const im=new THREE.Mesh(geo(inn),m);im.receiveShadow=true;im.userData={wall:s.i};g.add(im);if(out.p.length){const e=new THREE.Mesh(geo(out),this.extM);e.receiveShadow=true;g.add(e)}g.add(new THREE.Mesh(geo(cap),this.capM));if(rev.p.length){const r=new THREE.Mesh(geo(rev),rm);r.receiveShadow=true;g.add(r)}
  const T=[],F=[],G=[],D=[],DH=[];const bx=(L,u0,u1,y0,y1,q0,q1)=>{const w=Math.abs(u1-u0),h=y1-y0,d=Math.abs(q1-q0);if(w<1e-3||h<1e-3)return;const b=s.ax?new THREE.BoxGeometry(d,h,w):new THREE.BoxGeometry(w,h,d);const p=pt((u0+u1)/2,(y0+y1)/2,(q0+q1)/2);b.translate(...p);L.push(worldUV(b,1))};
  let k=s.s0;s.ops.forEach(p=>{if(!p.sill){bx(T,k,p.s0-(p.k==='win'?0:.07),0,.09,s.inner,s.inner+n*.014);k=p.s1+.07}});bx(T,k,s.s1,0,.09,s.inner,s.inner+n*.014);
  s.ops.forEach(p=>{const y0=p.sill,y1=p.sill+p.h;
   if(p.k==='win'){const q0=s.c-n*.11,q1=s.c-n*.05,t=.045;bx(F,p.s0,p.s1,y0,y0+t,q0,q1);bx(F,p.s0,p.s1,y1-t,y1,q0,q1);bx(F,p.s0,p.s0+t,y0,y1,q0,q1);bx(F,p.s1-t,p.s1,y0,y1,q0,q1);const nn=Math.max(1,Math.round((p.s1-p.s0)/.8));for(let i=1;i<nn;i++){const u=p.s0+(p.s1-p.s0)*i/nn;bx(F,u-.018,u+.018,y0,y1,q0,q1)}bx(G,p.s0+t,p.s1-t,y0+t,y1-t,s.c-n*.082,s.c-n*.076);bx(T,p.s0-.05,p.s1+.05,y0-.03,y0,s.c-n*.04,s.inner+n*.05)}
   else{const a=s.inner,b=s.inner+n*.016;bx(T,p.s0-.07,p.s0,0,y1+.07,a,b);bx(T,p.s1,p.s1+.07,0,y1+.07,a,b);bx(T,p.s0,p.s1,y1,y1+.07,a,b);
    if(p.k==='main'){bx(D,p.s0+.01,p.s1-.01,.005,y1-.01,s.c-n*.02,s.c+n*.03);for(let i=1;i<6;i++){const u=p.s0+(p.s1-p.s0)*i/6;bx(F,u-.004,u+.004,.12,y1-.12,s.c+n*.03,s.c+n*.033)}bx(DH,p.s1-.10,p.s1-.075,.9,1.25,s.c+n*.03,s.c+n*.07)}
    if(p.k==='door'&&p.swing===s.room){const w=p.s1-p.s0-.03,u=p.hinge?p.s1-.02:p.s0+.02,q=s.inner+n*.02;const L=s.ax?new THREE.BoxGeometry(w,y1-.02,.04):new THREE.BoxGeometry(.04,y1-.02,w);const A=.10*(p.hinge?1:-1);const mid=q+n*w/2;const P0=pt(u,(y1-.02)/2+.008,mid);L.translate(...P0);D.push(worldUV(L,1));for(const e of[-1,1]){const h=new THREE.BoxGeometry(s.ax?.12:.03,.016,s.ax?.03:.12);h.translate(...pt(u+e*.045,1.02,q+n*(w-.11)));DH.push(worldUV(h))}}}});
  const add=(L,mm,cs)=>{if(!L.length)return;const x=new THREE.Mesh(mergeGeometries(L),mm);x.receiveShadow=true;x.castShadow=!!cs;if(mm===gl)x.renderOrder=4;g.add(x)};const gl=mat('glass');add(T,this.trim);add(F,this.frameM,true);add(G,gl);add(D,this.doorM,true);add(DH,mat('brass'));
  this.root.add(g);return{g,s,m,rm,h:1,to:1}}
 paint(state){SEGS.forEach(s=>{const r=state.rooms[s.room],c=r.walls?.[s.i]||r.wall,w=this.walls[s.i];w.m.color.set(c);w.rm.color.set(c)});ROOMS.forEach(r=>{const f=FLOORS[state.rooms[r.id].floor]?state.rooms[r.id].floor:'oak',d=FLOORS[f];if(!this['f_'+f]){const t=tex(f,d.m,d.b,1024);this['f_'+f]=P({map:t.map,normalMap:t.normalMap,normalScale:new THREE.Vector2(.5,.5),roughness:d.r},'LM',f==='marble'||f==='terrazzo'?.0:.3)}this.floors[r.id].forEach(m=>m.material=this['f_'+f])})}
}
/* ---------- outside world for the walkthrough ---------- */
export class World{constructor(scene){const c=document.createElement('canvas');c.width=4096;c.height=768;const x=c.getContext('2d');let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;const hz=330;
  for(let L=0;L<4;L++){const n=[150,110,70,34][L],sc=[.28,.45,.75,1.25][L];for(let i=0;i<n;i++){const w=(26+r()*62)*sc,X=r()*4096,h=(20+Math.pow(r(),2.2)*[150,170,190,150][L])*sc,base=hz+[10,34,92,200][L],top=base-h-[0,14,40,60][L]*.4;const tone=60+r()*130|0;for(const o of[0,-4096]){const X0=X+o;x.fillStyle=`rgb(${tone},0,${[215,150,80,20][L]})`;x.fillRect(X0,top,w,768-top);x.fillStyle=`rgb(${tone*.72|0},0,${[215,150,80,20][L]})`;x.fillRect(X0+w*.68,top,w*.32,768-top);if(r()>.5)x.fillRect(X0+w*.2,top-7*sc,w*.22,8*sc);const gx=7*sc+1.5,gy=9*sc+2;s=(s*31)%2147483647;if(gx>3)for(let v=top+5*sc;v<top+h+90*sc&&v<768;v+=gy)for(let u=X0+3*sc;u<X0+w-3*sc;u+=gx){const lit=r();x.fillStyle=`rgb(${tone*.55|0},${lit>.62?120+lit*135|0:0},${[215,150,80,20][L]})`;x.fillRect(u,v,gx*.55,gy*.5)}}}
   for(let i=0;i<[0,420,620,900][L];i++){const X=r()*4096,q=(5+r()*13)*sc,Y=hz+[0,52,130,270][L]+r()*[0,18,60,120][L];x.fillStyle=`rgb(${28+r()*46|0},1,${[215,150,80,20][L]})`;x.beginPath();x.ellipse(X,Y,q*1.5,q,0,0,7);x.fill()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;t.generateMipmaps=true;
  this.u={t:{value:t},zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},sun:{value:new THREE.Color()},dir:{value:new THREE.Vector3(0,1,0)},night:{value:0},gain:U.uWG,hz:{value:1-hz/768}};
  this.mesh=new THREE.Mesh(new THREE.SphereGeometry(150,64,40),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:this.u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D t;uniform vec3 zen,hor,sun,dir;uniform float night,hz,gain;
   void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(hor,zen,pow(max(y,0.),.55));float g=max(dot(n,dir),0.);c+=sun*(pow(g,7.)*.10+pow(g,900.)*6.);
   float a=atan(n.z,n.x)/6.2831853+.5;float v=hz+tan(asin(clamp(y,-.9,.9)))*.95;if(v>0.&&v<1.){vec2 uv=vec2(a,v);vec4 k=textureGrad(t,uv,vec2(dFdx(n.x)+dFdx(n.z),0.)*.16,vec2(0.,dFdy(v)));if(k.a>.01){float hz2=k.b;vec3 lit=(hor*.42+sun*.13*max(dir.y,0.)+zen*.12);vec3 col=mix(vec3(k.r)*vec3(1.05,.98,.9),vec3(.16,.26,.12)*(k.r*3.+.4),step(.001,k.g)*step(k.g,.02))*lit;col=mix(col,hor*.92,hz2*hz2*.92);col+=vec3(1.,.66,.34)*step(.3,k.g)*k.g*night*.10*(1.-hz2*.6);c=mix(c,col,k.a);}}
   else if(v<=0.)c=hor*.35;
   gl_FragColor=vec4(c*gain,1.);}`}));this.mesh.frustumCulled=false;this.mesh.renderOrder=-20;this.mesh.position.set(5,1.6,4);this.mesh.visible=false;this.mesh.userData.nopick=1;scene.add(this.mesh)}
 set(k){this.u.zen.value.setRGB(...k.zen);this.u.hor.value.setRGB(...k.hor);this.u.sun.value.setRGB(...k.sun);if(k.dir)this.u.dir.value.set(...k.dir);this.u.night.value=k.night}}
/* ---------- progressive accumulation + final grade ---------- */
class Accum extends Pass{constructor(){super();this.needsSwap=true;this.n=0;this.q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D a,b;uniform float k;void main(){vec4 c=texture2D(b,v);c.rgb=min(c.rgb,vec3(60.));gl_FragColor=mix(texture2D(a,v),c,k);}'}));}
 setSize(w,h){this.r?.forEach(t=>t.dispose());const o={type:THREE.FloatType,depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter};this.r=[new THREE.WebGLRenderTarget(w,h,o),new THREE.WebGLRenderTarget(w,h,o)];this.n=0}
 render(R,w,rd){const u=this.q.material.uniforms;u.a.value=this.r[0].texture;u.b.value=rd.texture;u.k.value=1/(this.n+1);R.setRenderTarget(this.r[1]);this.q.render(R);this.r.reverse();this.n++;u.a.value=u.b.value=this.r[0].texture;u.k.value=1;R.setRenderTarget(w);this.q.render(R)}}
class Grade extends Pass{constructor(){super();this.needsSwap=true;this.q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},ex:{value:1},wb:{value:new THREE.Color(1,1,1)},px:{value:new THREE.Vector2()},aa:{value:1},vg:{value:.0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D t;uniform float ex,aa,vg;uniform vec3 wb;uniform vec2 px;
 vec3 tm(vec3 c){float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o*.6;float p=max(c.r,max(c.g,c.b));const float s=.52;if(p<s)return c;float d=1.-s;float n=1.-d*d/(p+d-s);c*=n/p;float g=1.-1./(.05*(p-n)+1.);return mix(c,vec3(n),g);}
 vec3 grade(vec3 c){c=max(c*ex*wb,0.);c=tm(c);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.22);c=mix(vec3(dot(c,vec3(.25,.65,.10))),c,.93);return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
 float L(vec3 c){return dot(c,vec3(.3,.6,.1));}
 void main(){vec3 c=grade(texture2D(t,v).rgb);
 if(aa>.5){vec3 n=grade(texture2D(t,v+vec2(0.,px.y)).rgb),s=grade(texture2D(t,v-vec2(0.,px.y)).rgb),e=grade(texture2D(t,v+vec2(px.x,0.)).rgb),w=grade(texture2D(t,v-vec2(px.x,0.)).rgb);float lc=L(c),mn=min(lc,min(min(L(n),L(s)),min(L(e),L(w)))),mx=max(lc,max(max(L(n),L(s)),max(L(e),L(w))));if(mx-mn>max(.05,mx*.12)){vec2 d=vec2(-(L(n)-L(s)),(L(e)-L(w)));d/=max(max(abs(d.x),abs(d.y)),.001);c=.5*(grade(texture2D(t,v+d*px*.6).rgb)+grade(texture2D(t,v-d*px*.6).rgb));}}
 vec2 q=v-.5;c*=1.-vg*dot(q,q)*1.3;float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(r-.5)/255.,1.);}`}))}
 setSize(w,h){this.q.material.uniforms.px.value.set(1/w,1/h)}render(R,w,rd){this.q.material.uniforms.t.value=rd.texture;R.setRenderTarget(this.renderToScreen?null:w);this.q.render(R)}}
export class Pipeline{constructor(R,scene,cam){this.R=R;this.cam=cam;this.c=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}));this.ao=new N8AOPass(scene,cam,4,4);Object.assign(this.ao.configuration,{gammaCorrection:false,aoRadius:.55,distanceFalloff:.6,intensity:2.2,aoSamples:12,denoiseSamples:6,denoiseRadius:8,halfRes:false,transparencyAware:false,screenSpaceRadius:false});this.ao.configuration.color=new THREE.Color(0,0,0);this.acc=new Accum();this.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.22,.55,1);this.gr=new Grade();for(const p of[this.ao,this.acc,this.bloom,this.gr])this.c.addPass(p);this.ex=1}
 size(w,h,pr){this.c.setPixelRatio(pr);this.c.setSize(w,h);this.w=w*pr;this.h=h*pr}
 grade(ex,wb){this.gr.q.material.uniforms.ex.value=ex;this.gr.q.material.uniforms.wb.value.copy(wb);this.bloom.threshold=1.5/ex;this.bloom.strength=.055}
 // n = how many still frames so far; jitters the camera by less than a pixel so the image refines while nothing moves
 render(n,max){const h=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};const w=Math.round(this.w),H2=Math.round(this.h);if(n===0)this.acc.n=0;if(n>0)this.cam.setViewOffset(w,H2,h(n,2)-.5,h(n,3)-.5,w,H2);else this.cam.clearViewOffset();this.gr.q.material.uniforms.aa.value=n<3?1:0;this.c.render();this.cam.clearViewOffset()}}
