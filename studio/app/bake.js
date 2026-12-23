// Light transport worker: sky portals + sun bounce + lamps, progressive radiosity on lightmap texels and an ambient-cube probe grid.
import {ROOMS,SEGS,SOLIDS,CHARTS,LM,PV,H,inPoly} from './plan.js';
import {skyL} from './sky.js';
const PI=Math.PI,CS=.5,GX=26,GZ=20,OX=-.6,OZ=-.6;
let nS,sx,sy,sz,hx,hy,hz,co,si,ar,ag,ab,seg,cells,mark,stamp=1;
let rnd;{let s=1234567;rnd=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
// texels
const texels=[];const chartGrid=CHARTS.map(c=>new Int32Array(c.w*c.h).fill(-1));
CHARTS.forEach((c,ci)=>{const R=ROOMS[c.room];for(let j=0;j<c.h;j++)for(let i=0;i<c.w;i++){const u=(i+.5)/c.w*c.W,v=(j+.5)/c.h*c.D;let p,n;
  if(c.k<2){p=[R.bb[0]+u,c.k?H-.004:.004,R.bb[1]+v];n=[0,c.k?-1:1,0];if(!inPoly(p[0],p[2],R.inner))continue}
  else{const s=SEGS[c.seg],a=s.s0+u;if(s.ops.some(o=>a>o.s0&&a<o.s1&&v>o.sill&&v<o.sill+o.h))continue;const q=s.inner+(s.ax?s.N[0]:s.N[1])*.004;p=s.ax?[q,v,a]:[a,v,q];n=[s.N[0],0,s.N[1]]}
  chartGrid[ci][j*c.w+i]=texels.length;texels.push({p,n,o:(c.y+j)*LM+c.x+i,ci})}});
const N=texels.length,TP=new Float32Array(N*3),TN=new Float32Array(N*3),TO=new Int32Array(N),TR=new Uint8Array(N);
texels.forEach((t,i)=>{TP.set(t.p,i*3);TN.set(t.n,i*3);TO[i]=t.o;TR[i]=CHARTS[t.ci].room});
const[px,py,pz]=PV.n,NP=px*py*pz;
let E=new Float32Array(N*3),EP=new Float32Array(NP*18),acc=new Float32Array(N*3),accP=new Float32Array(NP*18),Es=new Float32Array(N);
// room raster
const RR=.05,RW=Math.ceil(12/RR),RH=Math.ceil(9/RR),rr=new Int8Array(RW*RH).fill(-1);
for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){const x=(i+.5)*RR,z=(j+.5)*RR;rr[j*RW+i]=ROOMS.findIndex(r=>inPoly(x,z,r.poly))}
const rAt=(x,z)=>{const i=x/RR|0,j=z/RR|0;return x<0||z<0||i>=RW||j>=RH?-1:rr[j*RW+i]};
const fl=ROOMS.map((r,i)=>CHARTS.findIndex(c=>c.k===0&&c.room===i)),ce=ROOMS.map((r,i)=>CHARTS.findIndex(c=>c.k===1&&c.room===i)),wc=SEGS.map((s,i)=>CHARTS.findIndex(c=>c.k===2&&c.seg===i));
const pin=new Uint8Array(NP);for(let k=0;k<pz;k++)for(let i=0;i<px;i++){const x=PV.min[0]+i*PV.step,z=PV.min[2]+k*PV.step;const r=ROOMS.some(r=>inPoly(x,z,r.inner));for(let j=0;j<py;j++)pin[(k*py+j)*px+i]=r?1:0}
function build(job){
  const L=[];SOLIDS.forEach(s=>L.push([(s.x0+s.x1)/2,(s.y0+s.y1)/2,(s.z0+s.z1)/2,(s.x1-s.x0)/2,(s.y1-s.y0)/2,(s.z1-s.z0)/2,1,0,.7,.7,.7,s.seg]));
  job.items.forEach(b=>L.push([...b,-1]));nS=L.length;
  [sx,sy,sz,hx,hy,hz,co,si,ar,ag,ab]=Array.from({length:11},(_,k)=>Float32Array.from(L,l=>l[k]));seg=Int16Array.from(L,l=>l[11]);mark=new Int32Array(nS);
  cells=Array.from({length:GX*GZ},()=>[]);
  for(let i=0;i<nS;i++){const ex=Math.abs(co[i])*hx[i]+Math.abs(si[i])*hz[i],ez=Math.abs(si[i])*hx[i]+Math.abs(co[i])*hz[i];
    const a=Math.max(0,Math.floor((sx[i]-ex-OX)/CS)),b=Math.min(GX-1,Math.floor((sx[i]+ex-OX)/CS)),c=Math.max(0,Math.floor((sz[i]-ez-OZ)/CS)),d=Math.min(GZ-1,Math.floor((sz[i]+ez-OZ)/CS));
    for(let z=c;z<=d;z++)for(let x=a;x<=b;x++)cells[z*GX+x].push(i)}
}
let hT,hI,hA,hS; // hit t, index, axis, sign
function trace(ox,oy,oz,dx,dy,dz,tm,any){
  hT=tm;hI=-1;stamp++;
  let cx=Math.floor((ox-OX)/CS),cz=Math.floor((oz-OZ)/CS);const qx=dx>0?1:-1,qz=dz>0?1:-1,idx=1/(Math.abs(dx)<1e-9?1e-9:dx),idz=1/(Math.abs(dz)<1e-9?1e-9:dz);
  let tx=(OX+(cx+(qx>0?1:0))*CS-ox)*idx,tz=(OZ+(cz+(qz>0?1:0))*CS-oz)*idz;const ddx=CS*Math.abs(idx),ddz=CS*Math.abs(idz);let t0=0;
  for(;;){ if(cx<0||cz<0||cx>=GX||cz>=GZ)break;
    const c=cells[cz*GX+cx];
    for(let q=0;q<c.length;q++){const i=c[q];if(mark[i]===stamp)continue;mark[i]=stamp;
      const rx=ox-sx[i],ry=oy-sy[i],rz=oz-sz[i],C=co[i],S=si[i];
      let lx,lz,ex,ez;if(S===0&&C===1){lx=rx;lz=rz;ex=dx;ez=dz}else{lx=C*rx-S*rz;lz=S*rx+C*rz;ex=C*dx-S*dz;ez=S*dx+C*dz}
      let a=-1e9,b=1e9,ax=0;
      {const v=1/(ex===0?1e-12:ex),m=-lx*v,h=Math.abs(hx[i]*v);a=m-h;b=m+h}
      {const v=1/(dy===0?1e-12:dy),m=-ry*v,h=Math.abs(hy[i]*v),u=m-h,w=m+h;if(u>a){a=u;ax=1}if(w<b)b=w}
      {const v=1/(ez===0?1e-12:ez),m=-lz*v,h=Math.abs(hz[i]*v),u=m-h,w=m+h;if(u>a){a=u;ax=2}if(w<b)b=w}
      if(a>b||b<1e-4||a>=hT)continue;if(a<1e-4)a=1e-4;if(any){return true}
      hT=a;hI=i;hA=ax;hS=(ax===0?ex:ax===1?dy:ez)>0?-1:1}
    const te=Math.min(tx,tz);if(hT<te||te>tm)break;if(tx<tz){cx+=qx;tx+=ddx}else{cz+=qz;tz+=ddz}}
  return hI>=0}
