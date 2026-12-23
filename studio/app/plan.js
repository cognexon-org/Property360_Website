// Measured plan. Room outlines are wall centre-lines in metres. x = right, z = down the page.
export const H=3.0, T_IN=.06, T_OUT=.16;
export const ROOMS=[
 {id:'living',name:'Living and dining',short:'Living',poly:[[0,0],[5.8,0],[5.8,4.4],[3.2,4.4],[3.2,6.9],[0,6.9]],view:[2.9,2.2]},
 {id:'kitchen',name:'Kitchen',short:'Kitchen',poly:[[3.2,4.4],[5.8,4.4],[5.8,6.9],[3.2,6.9]]},
 {id:'hall',name:'Hall and passage',short:'Hall',poly:[[5.8,0],[6.9,0],[6.9,4.6],[11.6,4.6],[11.6,5.7],[5.8,5.7]],view:[6.35,3.2]},
 {id:'master',name:'Master bedroom',short:'Master',poly:[[6.9,0],[11.6,0],[11.6,4.6],[6.9,4.6]]},
 {id:'bed2',name:'Bedroom 2',short:'Bedroom 2',poly:[[5.8,5.7],[8.7,5.7],[8.7,8.6],[5.8,8.6]]},
 {id:'bath',name:'Bathroom',short:'Bath',poly:[[8.7,5.7],[10.6,5.7],[10.6,8.0],[8.7,8.0]]}
];
// a,b = the two ends on the wall line. swing = room the leaf opens into, hinge 0|1 = which end.
export const OPENINGS=[
 {k:'win',a:[1.8,0],b:[4.2,0],sill:.85,h:1.9},{k:'win',a:[0,.3],b:[0,1.9],sill:.5,h:2.2},
 {k:'main',a:[0,2.7],b:[0,3.7],sill:0,h:2.1},{k:'open',a:[5.8,1.7],b:[5.8,2.7],sill:0,h:2.4},
 {k:'open',a:[3.4,4.4],b:[4.3,4.4],sill:0,h:2.4},{k:'win',a:[3.8,6.9],b:[5.0,6.9],sill:1.2,h:1.2},
 {k:'door',a:[6.9,1.8],b:[6.9,2.75],sill:0,h:2.1,swing:'master',hinge:0},
 {k:'win',a:[8.4,0],b:[10.4,0],sill:.6,h:2.2},{k:'win',a:[11.6,1.4],b:[11.6,3.0],sill:.6,h:2.2},
 {k:'door',a:[6.75,5.7],b:[7.65,5.7],sill:0,h:2.1,swing:'bed2',hinge:0},
 {k:'win',a:[6.4,8.6],b:[7.8,8.6],sill:.7,h:2.0},
 {k:'door',a:[9.275,5.7],b:[10.025,5.7],sill:0,h:2.05,swing:'bath',hinge:1},
 {k:'win',a:[10.6,7.1],b:[10.6,7.7],sill:1.7,h:.7}
];
export const area=p=>{let a=0;p.forEach((v,i)=>{const q=p[(i+1)%p.length];a+=v[0]*q[1]-q[0]*v[1]});return Math.abs(a/2)};
export const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
export const roomAt=(x,z)=>ROOMS.find(r=>inPoly(x,z,r.poly));
export const roomById=id=>ROOMS.find(r=>r.id===id);
const near=(a,b)=>Math.abs(a-b)<1e-4;
/* One segment = one painted inner wall face. Shared walls get two, one per room. */
export const SEGS=[];
ROOMS.forEach(room=>{
  const P=room.poly,n=P.length;
  const nrm=i=>{const a=P[i],b=P[(i+1)%n],dx=Math.sign(b[0]-a[0]),dz=Math.sign(b[1]-a[1]);return[-dz,dx]}; // interior side for this winding
  room.inner=P.map((v,i)=>{const p=nrm((i+n-1)%n),q=nrm(i);return[v[0]+(p[0]+q[0])*T_IN,v[1]+(p[1]+q[1])*T_IN]});
  room.c=room.view||[P.reduce((s,p)=>s+p[0],0)/n,P.reduce((s,p)=>s+p[1],0)/n];
  room.bb=[Math.min(...room.inner.map(p=>p[0])),Math.min(...room.inner.map(p=>p[1])),Math.max(...room.inner.map(p=>p[0])),Math.max(...room.inner.map(p=>p[1]))];
  P.forEach((a,i)=>{const b=P[(i+1)%n],ax=near(a[1],b[1])?0:1,N=nrm(i),c=a[1-ax],s0=Math.min(a[ax],b[ax]),s1=Math.max(a[ax],b[ax]);
    const cuts=new Set([s0,s1]);ROOMS.forEach(o=>o!==room&&o.poly.forEach(v=>{if(near(v[1-ax],c)&&v[ax]>s0+1e-3&&v[ax]<s1-1e-3)cuts.add(v[ax])}));
    const C=[...cuts].sort((p,q)=>p-q);const inA=room.inner[i],inB=room.inner[(i+1)%n],lo=Math.min(inA[ax],inB[ax]),hi=Math.max(inA[ax],inB[ax]);
    for(let k=0;k<C.length-1;k++){const u0=C[k],u1=C[k+1],m=(u0+u1)/2,pt=ax?[c-N[0]*.02,m]:[m,c-N[1]*.02],other=ROOMS.find(o=>o!==room&&inPoly(pt[0],pt[1],o.poly));
      const ops=OPENINGS.filter(o=>near(o.a[1-ax],c)&&near(o.b[1-ax],c)&&Math.min(o.a[ax],o.b[ax])>=u0-1e-3&&Math.max(o.a[ax],o.b[ax])<=u1+1e-3).map(o=>({...o,s0:Math.min(o.a[ax],o.b[ax]),s1:Math.max(o.a[ax],o.b[ax])})).sort((p,q)=>p.s0-q.s0);
      SEGS.push({i:SEGS.length,room:room.id,ax,c,N,ext:!other,other:other?.id,s0:k?u0:lo,s1:k<C.length-2?u1:hi,o0:u0,o1:u1,ops});}
  });
});
// outer mitre on exterior corners
SEGS.forEach(s=>{if(!s.ext)return;const end=v=>SEGS.some(t=>t!==s&&t.ext&&t.ax!==s.ax&&t.room===s.room&&near(t.c,v)&&(near(t.o0,s.c)||near(t.o1,s.c)));
  const convex=(v,dir)=>{const p=s.ax?[s.c+s.N[0]*.02,v+dir*.02]:[v+dir*.02,s.c+s.N[1]*.02];return !roomAt(p[0],p[1])};
  if(end(s.o0))s.x0=s.o0+(convex(s.o0,-1)?-T_OUT:T_OUT);if(end(s.o1))s.x1=s.o1+(convex(s.o1,1)?T_OUT:-T_OUT);});
