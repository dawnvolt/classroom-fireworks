let pen,ink,pressed='',startAt=0,hand=null,cam='off',pose='',lastPinch=-10,goalX=.5,goalY=.32,tx=.5,ty=.32,mouseX=.5,mouseY=.34,activePointer=null;
let clean=false,toastId,wakeId,prev=0,titleOpacity=1,frameTime=17,timer,first=true;
function toast(msg,time=2100){
 const b=$('#toast');b.textContent=msg;b.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>b.hidden=true,time)
}
function aim(x,y,snap=false){
 goalX=clamp(x,.036,.964);goalY=clamp(y,.09,.69);
 if(snap){tx=goalX;ty=goalY}
}
function press(who){if(pressed||presenting())return;pressed=who;startAt=now}
function cancel(who){if(pressed===who)pressed=''}
function charge(){return clamp((now-startAt)/1.13)}
function release(who){
 if(pressed!==who)return;
 manual(who==='hand'?tx:goalX,who==='hand'?ty:goalY,charge());pressed=''
}
function pointer(e){
 mouseX=e.clientX/W;mouseY=e.clientY/H;
 if(pressed==='mouse'||pressed==='key')aim(mouseX,mouseY,true)
}
stage.addEventListener('pointerdown',e=>{
 if(presenting()||e.button!==0||pressed||!e.isPrimary)return;
 e.preventDefault();document.activeElement?.blur();stage.setPointerCapture(e.pointerId);activePointer=e.pointerId;
 press('mouse');pointer(e)
});
stage.addEventListener('pointermove',e=>{if(e.isPrimary)pointer(e)});
stage.addEventListener('pointerup',e=>{if(e.pointerId===activePointer){pointer(e);release('mouse');activePointer=null}});
for(let evt of ['lostpointercapture','pointercancel'])stage.addEventListener(evt,e=>{if(e.pointerId===activePointer){cancel('mouse');activePointer=null}});
stage.addEventListener('contextmenu',e=>e.preventDefault());
function setHint(){
 const h=cam==='running',text=h?'握拳蓄力 · 张手绽放 · OK 比心':matchMedia('(pointer:coarse)').matches?'长按蓄力，松开绽放':'按住蓄力，松开绽放';
 $('#hint span').textContent=text;$('#hint use').setAttribute('href',h||matchMedia('(pointer:coarse)').matches?'#palm':'#mouse')
}
const bone=$('#bones').getContext('2d');
function preview(points){
 bone.clearRect(0,0,320,240);if(!points||!points.length)return;
 bone.strokeStyle='#ffda88';bone.lineWidth=2;bone.beginPath();
 for(let finger of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]])
  finger.forEach((k,i)=>{let a=points[k];bone[i?'lineTo':'moveTo'](a.x*320,a.y*240)});
 bone.stroke();bone.fillStyle='#fff5da';for(let a of points){bone.beginPath();bone.arc(a.x*320,a.y*240,3.6,0,TAU);bone.fill()}
}
function onState(s,detail){
 cam=s;const active=s==='running'||s==='loading';
 $('#feed').hidden=!active;$('#hand').setAttribute('aria-pressed',active);
 $('#hand span').textContent=active?s==='loading'?'正在开启':'关闭手势':'开启手势';
 $('#readout').textContent=s==='loading'?'正在加载手势…':'请将单手放入画面';
 if(!active){hand=null;pose='';cancel('hand');preview(null)}
 if(s==='error')toast(detail||'无法使用摄像头，可以用鼠标或触屏燃放',5200);
 setHint()
}
function onFrame(f){
 if(presenting()){hand=null;pressed='';pose='';return}
 const snap=!hand;hand=f;preview(f?.points);
 if(!f){cancel('hand');pose='';$('#readout').textContent='请将单手放入画面';return}
 if(pressed&&pressed!=='hand'||$('dialog[open]')){pose='';cancel('hand');return}
 aim((f.x-.5)*1.45+.5,(f.y-.55)*1.16+.36,snap);
 if(f.pose==='fist'&&pose!=='fist')press('hand');
 if(f.pose==='open')release('hand');
 if(f.pose==='pinch'){
  cancel('hand');if(pose!=='pinch'&&now-lastPinch>1.3){manual(tx,ty,.33,true);lastPinch=now}
 }
 pose=f.pose;
 const label=pressed==='hand'?(charge()>=1?'已蓄满 · 张手齐射':'蓄力中 · 张手发射'):pose==='pinch'?'爱心焰火':'已识别 · 握拳蓄力';
 if($('#readout').textContent!==label)$('#readout').textContent=label
}
const tracker=new HandInput({video:$('video'),onState,onFrame});
$('#hand').onclick=()=>{if(cam==='running'||cam==='loading')tracker.stop();else tracker.start().catch(()=>onState('error','未能开启摄像头，请用 Chrome 或 Edge 重试'))};
$('#closeFeed').onclick=()=>tracker.stop();
function targeting(g,dt){
 if(!hand&&!pressed||$('dialog[open]'))return;
 const smooth=1-exp(-dt*34);tx+=(goalX-tx)*smooth;ty+=(goalY-ty)*smooth;
 const x=W*tx,y=H*ty,z=pressed?charge():0,s=Math.max(.8,U),radius=(21+16*z)*s;
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';g.lineCap='round';
 halo(g,0,0,(40+68*z)*s,'255,169,62',.26+.38*z);
 const ring=(rad,start,len,w,color)=>{g.beginPath();g.arc(0,0,rad,start,start+len);g.lineWidth=w;g.strokeStyle=color;g.stroke()};
 ring(radius,0,TAU,1.45,'#ffeec181');
 if(pressed)ring(radius,-TAU*.25,TAU*z,3.4,'#ffcf65');
 for(let i=0;i<4;i++)ring(radius+4*s,i*TAU/4+now*.77,.24,1.75,'#ffe29f');
 for(let i=0;i<(pressed?41:7);i++){
  const t=(i*.738+now*.99)%1,a=i*2.4+now*(1.2+z)+t,b=(.1+(1-t)**1.6)*radius*(pressed?2.7:.74);
  g.fillStyle='rgba(255,211,120,'+t+')';g.beginPath();g.arc(b*cos(a),b*sin(a),s*(.8+z),0,TAU);g.fill()
 }
 const core=(3.5+z*6+sin(now*10)*z)*s;
 halo(g,0,0,core*3.4,'255,172,35',.9);g.fillStyle='#fff8cd';g.beginPath();g.arc(0,0,core,0,TAU);g.fill();
 if(pressed&&z>.13){
  g.globalCompositeOperation='source-over';g.shadowBlur=5;g.shadowColor='#080820';g.font='600 13px "Microsoft YaHei",sans-serif';g.textAlign='center';
  g.fillText(z>=1?'满蓄力':Math.floor(z*100)+'%',0,radius+26)
 }
 g.restore()
}
function toggleAuto(){
 auto=!auto;$('#auto').setAttribute('aria-pressed',auto);
 if(auto)nextAuto=now;else jobs=jobs.filter(a=>a.group!=='auto')
}
$('#auto').onclick=toggleAuto;$('#count').onclick=choreograph;
function tool(sel,name,icon,key){
 const b=$(sel);b.title=name+' ('+key+')';b.setAttribute('aria-label',name);b.querySelector('use').setAttribute('href','#'+icon)
}
$('#speaker').onclick=()=>{let v=sfx.toggle();$('#speaker').setAttribute('aria-pressed',v);tool('#speaker',v?'关闭音效':'开启音效',v?'sound':'off','M')};
$('#expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toggleClean();toast('已切换沉浸模式')}
};
document.addEventListener('fullscreenchange',()=>{let v=document.fullscreenElement;tool('#expand',v?'退出全屏':'进入全屏',v?'small':'full','F')});
function conceal(){
 clearTimeout(wakeId);
 document.body.classList.add('dim')
}
function wake(){
 clearTimeout(wakeId);
 document.body.classList.remove('dim');$('#restore').classList.remove('faded');
 if(clean||presenting()||photo)wakeId=setTimeout(()=>{
  if(!$('dialog[open]')){
   if(clean)$('#restore').classList.add('faded');
   if(presenting()||photo)conceal()
  }
 },2300)
}
function updateStage(){
 const playing=presenting(),cd=playing&&now-showStart<3;
 document.body.classList.toggle('perform',playing);
 document.body.classList.toggle('photo',photo);
 $('#home').hidden=!photo;
 $('#count').setAttribute('aria-pressed',playing);
 const label=cd?'取消倒数':playing?'结束表演':photo?'再放一次':'开始倒数';
 $('#count span').textContent=label;$('#count').title=label+' (C)';
 $('#count use').setAttribute('href',playing?'#cross':'#watch');
 if(!playing&&!photo){titleOpacity=1;wake()}
}
function toggleClean(){
 clean=!clean;document.body.classList.toggle('clean',clean);$('#ui').inert=clean;$('#restore').hidden=!clean;wake()
}
document.addEventListener('pointermove',e=>{
 if(!clean&&presenting()&&e.clientY/H<.735&&e.clientY/H>.143)return;
 wake()
});
document.addEventListener('pointerdown',wake);
$('#home').onclick=goHome;
$('#restore').onclick=toggleClean;
$('#hide').onclick=()=>{$('#info').close();toggleClean()};
$('#guide').onclick=()=>{pressed='';$('#info').showModal()};
const localKey='xny.classroom.v1:'+location.pathname;
let preset='';
function applyConfig(cfg){
 year=cfg.year;className=cfg.name;message=cfg.wish;
 document.title=year+' 元旦班会烟花秀';
}
function initConfig(){
 preset=$('meta[name=classroom]').content;
 let cfg;
 try{
  const value=localStorage.getItem(localKey);
  if(value){const o=JSON.parse(value);if(o.preset===preset)cfg=o.cfg}
 }catch{}
 if(!cfg&&preset)try{cfg=JSON.parse(decodeURIComponent(preset))}catch{}
 if(!cfg?.name||!cfg.wish||!/^\d{4}$/.test(cfg.year))cfg=defaultClass;
 applyConfig(cfg)
}
function config(){
 return {name:$('#classname').value.trim(),wish:$('#message').value.trim(),year:$('#year').value}
}
function example(){
 $('#nameLength').textContent=$('#classname').value.length+' / 18';
 let v=config();$('#length').textContent=$('#message').value.length+' / 36';
 const c=$('#demo');c.width=960;c.height=300;const g=c.getContext('2d');
 let rg=g.createRadialGradient(480,130,0,480,130,550);rg.addColorStop(0,'#172040');rg.addColorStop(1,'#05091a');g.fillStyle=rg;g.fillRect(0,0,960,300);
 const rnd=seedRnd(919);
 for(let i=0;i<390;i++){
  let r=rnd();g.fillStyle='rgba(255,223,161,'+r*.69+')';g.fillRect(rnd()*960,rnd()*300,1+r*2,1+r*2)
 }
 for(const k of [1,-1]){
  const x=480+k*412;g.save();g.lineWidth=1.8;
  for(let i=0;i<67;i++){
   const angle=TAU*i/67,amp=58+rnd()*61,xx=x+amp*cos(angle),yy=111+amp*sin(angle);
   let gr=g.createLinearGradient(x,111,xx,yy+43);
   gr.addColorStop(0,'#ffaa4300');gr.addColorStop(1,'#ffc27191');g.strokeStyle=gr;
   g.beginPath();g.moveTo(x,111);g.quadraticCurveTo(xx,yy-10,xx,yy+43);g.stroke();
   sparkStar(g,xx,yy+43,rnd()*4,.89)
  }
  g.restore()
 }
 const layout=layoutText(v.name||'班级名称',v.wish||'新年祝福',917,391);
 g.save();g.translate(21,12);g.shadowColor='#ffae3c6b';g.shadowBlur=9;
 for(const row of layout.rows)drawLineMask(g,row,row.main?'#ffda85':'#eff5ff');
 g.restore();
 g.font='500 23px '+sans;g.letterSpacing='7px';g.textAlign='center';g.fillStyle='#ffdb9e';g.fillText(v.year,480,Math.max(30,layout.top-7));
 g.font='22px '+sans;g.letterSpacing='2px';g.fillStyle='#a7b2cb';g.fillText('压轴排版预览',480,279)
}
function fillForm(v){
 $('#classname').value=v.name;$('#message').value=v.wish;$('#year').value=v.year;
 for(const a of [$('#classname'),$('#message')])a.setCustomValidity('');
 example()
}
$('#wish').onclick=()=>{
 pressed='';fillForm({name:className,wish:message,year});$('#writing').showModal();
 $('#classname').select()
};
$('#reset').onclick=()=>fillForm(defaultClass);
$('#greeting').oninput=e=>{e.target.setCustomValidity('');example()};
function accept(){
 for(const el of [$('#classname'),$('#message')]){
  if(!el.value.trim())el.setCustomValidity('请填写内容');
 }
 if(!$('#greeting').reportValidity())return false;
 applyConfig(config());setTitle();
 let remembered=true;try{localStorage.setItem(localKey,JSON.stringify({preset,cfg:config()}))}catch{remembered=false}
 $('#writing').close();
 if(photo||presenting())goHome();
 return remembered?'已保存，按 C 开始倒数':'已在本次打开中生效，按 C 开始倒数'
}
$('#greeting').onsubmit=e=>{e.preventDefault();let msg=accept();if(msg)toast(msg)};
$('#preview').onclick=()=>{if(accept())choreograph(true)};
$('#export').onclick=()=>{
 const msg=accept();if(!msg)return;
 const root=document.documentElement.cloneNode(true);
 root.querySelector('meta[name=classroom]').content=encodeURIComponent(JSON.stringify(config()));
 const body=root.querySelector('body');body.className='';
 root.querySelector('#ui').removeAttribute('inert');
 for(const el of root.querySelectorAll('dialog'))el.removeAttribute('open');
 for(const el of root.querySelectorAll('#feed,#restore,#toast,#home'))el.hidden=true;
 for(const el of root.querySelectorAll('input'))el.removeAttribute('value');
 for(const el of root.querySelectorAll('canvas')){el.removeAttribute('width');el.removeAttribute('height')}
 root.querySelector('#bones').width=320;root.querySelector('#bones').height=240;
 const link=document.createElement('a');
 const blob=new Blob(['<!doctype html>\n',root.outerHTML],{type:'text/html;charset=utf-8'});
 link.href=URL.createObjectURL(blob);
 link.download=className.replace(/[\\/:*?"<>|]/g,'_')+'-'+year+'元旦烟花秀.html';
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),22000);toast('已生成班级专属文件，可带到教室双击打开')
};
for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{if(!presenting())wake()});
for(const d of document.querySelectorAll('dialog')){
 d.querySelector('button.x').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d){let b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}
}
function save(){
 const c=canvas(W*D,H*D),g=c.getContext('2d');
 for(let el of [night,p.c,letter]){
  g.globalCompositeOperation=el===p.c?'screen':'source-over';g.drawImage(el,0,0,c.width,c.height)
 }
 c.toBlob(b=>{if(!b){toast('未能生成图片，请重试');return}
  let a=document.createElement('a'),url=URL.createObjectURL(b);a.href=url;a.download='班级烟花秀-'+year+'-'+Date.now()+'.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),15000);toast('夜景已导出，不含界面与摄像头画面')
 })
}
$('#save').onclick=save;
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]'))return;
 if(e.key==='Escape'&&(photo||presenting())){goHome();return}
 if(presenting()&&!['h','f','m','c','s'].includes(e.key.toLowerCase()))return;
 if(e.code==='Space'){
  if(document.activeElement?.matches('button:focus-visible')&&!pressed)return;
  e.preventDefault();if(!e.repeat&&!pressed){press('key');aim(mouseX,mouseY,true)}return
 }
 if(e.repeat)return;
 const key=e.key.toLowerCase();
 if(/^[0-9]$/.test(key)&&!pressed){
  const t=numberTypes[(Number(key)+9)%10];
  manual(hand?tx:clamp(mouseX,.16,.84),hand?ty:clamp(mouseY,.19,.52),.45,false,t);return
 }
 if(key==='escape'&&clean)toggleClean();
 const actions={h:toggleClean,a:toggleAuto,c:choreograph,m:$('#speaker').onclick,s:save,f:$('#expand').onclick};actions[key]?.()
});
addEventListener('keyup',e=>{if(e.code==='Space')release('key')});
addEventListener('blur',()=>{pressed='';activePointer=null});
addEventListener('pagehide',()=>tracker.stop());
document.addEventListener('visibilitychange',()=>{prev=0;if(document.hidden){pressed='';hand=null}});
function resize(){
 const oldW=W,oldH=H;
 W=Math.max(1,innerWidth);H=Math.max(1,innerHeight);portrait=W/H<.94;
 D=clamp(Math.sqrt(3700000/(W*H)),.72,Math.min(2,devicePixelRatio||1));U=clamp(Math.min(W/930,H/805),.7,1.75);
 for(let b of shells){b.x*=W/oldW;b.y*=H/oldH}
 for(let a of rockets){a.X*=W/oldW;a.Y*=H/oldH;a.S*=W/oldW;a.T*=H/oldH}
 paintSky();p.resize();pen=size(letter);ink=size(cursor);setTitle();setHint()
}
addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,100)});
function frame(stamp){
 const raw=prev?stamp-prev:16.66,dt=clamp(raw*.001,.001,.075);now+=dt;prev=stamp;
 if(raw<160)frameTime+=.035*(raw-frameTime);
 if(frameTime>26)quality=clamp(quality-.012,.42,1);else if(frameTime<19)quality=clamp(quality+.005,.42,1);
 let due=jobs.filter(a=>a.time<=now);jobs=jobs.filter(a=>a.time>now);for(let a of due)a.fn();
 runAuto();p.begin();twinkle();
 rockets=rockets.filter(drawRocket);shells=shells.filter(drawBurst);
 const age=now-showStart,live=age<showDuration;
 if(!live&&showStart!==-100&&!photo){
  photo=true;updateStage();nextAuto=now+.41;conceal()
 }
 if(live&&age>=3&&$('#count span').textContent==='取消倒数')updateStage();
 waterfront(age,now-ending);fountains(now-flourish,true);
 if(!live)trail();
 let target=pressed?.12:now-lastAction<2.15?0:1;
 titleOpacity+=(target-titleOpacity)*(1-exp(-dt*(target<.9?7:2.7)));
 if(live||photo){
  if(age<3)p.shade(.5*W,.393*H,fs*1.34,fs*1.053,.68);
  if(age>3&&age<5.62)p.shade(.5*W,.414*H,Math.min(H*.479,W*.638),Math.min(H*.265,W*.42),.89*ease((age-3)*2)*ease((5.62-age)*1.43));
  lettering(age)
 }else if(titleOpacity>.02)p.shade(.5*W,centerY,stageHeading.w*.696,Math.max(stageHeading.h,H*.235),titleOpacity*.73);
 p.present();pen.clearRect(0,0,W,H);ink.clearRect(0,0,W,H);
 paintStage(pen,age,titleOpacity);
 if(!live)targeting(ink,dt);
 requestAnimationFrame(frame)
}
function init(){
 initConfig();
 $('#auto').setAttribute('aria-pressed','true');
 $('#hand').setAttribute('aria-pressed','false');$('#hand span').textContent='开启手势';
 $('#speaker').setAttribute('aria-pressed','false');tool('#speaker','开启音效','off','M');
 tool('#expand','进入全屏','full','F');
 updateStage();resize();opening();requestAnimationFrame(frame)
}
init();
