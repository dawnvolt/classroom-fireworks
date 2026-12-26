// Inclined comet mines on the quay. Sparks leave the head at different times,
// keep a small amount of its outward velocity, then descend behind it.
function rack(age,posts,count,spread,height,sweep,duration,color,mode=0){
 if(age<0||age>duration*1.55+Math.abs(sweep)+.49)return;
 const a=portrait?Math.round(posts*.57):posts;
 const n=p.gl?count:Math.min(5,count);
 for(let i=0;i<a;i++){
  const u=a===1?.5:i/(a-1),baseX=W*(.075+u*.85),base=H*.838;
  const offset=mode===1?u:mode===2?1-u:mode===3?1-abs(2*u-1):abs(2*u-1);
  let local=age-offset*sweep;
  if(local<0||local>duration*1.5+.43)continue;
  const heat=ease(local/.055)*ease((duration*.84-local)/.63);
  if(heat>0){
   p.dot(baseX,base-3,H*.071,color,heat*.35,2,H*.116);
   p.dot(baseX+local*12,base-H*.043,H*.12,color,.28*heat,3,H*.141);
   p.flare(baseX,base,H*.022,color,heat*1.33);water(baseX,color,heat*.84,H*.118,local,i)
  }
  for(let j=0;j<n;j++){
   const z=n>1?(j/(n-1)-.5)*2:0,seed=i*235.66+j*341.13+.631;
   const dt=local-Math.abs(z)*.121-.068*(.5+.5*sin(seed*19));
   const d=dt/duration;if(d<=0||d>=1.4)continue;
   const dx=H*height*spread*(z+.05*sin(seed))*(portrait?.6:1),dy=H*height*(1-.342*z*z)*(.966+.082*sin(seed*7.12));
   const t=Math.min(1,d),b=clamp(1-d*.92),v=ease((1.31-d)*1.85);
   const x1=s=>baseX+dx*(s*(1.35-.35*s)),y1=s=>base-dy*s*(1.87-.87*s);
   const x=x1(t),y=y1(t);
   if(d<1){
    p.dot(x,y,18*U,color,.51*v,2);p.dot(x,y,5.7*U,cream,1.73*v);
    if(j%3===1)p.flare(x,y,10*U,color,v)
   }
   let ox=x,oy=y;
   for(let q=1;q<=8;q++){
    let g=t-q*.101;if(g<0)g=0;
    const xx=x1(g),yy=y1(g),z=clamp(1-(d-g)*1.19);
    p.line(xx,yy,ox,oy,2.17*U,color,z*z*1.26);
    if(q<4)p.line(xx,yy,ox,oy,4.57*U,color,z*.19);
    ox=xx;oy=yy;if(!g)break
   }
   const c=p.gl?Math.floor(43*quality):14;
   for(let k=0;k<c;k++){
    const g=(seed+k*.618033)%1,lag=d-g;
    if(lag<0||lag>.94)continue;
    let px=x1(g)+lag*(sin(k*831+seed)*H*.017+dx*.08);
    let py=y1(g)+lag*H*(lag*.055-.025*(1-g)+cos(seed+k*2.41)*.012);
    if(py>=H*.845)continue;
    const amount=(1-lag)*(.87+.56*sin(seed+k*9+age*21));
    p.dot(px,py,U*(1.15+amount*.95),k%4?color:cream,amount)
   }
  }
 }
}
function waterfront(t,dt){
 if(t<0||t>showDuration)return;
 // Rising fan on the final digit, fountains on zero and another fan at the salute.
 rack(t-2.075,5,5,.56,.219,.23,.77,champagne,3);
 rack(t-2.91,7,7,.704,.277,.238,.778,light);
 rack(t-4.04,11,3,.619,.237,.965,.62,ice,1);
 rack(t-5.69,7,5,.79,.231,.577,.76,silver,2);
 rack(t-6.89,7,7,.58,.247,.594,.74,champagne,3);
 rack(t-8.34,11,3,.811,.202,.58,.616,ruby);
 rack(t-10.47,7,3,.51,.237,.45,.817,champagne);
 rack(t-12.116,9,3,.511,.21,.583,.721,ice,1);
 rack(t-13.644,7,7,.61,.34,.415,.892,champagne);
 rack(t-14.61,11,5,.698,.266,.511,.87,cream,3);
 rack(t-15.604,13,5,.68,.177,.745,.72,light);
 if(dt>=0){
  fountains(dt,false);fountains(dt-2.33,true);
  fountains(dt-7.68,true);fountains(dt-10.86,false);fountains(dt-13.043,true);
 }
}