let job,cur=0,ports,lights,LR=0,LG=0,LB=0;
const chartE=(ci,u,v,A)=>{const c=CHARTS[ci];const i=Math.min(c.w-1,Math.max(0,u/c.W*c.w|0)),j=Math.min(c.h-1,Math.max(0,v/c.D*c.h|0)),k=chartGrid[ci][j*c.w+i];if(k<0){LR=LG=LB=0;return}
  const s=Es[k];LR=A[0]/PI*(E[k*3]+s*job.sun[3]);LG=A[1]/PI*(E[k*3+1]+s*job.sun[4]);LB=A[2]/PI*(E[k*3+2]+s*job.sun[5])};
function radiance(ox,oy,oz,dx,dy,dz){ // reflected light coming back along a ray
  LR=LG=LB=0;let tp=1e9,pk=-1;if(dy<-1e-6){tp=-oy/dy;pk=0}else if(dy>1e-6){tp=(H-oy)/dy;pk=1}
  trace(ox,oy,oz,dx,dy,dz,Math.min(tp,30),false);
  if(hI<0){if(pk<0)return;const x=ox+dx*tp,z=oz+dz*tp,r=rAt(x,z);if(r<0)return;const R=ROOMS[r];chartE(pk?ce[r]:fl[r],x-R.bb[0],z-R.bb[1],pk?job.ceil:job.floor[r]);return}
  const x=ox+dx*hT,y=oy+dy*hT,z=oz+dz*hT,i=hI;
  if(seg[i]>=0){const s=SEGS[seg[i]];if(hA===1||(hA===0?1:0)!==s.ax||(hS>0?1:-1)!==(s.ax?s.N[0]:s.N[1])){const A=job.wall[seg[i]];probe(x-dx*.12,y-dy*.12,z-dz*.12,hA,hS,A[0],A[1],A[2]);return}
    chartE(wc[seg[i]],(s.ax?z:x)-s.s0,y,job.wall[seg[i]]);return}
  let nx=0,ny=0,nz=0;if(hA===1)ny=hS;else if(hA===0){nx=hS*co[i];nz=-hS*si[i]}else{nx=hS*si[i];nz=hS*co[i]}
  const ax=Math.abs(nx)>Math.abs(ny)?(Math.abs(nx)>Math.abs(nz)?0:2):(Math.abs(ny)>Math.abs(nz)?1:2),sg=(ax===0?nx:ax===1?ny:nz)>0?1:-1;
  probe(x+nx*.12,y+ny*.12,z+nz*.12,ax,sg,ar[i],ag[i],ab[i]);
  if(job.sun[1]>0){const d=nx*job.sun[0]+ny*job.sun[1]+nz*job.sun[2];if(d>0){const r=LR,g=LG,b=LB,q=ar[i],w=ag[i],e=ab[i];if(!sunBlocked(x+nx*.003,y+ny*.003,z+nz*.003)){LR=r+q/PI*d*job.sun[3];LG=g+w/PI*d*job.sun[4];LB=b+e/PI*d*job.sun[5]}else{LR=r;LG=g;LB=b}}}}
