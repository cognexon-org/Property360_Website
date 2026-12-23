// Shared sky model: used by the light worker, the window backdrop and the studio background.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function skyFor(alt){ // alt in degrees
  const day=ss(-1,22,alt),gold=ss(-7,2,alt)*(1-ss(8,30,alt)),night=1-ss(-9,1,alt);
  let zen=mix([.05,.09,.2],[.40,.57,.88],day),hor=mix([.16,.18,.28],[.98,1.02,1.05],day);
  hor=mix(hor,[1.15,.62,.32],gold*.75);zen=mix(zen,[.26,.30,.50],gold*.5);
  zen=mix(zen,[.006,.010,.024],night);hor=mix(hor,[.020,.028,.046],night);
  const gnd=mix(mix([.02,.022,.03],[.44,.41,.36],day),[.42,.30,.22],gold*.5*(1-night));
  const s=ss(-1.2,14,alt),col=mix([1,.46,.18],[1,.93,.83],ss(0,30,alt));
  return{zen,hor,gnd,sun:col.map(c=>c*s*6.5),day,night,gold}}
export function skyL(k,dx,dy,dz,o){if(dy<0){const t=Math.min(1,-dy*4);for(let i=0;i<3;i++)o[i]=k.hor[i]*.75*(1-t)+k.gnd[i]*t;return o}
  const t=Math.pow(dy,.55);let g=k.dir?Math.max(0,dx*k.dir[0]+dy*k.dir[1]+dz*k.dir[2]):0;g=g*g*g*g*g*g*.9;for(let i=0;i<3;i++)o[i]=k.hor[i]*(1-t)+k.zen[i]*t+k.sun[i]*g*.10;return o}
// Solar position for Bengaluru (12.97N, 77.59E, UTC+5:30). hour = local clock time, day = day of year. north = compass bearing of the plan's top edge.
export function sunPos(day,hour,north){const R=Math.PI/180,B=2*Math.PI*(day-81)/364,eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),dec=23.45*Math.sin(2*Math.PI*(284+day)/365)*R,lat=12.97*R;
  const st=hour+(4*(77.59-82.5)+eot)/60,ha=(st-12)*15*R,alt=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha));
  const az=Math.atan2(-Math.sin(ha)*Math.cos(dec),Math.sin(dec)*Math.cos(lat)-Math.cos(dec)*Math.sin(lat)*Math.cos(ha)); // from north, clockwise
  const b=az-north*R,c=Math.cos(alt);return{alt:alt/R,az:((az/R)+360)%360,dir:[Math.sin(b)*c,Math.sin(alt),-Math.cos(b)*c]}}