SEGS.forEach(s=>{s.x0??=s.o0;s.x1??=s.o1;s.inner=s.c+(s.ax?s.N[0]:s.N[1])*T_IN;s.outer=s.ext?s.c-(s.ax?s.N[0]:s.N[1])*T_OUT:s.c;
  s.paint=(s.s1-s.s0)*H-s.ops.reduce((a,o)=>a+(o.s1-o.s0)*o.h,0)});
SEGS.forEach(s=>s.twin=SEGS.filter(t=>t!==s&&t.ax===s.ax&&near(t.c,s.c)&&t.room===s.other&&Math.min(t.o1,s.o1)-Math.max(t.o0,s.o0)>.1).map(t=>t.i));
/* solids: axis-aligned boxes for shadows, light transport and walking */
export const SOLIDS=[];
SEGS.forEach(s=>{const p=Math.min(s.inner,s.outer),q=Math.max(s.inner,s.outer),lo=Math.min(s.s0,s.x0),hi=Math.max(s.s1,s.x1);
  const add=(u0,u1,y0,y1)=>{if(u1-u0<1e-3||y1-y0<1e-3)return;SOLIDS.push(s.ax?{x0:p,x1:q,z0:u0,z1:u1,y0,y1,seg:s.i}:{x0:u0,x1:u1,z0:p,z1:q,y0,y1,seg:s.i})};
  let c=lo;s.ops.forEach(o=>{add(c,o.s0,0,H);if(o.sill)add(o.s0,o.s1,0,o.sill);add(o.s0,o.s1,o.sill+o.h,H);if(o.k==='main')add(o.s0,o.s1,0,o.h);c=o.s1});add(c,hi,0,H)});
/* lightmap charts */
export const LM=256;export const CHARTS=[];
{let x=1,y=1,row=0;const pack=(w,h)=>{if(x+w+1>LM){x=1;y+=row+2;row=0}const r=[x,y];x+=w+2;row=Math.max(row,h);if(y+h>LM)console.warn('atlas full');return r};
 const L=[];ROOMS.forEach((r,ri)=>{const[w,d]=[r.bb[2]-r.bb[0],r.bb[3]-r.bb[1]];L.push({k:0,room:ri,w:Math.ceil(w/.1),h:Math.ceil(d/.1),W:w,D:d});L.push({k:1,room:ri,w:Math.ceil(w/.16),h:Math.ceil(d/.16),W:w,D:d})});
 SEGS.forEach(s=>{const w=s.s1-s.s0;L.push({k:2,seg:s.i,room:ROOMS.findIndex(r=>r.id===s.room),w:Math.max(2,Math.ceil(w/.14)),h:21,W:w,D:H})});
 L.sort((a,b)=>b.h-a.h);L.forEach(c=>{[c.x,c.y]=pack(c.w,c.h);CHARTS.push(c)});}
export const chartOf=(k,id)=>CHARTS.find(c=>k===2?c.k===2&&c.seg===id:c.k===k&&ROOMS[c.room].id===id);
export const PV={min:[-.1,.1,-.1],step:.4,n:[31,8,23]};
