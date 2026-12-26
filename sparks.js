// A small set of shells breaks into free sparks. Each spark carries one
// destination sampled from a glyph, so the type and the explosion are continuous.
const defaultClass={name:'一年三班',wish:'愿你们闪闪发光！',year:'2027'};
let className=defaultClass.name,scriptBands=[],stageHeading,yearPlate,ribbon,openingTag;
const brush='"KaiTi","STKaiti","Kaiti SC","Microsoft YaHei","PingFang SC",serif';
const sans='"Microsoft YaHei","PingFang SC",sans-serif';
function layoutText(name,wish,w,h){
 const slim=w/h<.94;
 const measure=canvas(1,1).getContext('2d');measure.font='100px '+brush;
 const split=s=>typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s),g=>g.segment):Array.from(s);
 const chars=s=>split(s).map(g=>({g,em:/[（）]/.test(g)?.57:Math.max(.17,measure.measureText(g).width/100)}));
 const units=(row,gap)=>row.reduce((v,a)=>v+a.em,0)+gap*(row.length-1);
 function arrange(text,main){
  const all=chars(text),gap=main?.088:.085,limit=main?(slim?7.4:10.99):(slim?10.8:17.45);
  const width=w*(slim?(main?.84:.878):(main?.653:.75)),len=units(all,gap);
  const lines=Math.min(main?2:slim?4:3,Math.max(1,Math.ceil(len/limit)));
  const chunks=[];let left=all.slice();
  const boundaries=typeof Intl.Segmenter==='function'?new Set(Array.from(new Intl.Segmenter('zh',{granularity:'word'}).segment(text),w=>w.index)):null;
  for(let l=lines;l>1;l--){
   let optimal=1,score=1e9;
   for(let i=1;i<=left.length-l+1;i++){
    const a=left[i-1].g,b=left[i].g;
    let cost=Math.abs(units(left.slice(0,i),gap)-units(left,gap)/l);
    if(/[，。、！？；：）】》〉”’!?,.:;…)]/.test(b)||/[（【《(“‘]/.test(a))cost+=7;
    const before=left.slice(0,i).map(c=>c.g).join(''),after=left.slice(i).map(c=>c.g).join('');
    if(boundaries&&!boundaries.has(text.length-after.length))cost+=1.74;
    if(/[，。！、？；,!? ]/.test(a))cost-=3.48;
    if(/[，。！、？；,!?]/.test(left[i+1]?.g||''))cost+=2.46;
    if(main&&/(小学|中学|学校|附中|初中|幼儿园|学院|校区)$/.test(before))cost-=3.6;
    if(/[（(][^）)]*$/.test(before))cost+=12;
    if(/[A-Za-z0-9]/.test(a)&&/[A-Za-z0-9]/.test(b))cost+=.81;
    if(cost<score){score=cost;optimal=i}
   }
   chunks.push(left.splice(0,optimal))
  }
  chunks.push(left);
  const sz=Math.min((main?(slim?.158:.202):(slim?.087:.099))*h,main?.235*w:.127*w,width/Math.max(...chunks.map(c=>units(c,gap))));
  return {chunks,gap,sz,main}
 }
 const a=arrange(name,true),b=arrange(wish,false);
 b.sz=Math.min(b.sz,a.sz*.653);
 const space=()=>a.sz*(1.12*a.chunks.length-.116)+b.sz*(1.24*b.chunks.length-.19)+Math.min(h*.037,a.sz*.24);
 const k=Math.min(1,(slim?.442:.408)*h/space());a.sz*=k;b.sz*=k;
 const height=space(),cy=h*(slim?.402:.39);
 let y=cy-height*.5;const rows=[];
 for(const item of [a,b]){
  const {chunks,gap,sz,main}=item;
  for(const row of chunks){
   const tw=units(row,gap)*sz;let x=(w-tw)*.5;
   let glyphs=row.map(({g,em})=>{const ax=x+em*sz*.5;x+=sz*(em+gap);return {g,x:ax}});
   rows.push({main,sz,cy:y+sz*.5,tw,glyphs});
   y+=sz*(main?1.12:1.24)
  }
  y+=main?Math.min(h*.037,a.sz*.24)-sz*.116:0
 }
 return {rows,cy,height,top:cy-height*.5,bottom:cy+height*.5,span:Math.max(...rows.map(r=>r.tw))}
}
function drawLineMask(g,r,col='#fff'){
 g.font=r.sz+'px '+brush;g.textAlign='center';g.textBaseline='middle';
 g.lineJoin='round';g.strokeStyle=col;g.fillStyle=col;g.lineWidth=Math.max(.25,r.sz*(r.main?.026:.019));
 for(const a of r.glyphs){
  const dx=a.g==='（'?-.21:a.g==='）'?.21:0;
  g.strokeText(a.g,a.x+r.sz*dx,r.cy+r.sz*.025);g.fillText(a.g,a.x+r.sz*dx,r.cy+r.sz*.025)
 }
}
function makeBand(line,ordinal,amt,seed){
 const {main,sz,tw,cy}=line,rnd=seedRnd(seed),d=clamp(840/Math.max(180,tw),1.24,2.3);
 const ww=tw+sz*.6,hh=sz*1.424,ox=(W-ww)*.5,oy=cy-hh*.5;
 const mask=canvas(ww*d,hh*d),g=mask.getContext('2d',{willReadFrequently:true});
 g.setTransform(d,0,0,d,-ox*d,-oy*d);drawLineMask(g,line);g.resetTransform();
 const rgba=g.getImageData(0,0,mask.width,mask.height);
 const px=rgba.data,nx=rgba.width,ny=rgba.height;
 let area=0;
 for(let j=3;j<px.length;j+=4)area+=px[j]/255;
 const count=Math.max(1,Math.min(5,Math.round(tw/(W*(main?.15:.183)))));
 const groups=[],pos=main?firstBreak:secondBreak;
 const start=pos+ordinal*(main?.225:.174);
 for(let j=0;j<count;j++){
  let side=(j+.5)/count-.5,center=Math.abs(side)*2;
  const t=start+(main?center:1-center)*.315+j*.026;
  let x=W*.5+side*tw*.979,y=cy+sz*(j%2?.057:-.047);
  groups.push({x,y,t,from:clamp(.5+side*.82+(j%2?.072:-.063),.092,.908),flight:(main?.954:.756)+.118*center})
 }
 const target=(main?8200:5900)/Math.sqrt(amt),step=Math.max(.96,Math.sqrt(area/target),d*Math.min(sz*.019,main?3.75:2.41)),
       size=step/d,points=[];
 const radius=Math.min(Math.max(sz*.96,tw/count*.767,H*(main?.162:.119)),W*.242,H*(main?.226:.142));
 for(let y=0;y<ny;y+=step){
  for(let x=0;x<nx;x+=step){
   const ix=Math.min(nx-1,Math.floor(x+(.13+.74*rnd())*step));
   const iy=Math.min(ny-1,Math.floor(y+(.13+.74*rnd())*step));
   const hit=px[(iy*nx+ix)*4+3]/255;
   if(hit<.19||hit<rnd()*.94)continue;
   const tx=ox+(ix+.5)/d,ty=oy+(iy+.5)/d;
   const j=clamp(Math.floor(((tx-W*.5)/tw+.5)*count+rnd()*.28-.14),0,count-1);
   const q=groups[j],alpha=TAU*rnd(),rad=radius*(.16+.9*Math.sqrt(rnd())),micro=rnd();
   const dx=cos(alpha)*rad,dy=sin(alpha)*rad*.9;
   const glow=main?[champagne,gold,cream,light,champagne][Math.floor(rnd()*5)]:[silver,cream,ice,white,cream][Math.floor(rnd()*5)];
   const edge=rnd()<.084;
   points.push({tx,ty,q,dx,dy,ax:rnd()-.5,ay:rnd()-.5,
    t:q.t+Math.pow(rnd(),2)*.081,life:.898+rnd()*.451+edge*.126,
    s:TAU*rnd(),speed:3+rnd()*6.5,rad:size*(1.06+.7*micro),v:.55+.64*rnd(),glow,edge})
  }
 }
 // Preserve the hairlines needed to read Chinese on a low resolution projector.
 // Each grain has independent brightness, with a dark, porous gold centre.
 for(let y=0;y<ny;y++){
  for(let x=0;x<nx;x++){
   const i=(x+y*nx)*4;if(!px[i+3])continue;
   let f=y/ny,dust=rnd(),heat=.33+.19*sin(f*6.2+.34)+.25*dust;
   px[i]=main?255:219+35*dust;px[i+1]=main?152+111*heat:207+45*dust;
   px[i+2]=main?45+170*heat:226+29*dust;
   px[i+3]*=.44+.55*dust
  }
 }
 g.putImageData(rgba,0,0);
 return {line,main,sz,points,groups,mask,ox,oy,ww,hh,size,radius,last:Math.max(...groups.map(q=>q.t))}
}
function setTitle(){
 fs=Math.min(W*(portrait?.354:.24),H*.246);centerY=H*(portrait?.396:.391);
 printSmall=[null,...[1,2,3].map(n=>typography(String(n),fs*1.12))];
 yearPlate=typography(year,Math.min(H*.228,W*.314));
 ribbon=layoutText(className,message,W,H);scriptBands=[];
 for(const main of [true,false]){
  const lines=ribbon.rows.filter(a=>a.main===main);
  lines.forEach((row,i)=>scriptBands.push(makeBand(row,i,lines.length,(main?1077:2435)+i*97)))
 }
 stageHeading=paintOpening()
}
function lettering(age){
 if(age<firstBreak-.16)return;
 p.shade(W*.5,ribbon.top-H*.041,Math.min(W*.28,H*.238),H*.112,.889*ease((age-13.28)*1.63));
 for(const l of scriptBands){
  // The central density falls as the shell opens. The dimming only affects
  // background fireworks already drawn, never the lit foreground stars.
  const fade=ease((age-l.groups[0].t+.21)*1.27);
  p.shade(W*.5,l.line.cy,l.line.tw*.625+Math.min(l.sz*.86,W*.104),Math.max(l.sz*1.12,H*.117),.901*fade)
 }
 const cpu=!p.gl,small=quality<.63,swipe=(age-14.25)*.656;
 for(const l of scriptBands){
  if(age<l.groups[0].t-.41)continue;
  const {main,radius,points}=l;
  const tint=main?light:silver;
  for(const q of l.groups){
   let a=age-q.t;if(a<0||a>1.694)continue;
   let glow=exp(-a*6.21),bloom=1-exp(-a*4.1),R=radius;
   p.dot(q.x,q.y,R*1.77,tint,.62*glow+.134*(1-a/1.7),2);
   p.dot(q.x,q.y,R*.45,cream,glow*1.86,2);p.flare(q.x,q.y,R*.275,cream,1.7*glow);
   if(a<.51){
    for(let i=0;i<27;i++){
     let angle=i*2.4,rad=R*(.48+.44*sin(i*4.63))*bloom;
     p.line(q.x,q.y,q.x+rad*cos(angle),q.y+rad*sin(angle),1.57*U,cream,1.2*glow)
    }
   }
   water(q.x,tint,.725*exp(-a*2.5),R,a,q.t);
   const n=cpu?37:114;
   for(let j=0;j<n;j++){
    const theta=j*2.39996+q.x*.161,u=R*(.56+.61*abs(sin(j*17.53)))*bloom;
    const x=q.x+u*cos(theta),y=q.y+u*sin(theta)*.84+a*a*(28+18*cos(j))*U;
    const v=ease((1.54-a)*.94)*(.79+.39*sin(j*534+a*18));
    p.dot(x,y,U*(2.27+1.6*v),j%4?tint:cream,v*2);
    if(j%4===0)p.flare(x,y,U*9.31,tint,v*.82);
    if(j%2===0){
     const tail=Math.min(u,R*.49*(1-.94*bloom));
     p.line(x-cos(theta)*tail,y-sin(theta)*.84*tail-a*16*U,x,y,1.52*U,tint,v*1.21)
    }
   }
  }
  // Analytic outward flight and curved capture. The tail samples the same
  // curve at an earlier instant, keeping streaks tangent even at low FPS.
  const stride=cpu?(main?4:3):1;
  for(let i=0;i<points.length;i+=stride){
   const a=points[i],t=age-a.t;if(t<=0)continue;
   const u=t/a.life,f=clamp(u),q=a.q;
   let x=a.tx,y=a.ty,arrived=ease((u-.734)*3.7);
   if(u<1){
    const launch=1-exp(-f*7.6),pull=ease((f-.206)/.794),arc=sin(f*3.14159)*f;
    const A=launch*(1-pull),B=.562*arc*(1-pull);
    x=q.x+(a.tx-q.x)*pull+a.dx*A-a.dy*B;
    y=q.y+(a.ty-q.y)*pull+a.dy*A+a.dx*B+arc*radius*.2;
    if((i%(cpu?10:small?4:3)===0)&&f<.998){
     const f0=Math.max(0,f-.093),b=1-exp(-f0*7.6),m=ease((f0-.206)/.794),d=sin(f0*3.14159)*f0;
     const X=q.x+(a.tx-q.x)*m+(a.dx*b-a.dy*.562*d)*(1-m);
     const Y=q.y+(a.ty-q.y)*m+(a.dy*b+a.dx*.562*d)*(1-m)+d*radius*.2;
     p.line(X,Y,x,y,U*1.28,a.glow,ease(f*3.4)*(.28+.43*a.v)*(1-.51*f));
     if(i%12===0){
      p.dot(X,Y,1.85*U,tint,.62);
      p.line(X,Y,x,y,U*2.82,tint,.226*ease(f*2.8))
     }
    }
   }
   let phase=a.s+t*a.speed,wave=sin(phase),pulse=1-Math.min(1,abs(x/W-swipe)*11);
   let energy=(.25+.66*ease(f*3.8)+.09*arrived)*a.v;
   if(a.edge){
    x+=a.ax*l.size*(1.08+1.43*wave)*arrived;
    y+=a.ay*l.size*(1.8+2.63*cos(phase))*arrived
   }
   let lightPower=energy*(.882+.292*wave+.78*pulse);
   const rad=mix(Math.min(3.65*U,a.rad*1.42),a.rad,arrived)*(cpu?1.16:1);
   p.dot(x,y,rad,a.glow,lightPower*(cpu?1.23:.94));
   if(!cpu&&i%9===0)p.dot(x,y,rad*4.42,a.glow,(.136+.168*(1-arrived))*lightPower,2);
   if(!arrived&&i%39===0)p.flare(x,y,rad*2.52,a.glow,lightPower);
   if(arrived&&i%4===0&&wave>.974)p.flare(x,y,(.96+(wave-.974)*64)*rad,cream,.72*lightPower);
   if(arrived&&i%(cpu?79:37)===0){
    const d=(age*.85+a.s*3.75)%1;
    p.dot(x+a.ax*d*19*U,y+d*d*(15+29*a.v)*U,rad*.72,main?light:ice,.97*(1-d))
   }
  }
 }
}
function sparkStar(g,x,y,r,b){
 if(b<.04)return;
 g.save();g.globalAlpha*=b;halo(g,x,y,r*1.86,'255,174,56',.62);
 g.beginPath();for(let i=0;i<8;i++){let a=i*TAU/8,s=r*(i%2?.124:1);g.lineTo(x+s*cos(a),y+s*sin(a))}
 g.fillStyle='#fffae7';g.fill();g.restore()
}
function caption(g,str,y,sz,spacing,alpha,colour='#ffe5b6'){
 if(alpha<=.01)return;
 g.save();g.textAlign='center';g.textBaseline='middle';g.font='500 '+sz+'px '+sans;
 g.letterSpacing=spacing+'px';g.globalAlpha=clamp(alpha);g.fillStyle=colour;
 g.shadowColor='#07081d';g.shadowBlur=12;g.lineWidth=2;
 g.fillText(str,W*.5+spacing*.5,y,W*.91);g.restore()
}
function motif(g,y,length,gap,op){
 if(op<.02)return;
 g.save();g.globalAlpha=op;
 for(const k of [-1,1]){
  const x=W*.5+k*gap;
  let gr=g.createLinearGradient(x,y,x+k*length,y);
  gr.addColorStop(0,'#ffde9cfa');gr.addColorStop(1,'#fbb96400');g.fillStyle=gr;
  g.fillRect(x,y,k*length,Math.max(.7,U));sparkStar(g,x,y,U*4.6,.94)
 }
 g.restore()
}
function paintOpening(){
 const d=Math.min(Math.max(D,1.27),2),sz=Math.min(H*.168,W*.168,W*.484/4.45*(portrait?1.52:1));
 const w=sz*5.19,h=sz*1.59,c=canvas(w*d,h*d),g=c.getContext('2d',{willReadFrequently:true});
 g.scale(d,d);g.font=sz+'px '+brush;g.textAlign='center';g.textBaseline='middle';
 g.lineJoin='round';g.lineWidth=sz*.026;
 let paint=g.createLinearGradient(0,h*.14,sz*.117,h*.843);
 for(const [f,k] of [[0,'#ffedb5'],[.218,'#fff5cd'],[.446,'#f9be5f'],[.665,'#ffe3a3'],[1,'#e98638']])paint.addColorStop(f,k);
 g.fillStyle=g.strokeStyle=paint;
 for(const [i,t] of Array.from('点亮新年').entries()){
  const x=w*.5+(i-1.5)*sz*1.152;
  g.strokeText(t,x,h*.5);g.fillText(t,x,h*.5)
 }
 const data=g.getImageData(0,0,c.width,c.height).data,glints=[],rnd=seedRnd(37);
 g.globalCompositeOperation='source-atop';
 for(let i=0;i<sz*sz*1.71;i++){
  let x=w*rnd(),y=h*rnd();if(data[(Math.floor(y*d)*c.width+Math.floor(x*d))*4+3]<111)continue;
  const n=rnd();
  g.fillStyle=n>.54?'#fffdf37a':'#8e370641';g.fillRect(x,y,.42+n*1.32,1.46);
  if(n>.972)glints.push({x:x-w*.5,y:y-h*.5,a:rnd()*7,k:rnd()})
 }
 g.globalCompositeOperation='source-over';
 return {c,w,h,sz,glints}
}
function staging(g,t,opacity){
 const a=stageHeading,cy=centerY;
 g.save();g.globalAlpha=opacity;g.shadowColor='#ffac4482';g.shadowBlur=a.sz*.11;
 g.drawImage(a.c,(W-a.w)*.5,cy-a.h*.5,a.w,a.h);g.shadowBlur=0;
 for(const pt of a.glints){
  let b=sin(pt.a+t*(2.3+pt.k*3.56));
  if(b>.905)sparkStar(g,W*.5+pt.x,cy+pt.y,U*(3+5*pt.k),(b-.905)*10.5)
 }
 g.restore();
 const q=Math.min(W*.045,H*.028),y=cy-a.sz*.74-q*.67;
 caption(g,year+'  元旦班会',y,q,q*.23,opacity);motif(g,y,q*3.09,q*5.16,opacity*.94);
 const small=Math.min(W*.043,H*.031);
 caption(g,'把新年的愿望，悄悄握在手心里',cy+a.sz*.745+small*.6,small,small*.129,opacity*.94,'#fff2d2')
}
function paintStage(g,age,opacity){
 if(!presenting()&&!photo){if(opacity>.012)staging(g,now,opacity);return}
 if(age<3){
  const d=age%1,z=1.079-.136*ease(d),n=3-Math.floor(age),b=printSmall[n],o=1-ease((d-.772)/.223);
  g.save();g.globalAlpha=o;g.translate(W*.5,H*.385);g.scale(z,z);
  g.drawImage(b.im,-b.w*.5,-b.h*.5,b.w,b.h);g.restore();
  const sz=Math.min(W*.05,H*.038);
  caption(g,'数完一起张开手！',H*.385+fs*.67,sz,sz*.151,.941);return
 }
 if(age<5.78){
  const b=yearPlate,z=.85+.15*ease((age-3.05)/.63),v=ease((age-3.12)/.55)*ease((5.61-age)/.54);
  g.save();g.globalAlpha=v;g.translate(W*.5,H*.38);g.scale(z,z);
  g.drawImage(b.im,-b.w*.5,-b.h*.5,b.w,b.h);g.restore();
  const sz=Math.min(W*.067,H*.052);
  caption(g,'新年快乐',H*.384+b.h*.526,sz,sz*.33,v);return
 }
 if(age<firstBreak)return;
 for(const b of scriptBands){
  const u=ease((age-b.last-.957)*2.76);
  if(!u)continue;
  g.save();g.globalAlpha=u*(p.gl?(b.main?.55:.64):.96);
  g.globalCompositeOperation='source-over';g.drawImage(b.mask,b.ox,b.oy,b.ww,b.hh);g.restore()
 }
 const a=ease((age-13.5)*1.21),sz=Math.min(W*.038,H*.032),y=ribbon.top-.73*sz-H*.019;
 caption(g,year,y,sz,sz*.39,a);motif(g,y,sz*3.47,sz*2.396,a)
}