function probe(x,y,z,ax,sg,r,g,b){const i=Math.min(px-1,Math.max(0,Math.round((x-PV.min[0])/PV.step))),j=Math.min(py-1,Math.max(0,Math.round((y-PV.min[1])/PV.step))),k=Math.min(pz-1,Math.max(0,Math.round((z-PV.min[2])/PV.step))),o=((k*py+j)*px+i)*18+(ax*2+(sg>0?0:1))*3;LR=r/PI*EP[o];LG=g/PI*EP[o+1];LB=b/PI*EP[o+2]}
function sunBlocked(x,y,z){const[dx,dy,dz]=job.sun;const t=(H-y)/dy; // must leave through a window before reaching the roof
  if(trace(x,y,z,dx,dy,dz,Math.max(.01,t),true))return true;return rAt(x+dx*t,z+dz*t)>=0||t<0.02}
const skc=[0,0,0];
function* run(id){
  ports=[];SEGS.forEach(s=>s.ops.forEach(o=>{if(o.k==='win')ports.push({s,o,A:(o.s1-o.s0)*o.h,nx:-s.N[0],nz:-s.N[1],c:s.c})}));
  lights=job.lights;Es.fill(0);
  if(job.sun[1]>.01)for(let i=0;i<N;i++){const a=i*3,d=TN[a]*job.sun[0]+TN[a+1]*job.sun[1]+TN[a+2]*job.sun[2];if(d>0){let v=0;for(let q=0;q<2;q++)if(!sunBlocked(TP[a]+TN[a]*.004+(rnd()-.5)*.09*(1-Math.abs(TN[a])),TP[a+1]+(rnd()-.5)*.09*(1-Math.abs(TN[a+1])),TP[a+2]+(rnd()-.5)*.09*(1-Math.abs(TN[a+2]))))v+=.5;Es[i]=v*d}if(i%6000===5999)yield 0}
  let W=0;
  pj=pin.slice();for(let k=0;k<pz;k++)for(let i=0;i<px;i++){const x=PV.min[0]+i*PV.step,z=PV.min[2]+k*PV.step;for(const b of job.items){const dx=x-b[0],dz=z-b[2];if(Math.abs(b[6]*dx-b[7]*dz)<b[3]+.02&&Math.abs(b[7]*dx+b[6]*dz)<b[5]+.02)for(let j=0;j<py;j++){const y=PV.min[1]+j*PV.step;if(Math.abs(y-b[1])<b[4]+.02)pj[(k*py+j)*px+i]=0}}}
  for(let pass=0;pass<job.passes;pass++){
    if(pass===0||pass===1&&job.cold||pass===2&&job.cold){acc.fill(0);accP.fill(0);W=0}
    const G=job.cold&&pass<2?8:10;
    for(let i=0;i<N;i++){const a=i*3,ox=TP[a],oy=TP[a+1],oz=TP[a+2],nx=TN[a],ny=TN[a+1],nz=TN[a+2];let r=0,g=0,b=0;
      for(let q=0;q<G;q++){const u=(q+rnd())/G,ph=2*PI*rnd(),s=Math.sqrt(u),lx=s*Math.cos(ph),ly=s*Math.sin(ph),lz=Math.sqrt(1-u);
        let dx,dy,dz;if(ny!==0){dx=lx;dz=ly;dy=lz*ny}else if(nx!==0){dx=lz*nx;dy=lx;dz=ly}else{dz=lz*nz;dy=lx;dx=ly}
        radiance(ox,oy,oz,dx,dy,dz);const w=PI/G;r+=LR*w;g+=LG*w;b+=LB*w}
      direct(ox,oy,oz,nx,ny,nz,TR[i],null,2);acc[a]+=r+LR;acc[a+1]+=g+LG;acc[a+2]+=b+LB;
      if(i%1200===1199)yield 0}
    for(let k=0;k<pz;k++)for(let j=0;j<py;j++)for(let i=0;i<px;i++){const q=(k*py+j)*px+i;if(!pj[q])continue;const o=q*18,x=PV.min[0]+i*PV.step,y=PV.min[1]+j*PV.step,z=PV.min[2]+k*PV.step,M=24;
      for(let m=0;m<M;m++){const v=1-2*(m+rnd())/M,s=Math.sqrt(1-v*v),ph=2*PI*rnd(),dx=s*Math.cos(ph),dy=v,dz=s*Math.sin(ph);radiance(x,y,z,dx,dy,dz);const w=4*PI/M;add6(accP,o,dx,dy,dz,LR*w,LG*w,LB*w)}
      direct(x,y,z,0,0,0,Math.max(0,rAt(x,z)),o,2);if(q%500===499)yield 0}
    W++;for(let i=0;i<N*3;i++)E[i]=acc[i]/W;for(let i=0;i<NP*18;i++)EP[i]=accP[i]/W;
    if(pass<2||(pass&(pass+1))===0||pass===job.passes-1){post(id,pass+1);yield 1}
  }}
