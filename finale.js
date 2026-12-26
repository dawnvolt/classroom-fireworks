let streamers=[],flourish=-100;
// Two opposed waves of gold fountains running down the waterfront.
function fountains(age,short){
 if(age<0||age>4.8)return;
 let count=portrait?7:13;
 for(let index=0;index<count;index++){
  const t=index/(count-1),z=t*2-1,x=W*(.065+t*.87),y=H*.834;
  const v=age-.39*abs(z),span=short?.44:1.35;
  if(v<0||v>span+1.87)continue;
  const spread=short?.6:1;
  let intensity=ease(v/.13)*ease((span+.24-v)/.33),rise=H*spread*(.103+.04*cos(z*TAU*1.5));
  const main=Math.min(1,v/.27);
  if(intensity>0){
   p.dot(x,y-rise*.35,47*U,gold,intensity*.41,2,Math.max(12,rise*.93));
   p.flare(x,y,15*U,light,intensity);water(x,gold,.58*intensity,H*.073,v,index)
  }
  let n=Math.floor((short?35:66)*quality);
  for(let i=0;i<n;i++){
   let seed=i*76.761+index*13,at=(i+.5)*span/n,d=(v-at);
   if(d<0||d>1.02)continue;
   const speed=.5+.55*(.5+.5*sin(seed*47.32)),dx=(.25*sin(seed)+z*.19+(i%2?.19:-.19))*rise;
   const f=rise*speed,tt=d*1.16;
   const sy=d=>y-(3.67*d-3.27*d*d)*f,sx=d=>x+dx*d;
   let yy=sy(tt),xx=sx(tt),u=Math.max(0,tt-.121+.079*tt);
   let brightness=ease((1.04-tt)*2.65)*(.77+.22*sin(i+24*v));
   p.line(sx(u),sy(u),xx,yy,1.23*U,i%3?gold:white,.7*brightness);
   p.dot(xx,yy,2.5*U,i%3?light:white,brightness*1.5)
  }
 }
}
function trail(){
 if(hand||pressed){
  const last=streamers.at(-1),x=tx*W,y=ty*H;
  if(!last||Math.hypot(last.x-x,last.y-y)>2.15*U)streamers.push({x,y,t:now});
 }
 while(streamers.length&&now-streamers[0].t>.365)streamers.shift();
 for(let i=1;i<streamers.length;i++){
  let a=streamers[i-1],b=streamers[i],z=1-(now-b.t)/.366;
  if(b.t-a.t>.1||Math.hypot(a.x-b.x,a.y-b.y)>W*.15)continue;
  p.line(a.x,a.y,b.x,b.y,3.7*z*U,light,z*.74);
  p.dot(a.x,a.y,12*z*U,gold,z*.36,2);
  p.dot(a.x+8*sin(a.t*382)*(1-z),a.y+21*(1-z)**2,2.5*U,white,z*.85)
 }
}
