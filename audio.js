/*
  Field recordings, CC0 1.0. All excerpts cut and mixed locally.
  https://freesound.org/people/mike_stranks/sounds/409055/   Firework Display.wav
  https://freesound.org/people/hendmik/sounds/197316/       Fireworks
  https://freesound.org/people/soundmary/sounds/117615/     Fireworks - explode and fizz
  https://freesound.org/people/Kinoton/sounds/455547/       Firework Single Rocket #2
  https://freesound.org/people/Kinoton/sounds/347163/       Firework Single Rocket #1
  https://freesound.org/people/Alex_hears_things/sounds/316682/ sparkler_fuse_nm
  https://freesound.org/people/Rudmer_Rotteveel/sounds/336008/ Whistle and Explosion
  https://freesound.org/people/j1987/sounds/140725/         whistlingrocket_3
  https://freesound.org/people/unfa/sounds/209310/          Fireworks BIG SHOT 2
  https://freesound.org/people/Beetlemuse/sounds/527194/    Fireworks Sound FX 1 min.
  https://freesound.org/people/Hajisounds/sounds/640697/    distant firework boom
  https://freesound.org/people/el_boss/sounds/588198/       Fireworks - Pop Pop Crackle
  https://freesound.org/people/P4INKILLA/sounds/841958/     Single Firework Shot - 01
  https://freesound.org/people/LukaCafuka/sounds/750682/    Firework Crackle
  https://freesound.org/people/Valerie-Vivegnis/sounds/840558/ Fireworks echoing on facades
*/
const sfx=(()=>{
 const pcm=/*FIELD_RECORDINGS*/{},bank={},active=new Map();
 let ac,master,space,enabled=false,step=0,energy=0,previous=-10,lastRise=-10,lastLaunch=-10,lastShower=-10;
 const lastUsed=new Map();
 // Separate the audio RNG from particle motion, so muting never changes the show.
 const dice=seedRnd(Math.floor(Math.random()*4294967295)),between=(a,b)=>a+(b-a)*dice();
 const levels={flash:.64,shell:.72,hollow:.61,double:.83,crown:.85,chip:1.15,round:1.04,ridge:1.1,valley:1.14,flare:1.08};
 function take(list){
  let best,high=-Infinity;
  for(const k of list){
   const age=step-(lastUsed.get(k)??-100),score=Math.min(age,8)+dice()*2;
   if(score>high){best=k;high=score}
  }
  lastUsed.set(best,++step);return best
 }
 // Low-level reflections across the river. Each bank has distinct arrival times;
 // late energy is diffuse and darker than the direct field recording.
 function shoreline(){
  const sr=ac.sampleRate,ir=ac.createBuffer(2,Math.round(sr*1.17),sr),random=seedRnd(72513);
  for(let side=0;side<2;side++){
   const v=ir.getChannelData(side);
   for(let k=0;k<7;k++){
    let t=[.063,.109,.139,.184,.228,.302,.383][k]+(random()-.5)*.036;
    for(let j=0;j<8;j++)v[Math.floor(sr*(t+random()*.009))]+=(random()-.5)*.187/(1+k*.46)
   }
   let a=0;
   for(let n=Math.floor(.105*sr);n<v.length;n++){
    const t=n/sr;
    a=.63*a+.37*(random()-.5);
    v[n]+=a*.050*exp(-4.6*(t-.105))*ease((t-.105)*11)*ease((1.17-t)*4)
   }
  }
  const wet=ac.createConvolver();wet.normalize=false;wet.buffer=ir;
  const high=ac.createBiquadFilter();high.type='highpass';high.frequency.value=115;
  const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=3650;
  high.connect(wet);wet.connect(low);low.connect(master);
  return high
 }
 function setup(){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.gain.value=0;
  const limit=ac.createDynamicsCompressor();
  limit.threshold.value=-10;limit.knee.value=8;limit.ratio.value=8;limit.attack.value=.002;limit.release.value=.152;
  const headroom=ac.createGain();headroom.gain.value=.83;
  master.connect(limit);limit.connect(headroom);headroom.connect(ac.destination);
  space=shoreline();
  for(const [key,enc] of Object.entries(pcm)){
   const bytes=atob(enc),buf=ac.createBuffer(1,bytes.length/2,32000),data=buf.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=((bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8))<<16)/2147483648;
   bank[key]=buf
  }
 }
 function toggle(){
  try{
   if(!ac)setup();
   ac.resume();enabled=!enabled;const t=ac.currentTime;
   master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(enabled?1.09:0,t,.009);
   if(enabled){previous=lastLaunch=lastRise=lastShower=-10;energy=0}
   else{for(const node of active.keys())node.stop(t+.042);active.clear()}
  }catch(e){enabled=false;toast('浏览器未能启用音效')}
  return enabled
 }
 function wire(src,x,vol,t,d,far,send,endX,cut){
  const pan=ac.createStereoPanner(),g=ac.createGain(),nodes=[src,pan,g];
  pan.pan.setValueAtTime(clamp((x-.5)*1.61,-.86,.86),t);
  if(endX!==x)pan.pan.linearRampToValueAtTime(clamp((endX-.5)*1.61,-.86,.86),t+d*.87);
  if(cut||far>.19){
   const lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=-3;
   lp.frequency.value=cut||clamp(15900*exp(-1.68*far),3400,15000);
   nodes.push(lp);src.connect(lp);lp.connect(g)
  }else src.connect(g);
  g.gain.setValueAtTime(vol,t);g.connect(pan);pan.connect(master);
  if(send){
   const wet=ac.createGain();wet.gain.value=send;nodes.push(wet);pan.connect(wet);wet.connect(space)
  }
  active.set(src,t+d+.02);src.onended=()=>{active.delete(src);for(const n of nodes)n.disconnect()};
  return g.gain
 }
 function hit(name,x,vol,lag,rate=1,far=0,opt={}){
  if(!enabled||vol<.002)return;
  if(active.size>=60)for(const [node,end] of active)if(end<ac.currentTime)active.delete(node);
  if(active.size>110)return;
  const src=ac.createBufferSource(),t=ac.currentTime+lag;
  src.buffer=bank[name];src.playbackRate.value=rate;
  const off=opt.offset||0,d=Math.min(opt.length||10,(src.buffer.duration-off)/rate);
  const amount=vol*(levels[name]||1);
  const level=wire(src,x,amount,t,d,far,opt.wet??(.22+.36*far),opt.to??x,opt.cut);
  if(opt.attack){level.setValueAtTime(.00001,t);level.linearRampToValueAtTime(amount,t+Math.min(d*.45,opt.attack))}
  level.setValueAtTime(amount,t+d*(opt.hold??.73));level.linearRampToValueAtTime(0,t+d-.0001);
  src.start(t,off);src.stop(t+d+.002)
 }
 function tick(n){
  if(!enabled)return;
  const t=ac.currentTime,s=ac.createOscillator(),g=wire(s,.5,.001,t,.24,0,0,.5);
  s.frequency.setValueAtTime(905,t);s.frequency.exponentialRampToValueAtTime(680,t+.16);
  g.linearRampToValueAtTime(.056,t+.003);g.exponentialRampToValueAtTime(.0001,t+.22);
  s.start(t);s.stop(t+.25)
 }
 function launch(start,x,k,flight,type){
  if(!enabled)return;
  const gap=now-lastLaunch;
  lastLaunch=now;
  const busy=gap<.18,v=(busy?.52:1)*clamp(.34+.66*k,.56,1.16);
  const large=type==='willow'||k>1.12,at=between(.003,.024);
  const base=large?take(['tube','kick','cork']):take(['match','spit','tube','kick','cork']);
  hit(base,start,(large?.375:.216)*v,at,between(.85,1.05),.25,{wet:.48});
  if(busy&&dice()<.78)return;
  const whistle=now-lastRise>.91&&(type==='orbit'||type==='heart'||(!large&&dice()<.52));
  if(whistle){
   const fx=type==='heart'?'rise':take(['comet','rise','flute','whistle']);
   const gain={comet:.19,rise:.078,flute:.044,whistle:.17}[fx];
   lastRise=now;
   hit(fx,start,gain*v,.035,fx==='flute'?between(.62,.76):between(.83,1.05),.14,{to:x,length:flight,hold:.76,cut:7400,wet:.16})
  }else if(large||dice()<.51){
   hit('hiss',start,.214*v,.018,between(.59,.9),.3,{length:flight,offset:between(.02,.46),to:x,attack:.038,hold:.42,cut:6100,wet:.14})
  }
 }
 function rain(x,far,amp,lag,wide){
  const main=wide?take(['rain','sand','silk']):take(['beads','glint','silk','fizz','willow']);
  const z=({rain:.228,silk:.269,sand:.155,beads:.282,glint:.335,fizz:.255,willow:.198})[main];
  const side=x>.5?-1:1;
  hit(main,x,z*amp,lag+between(.17,.32),between(.87,1.13),far,{wet:.18,to:x+side*.15});
  if(wide){
   hit(take(['glint','beads','willow']),x-side*.08,.182*amp,lag+between(.38,.59),between(.81,1.04),far+.04,{wet:.19,to:x-side*.19});
   hit('shower',x+side*.11,.174*amp,lag+.51,between(.85,1.04),far,{attack:.17,hold:.47,wet:.14,to:x+side*.26})
  }
 }
 function boom(x,y,k,type,col){
  if(!enabled)return;
  const delta=now-previous;previous=now;
  energy=energy*exp(-delta/.41)+k*k;
  const crowded=energy>2.15,wide=type==='willow',ring=type==='orbit',heart=type==='heart';
  // The smaller, higher bursts read as farther away. Delay, treble,
  // amount of reflected sound and apparent width follow the same depth.
  const far=clamp(.29+(.99-k)*.85+(.43-y)*.6+between(-.085,.085),.045,.94);
  const lag=.038+far*.218+between(.001,.029)+(delta<.039?between(.024,.085):0);
  const size=clamp(.71+.28*k,.8,1.16);
  const rate=between(.938,1.073)*clamp(1.14-.16*k,.86,1.09);
  const g=size*(1-.28*far)/Math.sqrt(1+Math.max(0,energy-1.5)*.35);
  let main;
  if(wide||k>1.19)main=take(['thunder','flash','crown','cannon','double']);
  else if(heart)main=take(['pop','bloom','round']);
  else if(ring)main=take(['twins','flare','ember','bloom']);
  else if(k<.79)main=take(['ridge','pop','ember','snap','valley','chip','flare']);
  else if(col===0||col===5)main=take(['crown','round','cannon','triple','hollow','shell']);
  else main=take(['bloom','snap','ember','flare','valley','twins','round','shell','double','pop']);
  hit(main,x,(heart?.55:.84)*g,lag,rate,far);
  if(['cannon','valley','ridge','round','double','triple','hollow','thunder'].includes(main)){
   hit(take(['snap','chip','ember','shell','pop']),x,.38*g,lag+.006,rate*1.08,far,{wet:.28})
  }else if(!crowded||wide){
   hit(take(['round','valley','hollow','ridge']),x,(wide?.58:.354)*g,lag+between(.013,.04),rate*.91,far,{wet:.23})
  }
  if(heart){
   hit('silk',x-.09,.145*g,lag+.14,.99,far,{to:x+.15});
   hit('glint',x+.075,.27*g,lag+.34,1.07,far,{to:x-.11});
  }else if(ring){
   const side=x>.5?-1:1;
   hit(take(['chip','snap','spit']),x-.16*side,.31*g,lag+.107,rate*1.14,far,{to:x-.27*side});
   hit(take(['spit','chip','pop']),x+.16*side,.236*g,lag+between(.205,.266),rate*1.03,far,{to:x+.28*side});
   if(!crowded)hit('beads',x-.12,.18*g,lag+.22,1.16,far,{to:x+.24})
  }else if(wide||(!crowded&&now-lastShower>.83&&dice()<.58)){
   lastShower=now;rain(x,far,g,lag,wide)
  }else if(k>.88&&!crowded&&dice()<.55){
   hit('glint',x,.205*g,lag+.34,between(.84,1.3),far,{offset:.12,to:x+between(-.16,.16)})
  }
 }
 function fountains(wait,grand){
  if(!enabled)return;
  for(let side of [-1,1]){
   hit('shower',.5+side*.06,.173,wait+.078,1.01+side*.16,.24,{wet:.21,length:grand?1.95:.87,to:.5+side*.42,attack:.12,hold:.56});
  }
  if(grand){
   hit('town',.5,.138,wait+.124,.92,.58,{wet:.13,attack:.26});
   hit('sand',.21,.127,wait+2.584,1.13,.4,{to:.79,attack:.13});
  }
 }
 return {toggle,tick,launch,boom,fountains}
})();
