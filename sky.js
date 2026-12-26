let stars=[],glints=[],print,printSmall,sign,year='2027',message='',centerY=0,fs=0;
function paintSky(){
 const g=size(night),rnd=seedRnd(72158);
 const gr=g.createLinearGradient(0,0,0,H*.86);
 for(let [t,c] of [[0,'#020518'],[.34,'#080e2c'],[.64,'#111942'],[.86,'#282955'],[1,'#665082']])gr.addColorStop(t,c);
 g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='lighter';
 halo(g,.54*W,.39*H,.46*W,'77,46,144',.09);
 halo(g,.25*W,.68*H,.43*H,'65,75,200',.11);
 for(let i=0;i<260;i++){
  let x=rnd()*W, y=(.1+.51*x/W+.27*(rnd()+rnd()-1))*H;
  halo(g,x,y,(.014+.122*rnd())*H,i%4?'60,71,157':'119,80,141',.009+.026*rnd())
 }
 stars=[];
 for(let i=0;i<Math.min(4400,W*H/385);i++){
  let x=rnd()*W,y=rnd()*.84*H,sz=Math.pow(rnd(),6),s=U*(.44+sz*1.22),z=rnd()*(.17+.62*sz)+.055;
  g.globalAlpha=z;g.fillStyle=i%5?'#b5cdfb':'#ffcf8a';g.beginPath();g.arc(x,y,s*.54,0,TAU);g.fill();
  if(sz>.73&&i%2){stars.push({x,y,s,t:rnd()*8});halo(g,x,y,s*4,'114,174,255',.24)}
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 paintCity(g,W,H);
 const shade=g.createLinearGradient(0,H*.87,0,H);
 shade.addColorStop(0,'#01051600');shade.addColorStop(1,'#01030d8c');g.fillStyle=shade;g.fillRect(0,H*.87,W,H*.13);
}
function twinkle(){
 for(let a of stars){let f=.5+.5*sin(now*1.9+a.t*5);if(a.t>7.6)p.flare(a.x,a.y,a.s*4,ice,.7*f);else p.dot(a.x,a.y,a.s*1.5,ice,.7*f)}
}
// Metallic type made from a high-resolution mask, flecks and scattered pin lights.
function typography(txt,sz){
 const d=Math.max(1.5,D),rnd=seedRnd(777);
 const w=Math.round(sz*2.58),h=Math.round(sz*1.13),im=canvas(w*d,h*d),g=im.getContext('2d',{willReadFrequently:true});
 g.scale(d,d);g.font=sz+'px "Times New Roman",serif';g.textAlign='center';g.textBaseline='alphabetic';
 const label=()=>g.fillText(txt,w*.5,h*.5+sz*.33);
 g.letterSpacing=sz*.025+'px';
 const fl=g.createLinearGradient(0,h*.15,sz*.17,h*.90);
 for(let [f,c] of [[0,'#fff6ca'],[.2,'#fac370'],[.4,'#fff2b0'],[.6,'#ffda83'],[.87,'#f6933d'],[1,'#ffc571']])fl.addColorStop(f,c);
 g.fillStyle=fl;label();
 const dat=g.getImageData(0,0,im.width,im.height).data,pts=[];
 const inside=(x,y)=>dat[(Math.floor(y*d)*im.width+Math.floor(x*d))*4+3]>90;
 g.globalCompositeOperation='source-atop';
 for(let i=0;i<sz*sz*.74;i++){
  let x=rnd()*w,y=rnd()*h;if(!inside(x,y))continue;
  g.globalAlpha=rnd()*.82;g.fillStyle=rnd()>.6?'#6a2811':'#fffbe3';g.fillRect(x,y,.35+rnd()*1.85,.4+rnd()*1.28);
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineWidth=Math.max(.65,sz*.004);g.strokeStyle='#fff3badd';
 g.strokeText(txt,w*.5,h*.5+sz*.33);
 for(let i=0;i<sz*28;i++){
  let x=w*rnd(),y=h*rnd();if(!inside(x,y))continue;
  let scatter=sz*.095*Math.pow(rnd(),3);
  x+=(rnd()-.5)*scatter*2;y+=(rnd()-.5)*scatter*2;
  let f=rnd(),s=(.24+f*f*1.16)*U;
  g.globalAlpha=.4+.6*rnd();g.fillStyle=rnd()>.5?'#fffbe1':'#ffc657';g.beginPath();g.arc(x,y,s,0,TAU);g.fill();
  if(f>.7)pts.push({x:x-w*.5,y:y-h*.5,t:rnd()*9,s:rnd()})
 }
 g.globalAlpha=1;
 g.globalCompositeOperation='destination-over';g.shadowBlur=sz*.11*d;g.shadowColor='#ff952f96';g.fillStyle='#ffb451ad';label();
 return {im,w,h,pts}
}