function add6(A,o,dx,dy,dz,r,g,b){let k=o+(dx>0?0:3),v=Math.abs(dx);A[k]+=r*v;A[k+1]+=g*v;A[k+2]+=b*v;k=o+(dy>0?6:9);v=Math.abs(dy);A[k]+=r*v;A[k+1]+=g*v;A[k+2]+=b*v;k=o+(dz>0?12:15);v=Math.abs(dz);A[k]+=r*v;A[k+1]+=g*v;A[k+2]+=b*v}
function direct(ox,oy,oz,nx,ny,nz,room,po,ns){let r=0,g=0,b=0;
  if(job.skyOn)for(let k=0;k<ports.length;k++){const p=ports[k],s=p.s,o=p.o;const side=((s.ax?ox:oz)-s.c)*(s.ax?s.N[0]:s.N[1]);if(side<=0)continue;
    for(let q=0;q<ns;q++){const u=o.s0+(q+rnd())/ns*(o.s1-o.s0),v=o.sill+rnd()*o.h,pc=s.c-(s.ax?s.N[0]:s.N[1])*.03;let dx=(s.ax?pc:u)-ox,dy=v-oy,dz=(s.ax?u:pc)-oz;const d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2);dx/=d;dy/=d;dz/=d;
      let cp=1;if(po===null){cp=nx*dx+ny*dy+nz*dz;if(cp<=0)continue}const cq=dx*p.nx+dz*p.nz;if(cq<=0)continue;let w=cp*cq*p.A/Math.max(d2,.02)/ns*.85;if(w<4e-4)continue;if(po!==null){if(w>.5)w=.5}else if(w>9)w=9;
      if(trace(ox,oy,oz,dx,dy,dz,d-.01,true))continue;skyL(job.sky,dx,dy,dz,skc);if(po===null){r+=skc[0]*w;g+=skc[1]*w;b+=skc[2]*w}else add6(accP,po,dx,dy,dz,skc[0]*w,skc[1]*w,skc[2]*w)}}
  const n=lights.length;if(n){let tot=0;for(let k=0;k<n;k++){const l=lights[k];let w=0;const dx=l[0]-ox,dy=l[1]-oy,dz=l[2]-oz,d2=dx*dx+dy*dy+dz*dz+.02;if(l[7]===room||d2<16){w=l[8]/d2;if(l[6]===1){const c=dy/Math.sqrt(d2);w*=c>0?Math.pow(c,1.6):0}if(po===null&&nx*dx+ny*dy+nz*dz<-.05)w=0;if(l[7]!==room)w*=.35}wt[k]=w;tot+=w}
    if(tot>1e-5){const K=2;for(let q=0;q<K;q++){let u=rnd()*tot,k=0;while(k<n-1&&(u-=wt[k])>0)k++;const l=lights[k],pr=wt[k]/tot;if(pr<=0)continue;const R=l[9];let dx=l[0]+(rnd()-.5)*2*R-ox,dy=l[1]+(l[6]===1?0:(rnd()-.5)*2*R)-oy,dz=l[2]+(rnd()-.5)*2*R-oz;const d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2);dx/=d;dy/=d;dz/=d;let w=1/Math.max(d2,.03)/pr/K;if(l[6]===1)w*=dy>0?Math.pow(dy,1.6):0;let cp=1;if(po===null){cp=nx*dx+ny*dy+nz*dz;if(cp<=0)continue;w*=cp}if(w<=0)continue;if(trace(ox,oy,oz,dx,dy,dz,d-.05,true))continue;
      if(po===null){r+=l[3]*w;g+=l[4]*w;b+=l[5]*w}else add6(accP,po,dx,dy,dz,l[3]*w,l[4]*w,l[5]*w)}}}
  LR=r;LG=g;LB=b}
