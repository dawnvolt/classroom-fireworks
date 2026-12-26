const showDuration=18.65,firstBreak=10.69,secondBreak=12.35;
let photo=false;
function presenting(){return now-showStart<showDuration}
function clearStage(){
 jobs=[];for(const b of shells)b.fadeAt=now;
 rockets=[];showStart=ending=customAt=flourish=-100;
 lastAction=-10;pressed='';streamers=[];nextAuto=now+.7;photo=false
}
let regularIndex=0,handIndex=0,grandIndex=0;
const regularTypes=['cross','peony','palm','orbit','cluster','willow','fish','brocade','ball'];
const numberTypes=['ball','peony','brocade','palm','cross','cluster','fish','orbit','willow','heart'];
const soundFor=type=>type==='crown'?'willow':type;
function launch(x,y,col=0,type='ball',power=1,src=x+r(-.08,.08),speed=1,initial=0,show=false,duration=0){
 if(rockets.length>=(show?44:18))return;
 const X=W*x,Y=H*y,S=clamp(src,.042,.958)*W,T=H*.84,ttl=duration||(.36+.47*(.84-y))*speed;
 rockets.push({X,Y,S,T,col,type,power,ttl,bend:r(-14,14)*U,t:now-ttl*initial,seed:r(0,50),show});
 sfx.launch(S/W,x,power,ttl,soundFor(type))
}
function drawRocket(k){
 const t=(now-k.t)/k.ttl,v=clamp(t);
 const cx=u=>mix(k.S,k.X,u)+k.bend*sin(u*Math.PI),cy=u=>mix(k.T,k.Y,1-(1-u)**1.61);
 if(v>=1&&!k.hit){
  k.hit=true;
  const ratio=portrait?(k.show?.293:.366):.337;
  if(k.type==='letter'){sfx.boom(k.X/W,k.Y/H,k.power,'brocade',k.col)}
  else burst(k.X,k.Y,Math.min(W*ratio,H*.23)*k.power,k.col,k.type,0,k.power)
 }
 if(t>1.8)return false;
 const x=cx(v),y=cy(v),tint=k.col===7||k.col===8?silver:light;
 const thick=clamp(k.power,.72,1.5);
 if(t<1){
  p.dot(x,y,32*U,tint,.39,2);p.flare(x,y,8.2*U*thick,tint,1.27);
  p.dot(k.S,H*.84,H*.085,orange,.32*exp(-t*12),2);
 }
 let ox=x,oy=y;
 for(let j=0;j<22;j++){
  let u=v-(j+1)*.038;if(u<0)break;
  let sx=cx(u),sy=cy(u),op=clamp(1-(t-u)*1.36);
  p.line(sx,sy,ox,oy,1.64*U*thick,tint,op*op*1.09);p.line(sx,sy,ox,oy,4.3*U,gold,op*.18);
  if(j%4===0&&op>.095)p.dot(sx,sy,24*U,tint,op*.077,3,49*U);
  ox=sx;oy=sy
 }
 for(let i=0;i<118*quality;i++){
  let q=(i*.618+k.seed)%1;if(q>v)continue;
  let a=t-q;if(a>.87)continue;
  let xx=cx(q)+sin(i*731)*a*U*12,yy=cy(q)+a*a*U*42;
  if(yy>H*.845)continue;
  p.dot(xx,yy,U*(1.74+.73*sin(i*5)),i%3?gold:white,(.93+.47*cos(i*2.2+t*24))*clamp(1-a*1.16))
 }
 water(k.S,gold,.48*exp(-t*4),H*.09,t,k.t);return true
}
function opening(){
 const size=Math.min(H*.214,W*.184);
 burst(W*.162,H*(portrait?.197:.276),size*1.18,0,'willow',.931,1.1);
 burst(W*.831,H*(portrait?.205:.267),size*1.06,1,'ball',.617,1.076);
 burst(W*.071,H*.558,size*.55,3,'peony',.61,.68);
 burst(W*.857,H*.57,size*.6,2,'cross',.654,.81);
 if(!portrait){
  burst(W*.306,H*.117,size*.435,2,'ball',.51,.66);
  burst(W*.684,H*.111,size*.417,0,'cluster',.84,.58)
 }
 launch(.195,.39,1,'peony',.71,.251,1,.42);
 launch(.887,.44,0,'palm',.76,.818,1,.27);
 nextAuto=now+1.1
}
function runAuto(){
 if(!auto||pressed||now<nextAuto||now-showStart<showDuration||now-lastAction<1.72)return;
 if(photo){
  const side=regularIndex++%2===0;
  launch(side?.093:.907,portrait?.17:r(.171,.314),pick([0,2,6,7]),pick(['brocade','ball','willow','cluster']),portrait?.6:.85,side?.147:.853);
  nextAuto=now+r(1.37,2.08);return
 }
 const i=regularIndex++,side=i%2?-1:1,type=regularTypes[i%regularTypes.length],
 x=.5+side*r(.299,.396),y=portrait?pick([.15,.626,.213]):r(.217,.426);
 const col=type==='willow'?0:suite(),power=r(.81,1.13);
 launch(x,y,col,type,power);
 if(i%3!==2){
  const second=['ball','peony','brocade','cross'][i%4];
  job(.24,()=>launch(1-x,portrait?.642:r(.26,.539),(col+3)%8,second,.66),'auto')
 }
 nextAuto=now+r(.736,1.035)
}
function manual(x,y,power,heart=false,forced=null){
 x=clamp(x,.04,.96);y=clamp(y,.09,.69);
 lastAction=now;
 const type=forced||(heart?'heart':power>.98?['willow','brocade','cluster','crown'][grandIndex++%4]:regularTypes[handIndex++%regularTypes.length]);
 const col=type==='heart'?1:type==='willow'||type==='crown'?0:suite();
 launch(x,y,col,type,.81+.637*power,mix(x,.5,.45),.81);
 if(power>.98&&!heart){flourish=now+.37;sfx.fountains(.37,false)}
 if(power>.58&&!heart&&!forced){
  for(const k of [-1,1])job(k===-1?.125:.239,()=>launch(clamp(x+k*.165,.065,.935),clamp(y+.12,.13,.61),col?0:3,'peony',.655,.5+k*.14,.92));
  if(power>.98)for(let k of [-1,1])job(.5,()=>launch(.5+.327*k,r(.21,.38),k>0?2:1,grandIndex%2?'cross':'orbit',1,.5+k*.05))
 }
}
function goHome(){
 clearStage();updateStage();opening();wake()
}
function choreograph(short=false){
 const cancel=presenting();
 $('#toast').hidden=true;
 if(cam==='running'||cam==='loading')tracker.stop();
 clearStage();
 if(cancel){updateStage();wake();return}
 showStart=now-(short===true?9.32:0);
 if(short===true)ending=showStart+3;
 if(hand)hand=null;
 updateStage();conceal();
 const plan=(t,f)=>{const dt=showStart-now+t;if(dt>=-.00001)job(dt,f,'show')};
 // Cue on the actual break time, compensating for the lift of each shell.
 const cue=(t,x,y,col,type,power,from=x,flight=.76)=>{
  plan(t-flight,()=>launch(x,y,col,type,power,from,1,0,true,flight))
 };
 const pair=(time,gap,y,col,type,k,base,delay=0,flight=.76)=>{
  for(let sign of [-1,1])cue(time+(sign===1?delay:0),.5+gap*sign,y,col,type,k,.5+base*sign,flight)
 };
 for(let j=0;j<3;j++)plan(j,()=>sfx.tick(3-j));
 pair(.573,.336,.393,2,'peony',.698,.263,.028,.528);
 pair(1.455,.279,.252,3,'cross',.749,.39,.032,.671);
 // A short quiet pickup before the break on zero.
 cue(3,.5,portrait?.164:.217,0,'brocade',1.36,.5,.956);
 plan(3,()=>{ending=now;sfx.fountains(0,true)});
 pair(3.018,.25,.293,1,'ball',1.13,.116,.015,.78);
 pair(3.16,.422,portrait?.537:.403,2,'brocade',.90,.25,.029,.68);
 pair(3.283,portrait?.314:.145,portrait?.133:.161,7,'peony',.72,.298,.02,.855);
 pair(3.557,.333,portrait?.605:.477,0,'palm',.86,.36,.031,.598);
 // Blue split stars sweep over the water, then satellites in the high sky.
 for(let j=0;j<7;j++){
  const x=.077+j*.141;
  cue(4.615+.13*j,x,.467+.086*cos(j*1.05),j%2?8:2,'cross',.6+.1*sin(j),x,.488)
 }
 pair(5.383,.275,.229,3,'cluster',1.1,.138,.23,.862);
 cue(5.974,.5,.267,2,'orbit',1.245,.49,.787);
 pair(6.42,.417,.366,7,'fish',.856,.32,.087,.642);
 // Crimson and emerald shells ignite on the two sides. The centre gets a second break.
 pair(7.083,.164,.284,1,'peony',1.22,.345,.136,.78);
 pair(7.476,.356,.29,4,'brocade',1.14,.188,.041,.76);
 cue(7.9,.5,.237,0,'cluster',1.248,.5,.86);
 pair(8.21,.263,.437,5,'palm',.968,.25,.044,.58);
 pair(8.56,.412,.468,1,'cross',.729,.4,.092,.53);
 // A dark interval, then a volley whose stars land on each letter.
 pair(8.89,.355,.207,7,'cross',.68,.27,.079,.73);
 for(const band of scriptBands){
  for(const group of band.groups){
   cue(group.t,group.x/W,group.y/H,band.main?0:7,'letter',band.main?1.06:.78,group.from,group.flight)
  }
 }
 plan(firstBreak,()=>sfx.fountains(.05,false));
 plan(13.89,()=>sfx.fountains(0,true));
 pair(13.881,.394,portrait?.335:.321,0,'crown',1.38,.224,.019,1.02);
 pair(14.093,.237,portrait?.152:.207,0,'crown',1.464,.09,.032,1.139);
 cue(14.36,.5,portrait?.156:.168,0,'crown',1.73,.5,1.184);
 pair(14.516,.434,portrait?.568:.46,7,'palm',1.126,.407,.021,.731);
 if(!portrait)pair(14.722,.345,.283,0,'willow',1.09,.19,.024,.903);
 for(let j=-3;j<=3;j++){
  if(portrait&&abs(j)%2)continue;
  const x=.5+j*.145;
  cue(15.086+.061*abs(j),x,(portrait?.644:.592)+.028*cos(j*1.72),0,'cluster',.476,.5+j*.128,.519)
 }
 plan(17.136,()=>{for(const side of [-1,1])launch(.5+.4*side,.297,side>0?2:1,'brocade',.78,.5+side*.314,1,0,true)});
}
