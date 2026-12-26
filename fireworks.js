const champagne=[1,.705,.325],amber=[1,.365,.075],cream=[1,.96,.81],silver=[.8,.9,1],
 ruby=[1,.043,.083],scarlet=[1,.078,.026],orchid=[.835,.20,1],indigo=[.205,.29,1],aqua=[.065,.815,1],emerald=[.09,1,.43];
const bouquets=[
 [champagne,gold,cream],[ruby,rose,champagne],[blue,aqua,silver],[violet,orchid,magenta],
 [emerald,jade,champagne],[scarlet,orange,light],[magenta,rose,ice],[silver,ice,cream],[indigo,blue,champagne]
];
let shells=[],rockets=[],jobs=[],idx=0,nextAuto=2,lastAction=-10,auto=true,showStart=-100,ending=-100,customAt=-100;
function job(delay,fn,group='user'){jobs.push({time:now+delay,fn,group})}
function suite(){idx=(idx+1)%8;return [0,2,1,4,5,3,6,7][idx]}
const stepHz=30;
// Pre-sample trajectories once. The path has a fast drag-limited expansion,
// gravity, a shared crosswind, and small variations in the burn time of each star.
function burst(x,y,radius,col,type='ball',age=0,power=1){
 const colors=bouquets[col],willow=type==='willow',crown=type==='crown',heart=type==='heart',
       brocade=type==='brocade',long=crown||willow,stars=[],cloud=[],pops=[];
 const dt=1/stepHz,tilt=r(0,TAU),wind=(3.3+2.8*sin(now*.27))*U,
       density=clamp((p.gl?quality:.57*quality)*clamp(.55+power*.415,.68,1.23)*
         (portrait?.73:1)*(crown?.84:1),.27,1.24);
 const amount=n=>Math.max(2,Math.round(n*density));
 const fall=Math.min(H/830,W/690);
 let ttl=0;
 function add(u,v,c,life,w,tail,style=0,options={}){
  const delay=options.delay||0,drag=options.drag||r(1.86,2.57),grav=(options.gravity||59)*fall*r(.79,1.12);
  const seed=r(0,77),drift=wind+r(-2,2)*U,kink=options.fish||0;
  const n=Math.ceil(life*stepHz)+2,xy=new Float32Array(n*2);
  let X=(options.x||0),Y=(options.y||0),vx=u*radius,vy=v*radius,fx=0,fy=0,fr=exp(-dt*drag);
  for(let j=0;j<n;j++){
   let t=dt*j;
   xy[2*j]=X+fx;xy[2*j+1]=Y+fy;
   X+=vx*(1-fr)+drift*t*dt;
   Y+=vy*(1-fr)+grav*(t+dt*.5)*dt/(1+.47*t);
   vx*=fr;vy*=fr;
   if(kink&&t>.28){let a=seed+8.6*t+sin(4.45*t+seed)*1.54;
     fx+=cos(a)*kink*radius*dt;fy+=sin(a)*kink*radius*dt}
  }
  const a={xy,c,life,delay,tail,style,w:w*U,s:seed,change:options.change,at:options.at||.67,flash:!!options.flash};
  stars.push(a);ttl=Math.max(ttl,life+delay);return a
 }
 // Dense spherical breaks, with front- and back-facing stars of different apparent sizes.
 function globe(num,rad,palette,life,w,tail,style=0,opts={}){
  const n=amount(num),shift=r(0,6.28);
  for(let i=0;i<n;i++){
   const z=(i+.5)*2/n-1,a=shift+i*2.399963+r(-.013,.013),b=rad*Math.sqrt(1-z*z)*r(.964,1.035)*(1+z*.061);
   add(b*cos(a),b*sin(a),pick(palette),life*r(.81,1.15),w*r(.8,1.14)*(1+z*.21),tail*r(.72,1.24),style,opts)
  }
 }
 function belt(n,rad,h,angle,c,life,thick=1.85){
  const count=Math.max(38,amount(n));
  for(let j=0;j<count;j++){
   const a=TAU*(j+r(-.14,.14))/count,u=cos(a)*rad,v=sin(a)*h;
   add(u*cos(angle)-v*sin(angle),v*cos(angle)+u*sin(angle),c,r(.89,1.07)*life,thick*r(.85,1.12),.18,1,
       {drag:r(2.7,2.89),gravity:23,flash:true})
  }
 }
 // Stars can split mid-flight. The daughters actually begin on their parent's path.
 function split(parent,count,spread,at,center,petal,cross){
  const j=Math.floor(at*stepHz)*2,px=parent.xy[j],py=parent.xy[j+1],angle=r(0,TAU);
  pops.push({x:px,y:py,t:at,c:center});
  for(let i=0;i<count;i++){
   const a=angle+i*(cross?TAU/count:2.39996),s=spread*(cross?1:Math.sqrt(1-(2*(i+.5)/count-1)**2)*r(.83,1.16));
   add(cos(a)*s+px/radius*.112,sin(a)*s+py/radius*.112,i%4===1?center:petal,r(.69,1.18),
       cross?r(1.52,2.35):r(1.08,1.62),cross?.51:.35,cross?2:0,{x:px,y:py,delay:at,drag:3.22,gravity:r(49,85),flash:true})
  }
 }
 if(heart){
  const n=Math.max(96,amount(155));
  for(let i=0;i<n;i++){
   const a=i*TAU/n,xx=sin(a)**3,yy=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.35)/16;
   let f=rand()>.24?1:r(.88,.97);
   add(xx*f+r(-.016,.016),yy*f+r(-.016,.016),i%4?rose:magenta,r(1.77,2.36),r(1.59,2.52),.2,1,{drag:3.55,gravity:13,flash:true});
  }
 }else if(type==='orbit'){
  globe(94,.62,[colors[0],colors[1]],1.96,1.66,.42,0);
  belt(118,1.22,.278,x<W*.5?.397:-.397,champagne,2.28,2.18);
  belt(86,1.09,.226,x<W*.5?.397:-.397,cream,1.97,1.22);
 }else if(type==='peony'){
  // Concentric colour changing peony, the tips burn clear of their tails.
  globe(259,1,[colors[0],colors[0],colors[1]],1.99,2.04,.136,1,{change:colors[2],at:r(.85,1.23),flash:true,gravity:46});
  globe(116,.601,[colors[2],cream],1.75,1.8,.163,1,{change:colors[1],at:.92,gravity:51});
  globe(60,.275,[colors[0],colors[1]],1.35,1.49,.22,0);
 }else if(type==='cross'||type==='cluster'){
  const cross=type==='cross',n=cross?Math.max(12,amount(24)):Math.max(7,amount(12));
  for(let i=0;i<n;i++){
   const a=tilt+(i+r(-.14,.14))*TAU/n,q=(i%3===0?.44:.85)*r(.891,1.08);
   const at=cross?r(.5,.69):r(.52,.93);
   const branch=add(cos(a)*q,sin(a)*q,cross?colors[0]:champagne,at+.16,r(2,2.76),.52,2,{drag:2.73,gravity:48});
   split(branch,cross?4:Math.max(14,amount(31)),cross?.237:r(.185,.293),at,cream,cross?colors[1]:i%3?colors[0]:colors[2],cross)
  }
  globe(48,.35,[colors[1],white],.92,1.31,.24);
 }else if(type==='palm'){
  const arms=10+Math.floor(r(0,4)),tilt2=r(-.16,.16);
  for(let a=0;a<arms;a++){
   const angle=tilt2-2.12+a*4.24/(arms-1),rad=r(.96,1.23),n=amount(8);
   for(let i=0;i<n;i++){
    const theta=angle+r(-.036,.036),s=rad*r(.91,1.04);
    add(s*sin(theta),-s*cos(theta),i===0?cream:champagne,r(2.36,3.16),i===0?2.7:r(1,1.73),r(.84,1.62),2,
       {drag:r(1.31,1.61),gravity:r(117,146),change:colors[0],at:r(1.26,1.49)})
   }
  }
  globe(63,.38,[cream,colors[0]],1.22,1.48,.4);
 }else if(type==='fish'){
  for(let j=0,n=amount(63);j<n;j++){
   const a=j*2.39996,q=r(.48,.92);
   add(q*cos(a),q*sin(a),pick([colors[0],colors[1],colors[2]]),r(1.49,2.19),r(1.45,2.21),.365,2,
      {fish:r(.61,1.22),drag:r(2.5,3.4),gravity:43,change:cream,at:r(1.16,1.5)})
  }
  globe(50,.3,[white,ice],.69,1.38,.23);
 }else if(long||brocade){
  const num=crown?262:brocade?189:167,n=amount(num);
  for(let i=0;i<n;i++){
   const a=i*2.399963+tilt+r(-.022,.022),z=2*(i+.5)/n-1;
   const rad=(i%4?Math.sqrt(1-z*z):1)*r(.914,1.052);
   const shade=brocade?pick([champagne,light,cream]):i%4===0?light:i%3?champagne:gold;
   const burn=crown?r(3.38,4.85):brocade?r(1.84,2.68):r(2.68,3.99);
   add(rad*cos(a),rad*sin(a)*(crown?.86:.96),shade,burn,r(1.13,2.18)*(1+.16*z),r(1.04,1.77)*(crown?1.35:1),3,
    {drag:crown?r(1.28,1.65):r(1.58,1.99),gravity:crown?r(72,107):r(73,113),change:brocade?colors[0]:gold,at:brocade?r(.64,.88):r(1.56,2.07)})
  }
  if(!crown)globe(91,.44,brocade?[colors[1],cream]:[colors[0],light],1.66,1.8,.31,1,{flash:true});
  else globe(103,.57,[cream,light],2.83,1.53,1.14,3,{gravity:96,flash:true});
 }else{
  globe(178,1,[colors[0],colors[0],colors[1]],2.26,1.84,.665,0,{change:colors[2],at:r(.94,1.36)});
  globe(66,.457,[colors[2],cream],1.51,1.52,.38,0);
 }
 for(let i=0;i<9;i++){let a=i*2.4,f=r(.16,.83);cloud.push([cos(a)*f,sin(a)*f,r(.38,.88)])}
 shells.push({x,y,start:now-age,colors,radius,stars,ttl:ttl+.28,cloud,pops,power,type,long,crown,brocade,wind,entry:now});
 if(shells.length>26)shells.shift();
 if(age===0)sfx.boom(x/W,y/H,power,crown?'willow':type,col)
}
function water(x,c,k,radius,t,seed){
 if(k<.025)return;
 const start=H*.849;
 p.dot(x,H*.896,radius*.92,c,.221*k,2,H*.095);
 for(let i=0;i<(p.gl?50:33)*quality;i++){
  let v=(i*1.6180339)%1,fx=sin(i*48.87+seed),z=sin(2.2*t+i*23.54);
  let width=(.018+.106*v)*radius*(1+.48*z);
  let xx=x+fx*radius*(.1+.92*v)*sin(i*5.1)+radius*.028*z;
  let y=start+(H-start)*v;
  p.line(xx-width,y,xx+width,y+.45,1.25*U,c,k*(.54+.35*z)*(.84-.55*v))
 }
}
function drawBurst(b){
 const t=now-b.start,R=b.radius,x=b.x,y=b.y;
 if(t<0)return true;
 const clear=b.fadeAt==null?1:1-ease((now-b.fadeAt)/.62);
 if(t>b.ttl||clear<=0)return false;
 const flash=exp(-8*t),life=clamp(1-t/b.ttl),bloom=1-exp(-2.62*t);
 const c=b.long||b.brocade?champagne:b.colors[0];
 const lightness=clear*(b.crown?.78:1);
 const glow=lightness*(.29*life*life+flash*.47);
 p.dot(x,y,R*(1.08+bloom),c,.41*glow,2);
 p.dot(x,y,R*.82,c,glow*.53,2);
 // Drifting plumes catch the varying colour of the burst.
 if(t<2.84&&quality>.47){
  const lit=glow*(p.gl?.36:.14)*(.23+.77*bloom);
  for(const m of b.cloud){
   p.dot(x+m[0]*R*bloom+b.wind*t*2.8,y+m[1]*R*bloom-t*H*.007,R*m[2]*(.74+.34*t),c,lit,3)
  }
 }
 if(t<.66){
  p.dot(x,y,R*.28,white,flash*1.48*clear,2);
  p.flare(x,y,R*(.113+.12*flash),light,flash*1.48*clear);
  for(let i=0;i<19;i++){
   let angle=i*2.4,rad=R*(.08+.22*(i%7)/7)*bloom;
   p.line(x+rad*.19*cos(angle),y+rad*.19*sin(angle),x+rad*cos(angle),y+rad*sin(angle),U*1.35,white,clear*1.28*exp(-5*t))
  }
 }
 for(const pop of b.pops){
  const v=t-pop.t;if(v>=0&&v<.38)p.flare(x+pop.x,y+pop.y,R*.09,pop.c,clear*1.43*exp(-13*v))
 }
 water(x,c,clear*clamp(.91*life*life+.57*flash,0,1.48)*b.power,R,t,b.start);
 const h=H*.84,fall=H*.065,scale=clamp(.79+.21*b.power,.84,1.19)*(portrait?.83:1)*(b.crown?.86:1),full=quality>.66&&p.gl,cpu=!p.gl;
 for(let i=0;i<b.stars.length;i++){
  const a=b.stars[i],d=t-a.delay,left=a.life-d;
  if(d<0||left<-.24)continue;
  const age=Math.min(d,a.life),pos=age*stepHz,j=(pos|0)*2,f=pos-(pos|0),arr=a.xy;
  let X=x+mix(arr[j],arr[j+2],f),Y=y+mix(arr[j+1],arr[j+3],f);
  if(Y>h+H*.045||X< -R||X>W+R)continue;
  const bloomGain=(.38+.62*ease(age/.47))*(b.long?.89:1);
  const drop=ease((h-Y)/fall),fade=clear*ease((left+.22)/(.46+a.life*.074))*bloomGain;
  const w=a.w*scale,embers=a.style===3,trail=a.style>=2,twinkle=sin(a.s+age*(16+4*cos(a.s)));
  const fresh=clamp(1-d/a.life),shimmer=(a.flash||embers)&&age>.68;
  const burn=drop*clear*bloomGain*ease(left/(.22+.16*a.life))*(shimmer?(.58+.42*twinkle):(.885+.115*twinkle));
  const shade=a.change&&age>a.at?a.change:a.c;
  const len=Math.min(age,a.tail*(.78+fresh*.22));
  const qMax=cpu?(embers?4:trail?3:a.style===1?1:2):embers?(full?13:7):trail?(full?7:4):a.style===1?2:(full?5:3);
  const bright=fade*(embers?.41+.53*fresh:.68+.32*fresh);
  let ox=X,oy=Y;
  for(let q=1;q<=qMax;q++){
   const u=q/qMax,tau=age-len*u,k=tau*stepHz,ix=(k|0)*2,hf=k-(k|0);
   const xx=x+mix(arr[ix],arr[ix+2],hf),yy=y+mix(arr[ix+1],arr[ix+3],hf);
   let z=1-u+.53/qMax,tint=a.change&&tau>a.at?a.change:a.c;
   const strength=z*bright*(embers?.98:trail?1.14:.88)*(.27+.73*z)*clamp((h-oy)/fall);
   if(oy<h&&yy<h){
    p.line(xx,yy,ox,oy,w*(.63+z*.56),tint,strength);
    if(q===1&&trail&&!cpu)p.line(xx,yy,ox,oy,w*2.36,tint,strength*.27)
   }
   ox=xx;oy=yy
  }
  // Sparks are released at fixed points along the path, then drift and cool in place.
  if((trail||i%5===0)&&d>.067){
   const count=cpu?(embers?9:trail?6:3):embers?(full?24:13):trail?10:5,spacing=a.tail/count;
   const stop=Math.max(0,Math.floor((age-len)/spacing)),cur=Math.floor(age/spacing);
   for(let q=cur;q>=stop;q--){
    const tau=(q+(a.s*.71)%1)*spacing,lag=d-tau;
    if(lag<0||lag>a.tail||tau>a.life)continue;
    const k=tau*stepHz,j=(k|0)*2,kf=k-(k|0),seed=a.s+q*135.56;
    const xx=x+mix(arr[j],arr[j+2],kf)+lag*(sin(seed)*7+b.wind)*U;
    const yy=y+mix(arr[j+1],arr[j+3],kf)+lag*(lag*8+cos(seed*4)*6)*U;
    if(yy>h)continue;
    const flicker=sin(21*d+seed*7.64),f=1-lag/a.tail;
    let shine=fade*f*(.64+.4*flicker)*clamp((h-yy)/fall);
    if(embers&&flicker>.89)shine*=1.94;
    const tint=embers?flicker>.87?cream:lag>.48?amber:light:q%4?shade:cream;
    p.dot(xx,yy,w*(.86+.88*shine),tint,shine*1.49);
    if(shine>1.65&&i%4===1)p.dot(xx,yy,w*5.4,tint,.28*shine,2)
   }
  }
  if(burn>.016&&X>-12&&Y>-12&&X<W+12){
   const luminance=burn*(embers?.64+.41*fresh:1);
   if(full||i%2===0)p.dot(X,Y,w*(a.style===1?7.6:6.2),shade,luminance*.51,2);
   p.dot(X,Y,w*(a.style===1?2.39:1.96),shade,1.74*luminance);
   if(i%3!==0||trail)p.dot(X,Y,w*1.07,cream,luminance*1.29);
   if(i%5===0&&twinkle>.974)p.flare(X,Y,w*4.64,shade,luminance*.9)
  }
 }
 return true
}