let pj=pin;const wt=new Float32Array(128);
const f32=new Float32Array(1),i32=new Int32Array(f32.buffer);
const half=v=>{if(v<6e-8)return 0;if(v>60000)v=60000;f32[0]=v;const x=i32[0],e=(x>>23&255)-112;if(e<=0)return(((x&0x7fffff)|0x800000)>>(14-e))&1023;return e<<10|(x>>13&1023)};
function post(id,pass){
  const L=new Float32Array(LM*LM*3),V=new Uint8Array(LM*LM);for(let i=0;i<N;i++){const o=TO[i];V[o]=1;L[o*3]=E[i*3];L[o*3+1]=E[i*3+1];L[o*3+2]=E[i*3+2]}
  const S=new Float32Array(L);const rad=2;
  CHARTS.forEach(c=>{for(let j=0;j<c.h;j++)for(let i=0;i<c.w;i++){const o=(c.y+j)*LM+c.x+i;if(!V[o])continue;const y0=(L[o*3]+L[o*3+1]+L[o*3+2]);let r=0,g=0,b=0,w=0;for(let v=-rad;v<=rad;v++)for(let u=-rad;u<=rad;u++){const a=i+u,d=j+v;if(a<0||d<0||a>=c.w||d>=c.h)continue;const q=(c.y+d)*LM+c.x+a;if(!V[q])continue;const y1=L[q*3]+L[q*3+1]+L[q*3+2],df=(y1-y0)/(y0+y1+.02),k=Math.exp(-(u*u+v*v)/(rad*rad*1.1))*Math.exp(-df*df*(pass<8?5:9));r+=L[q*3]*k;g+=L[q*3+1]*k;b+=L[q*3+2]*k;w+=k}S[o*3]=r/w;S[o*3+1]=g/w;S[o*3+2]=b/w}});
  for(let it=0;it<4;it++){const V2=V.slice();CHARTS.forEach(c=>{for(let j=-1;j<=c.h;j++)for(let i=-1;i<=c.w;i++){const x=c.x+i,y=c.y+j,o=y*LM+x;if(V[o])continue;let r=0,g=0,b=0,w=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u,Y=y+v;if(X<c.x-1||Y<c.y-1||X>c.x+c.w||Y>c.y+c.h)continue;const q=Y*LM+X;if(V[q]){r+=S[q*3];g+=S[q*3+1];b+=S[q*3+2];w++}}if(w){S[o*3]=r/w;S[o*3+1]=g/w;S[o*3+2]=b/w;V2[o]=1}}});V.set(V2)}
  const lm=new Uint16Array(LM*LM*4);for(let i=0;i<LM*LM;i++){lm[i*4]=half(S[i*3]);lm[i*4+1]=half(S[i*3+1]);lm[i*4+2]=half(S[i*3+2]);lm[i*4+3]=15360}
  // probes: spread valid values into walls, then pack as six stacked slabs
  let P=EP.slice(),ok=pj.slice();for(let it=0;it<4;it++){const k2=ok.slice(),Q=P.slice();for(let k=0;k<pz;k++)for(let j=0;j<py;j++)for(let i=0;i<px;i++){const q=(k*py+j)*px+i;if(ok[q])continue;let w=0;const s=new Float32Array(18);for(const[u,v,y]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const a=i+u,c=k+v,b=j+y;if(a<0||c<0||b<0||a>=px||c>=pz||b>=py)continue;const m=(c*py+b)*px+a;if(ok[m]&&(!pin[q]||pin[m])){w++;for(let e=0;e<18;e++)s[e]+=P[m*18+e]}}if(w){for(let e=0;e<18;e++)Q[q*18+e]=s[e]/w;k2[q]=1}}P=Q;ok=k2}
  const pv=new Uint16Array(px*py*6*pz*4);for(let k=0;k<pz;k++)for(let f=0;f<6;f++)for(let j=0;j<py;j++)for(let i=0;i<px;i++){const o=((k*py*6+f*py+j)*px+i)*4,q=((k*py+j)*px+i)*18+f*3;pv[o]=half(P[q]);pv[o+1]=half(P[q+1]);pv[o+2]=half(P[q+2]);pv[o+3]=15360}
  const avg=ROOMS.map(()=>[0,0]);for(let i=0;i<N;i++){const c=CHARTS[texels[i].ci];const y=E[i*3]*.3+E[i*3+1]*.6+E[i*3+2]*.1+Es[i]*job.sun[4]*.35;avg[c.room][0]+=Math.log(y+.002);avg[c.room][1]++}
  self_post({id,pass,done:pass===job.passes,lm,pv,avg:avg.map(a=>Math.exp(a[0]/a[1]))},[lm.buffer,pv.buffer])}
let self_post,yielding;
export function start(out,sched){self_post=out;yielding=sched;return j=>{job=j;const id=++cur;build(j);const it=run(id);const step=()=>{if(id!==cur)return;const t=Date.now();let r;do{r=it.next()}while(!r.done&&r.value!==1&&Date.now()-t<(j.slice||60));if(!r.done)yielding(step)};step()}}
