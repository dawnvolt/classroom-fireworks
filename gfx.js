'use strict';
const $=s=>document.querySelector(s), TAU=Math.PI*2, sin=Math.sin,cos=Math.cos,abs=Math.abs,exp=Math.exp,rand=Math.random,
 clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),r=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)],
 ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k;
let W=1,H=1,U=1,D=1,now=0,quality=1,portrait=false;
const stage=$('#scene'),night=$('#night'),letter=$('#letter'),cursor=$('#cursor');
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c}
function size(c,d=D){c.width=Math.round(W*d);c.height=Math.round(H*d);const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return g}
function halo(g,x,y,s,col,alpha,mid=.25){
 const grad=g.createRadialGradient(x,y,0,x,y,s);grad.addColorStop(0,'rgba('+col+','+alpha+')');
 grad.addColorStop(.48,'rgba('+col+','+(alpha*mid)+')');grad.addColorStop(1,'rgba('+col+',0)');g.fillStyle=grad;g.fillRect(x-s,y-s,2*s,2*s);
}
function seedRnd(k){return ()=>{k=Math.imul(k,1664525)+1013904223|0;return (k>>>0)/4294967296}}
const white=[1,.91,.74],gold=[1,.53,.14],light=[1,.78,.39],blue=[.12,.58,1],ice=[.43,.89,1],rose=[1,.115,.235],magenta=[1,.13,.54],violet=[.54,.29,1],jade=[.1,1,.7],red=[1,.065,.038],orange=[1,.28,.065];
class Painter{
 constructor(c){
  this.c=c;
  try{
   const gl=this.gl=c.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
   if(!gl)throw Error('no WebGL');
   const prog=this.p=gl.createProgram();
   for(const [type,body] of [[gl.VERTEX_SHADER,`
    attribute vec2 xy;attribute vec2 uv;attribute vec4 col;
    varying mediump vec2 v;varying mediump vec4 color;
    uniform vec2 res;
    void main(){gl_Position=vec4((xy/res*2.-1.)*vec2(1.,-1.),0.,1.);v=uv;color=col;}
   `],[gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D grain;
    uniform sampler2D image;
    uniform float clock;
    uniform vec2 pixel;
    varying vec2 v;varying vec4 color;
    void main(){
     float a; float d=dot(v,v);vec3 col=color.rgb;
     if(color.a>4.5){
      vec2 box=abs(v);
      float k=length(pow(box,vec2(1.55)));
      gl_FragColor=vec4(0.,0.,0.,col.r*(1.-smoothstep(.24,1.,k)));
      return;
     }
     if(color.a<.5){
      float f=max(0.,1.-d);
      a=f*f*(.14+1.45/(1.+d*52.));
     }else if(color.a<1.5){
      float t=1.-abs(v.y);
      a=t*t*(.42+1.05*t*t*t)*(.67+.33*v.x);
     }else if(color.a<2.5){
      float f=max(0.,1.-d);a=f*f*f/(1.+d*3.);
     }else if(color.a<3.5){
      float f=max(0.,1.-d);
      vec2 tc=gl_FragCoord.xy*pixel;
      vec2 wind=vec2(-.006,.002)*clock;
      vec2 pos=tc*vec2(1.87,1.16)+wind;
      float n=texture2D(grain,pos+v*.095).r;
      float h=texture2D(grain,pos*2.42+v*.21+wind*.9).r;
      float cloud=smoothstep(.23,.79,n*.65+h*.35);
      a=f*f*cloud*(.29+cloud*1.25);
     }else{
      // The light texture contains the real bursts rendered this frame.
      // A compressed reflection is broken into ripples by two moving wave fields.
      vec2 uv=gl_FragCoord.xy*pixel;
      float depth=clamp((v.y+1.)*.5,0.,1.);
      float wave=texture2D(grain,vec2(uv.x*2.5,depth*4.9+clock*.105)).r-.5;
      vec2 q=vec2(uv.x*1.47-wave*.032,depth*2.83-clock*.084);
      float rough=texture2D(grain,q).g;
      float b=texture2D(grain,q*vec2(3.4,1.68)+clock*.063).g;
      vec2 at=vec2(uv.x+(.016+.046*depth)*(wave+(b-.5)*.73),
                    .156+.785*depth+.32*wave+.11*(rough-.5));
      vec2 tap=vec2(.006+.011*depth,.013);
      vec3 l=texture2D(image,at).rgb*.34;
      l+=texture2D(image,at+tap).rgb*.19+texture2D(image,at-tap).rgb*.19;
      tap.y=-.029;
      l+=texture2D(image,at+tap).rgb*.14+texture2D(image,at-tap).rgb*.14;
      float f=.27+smoothstep(.29,.86,rough*.68+b*.32)*.85;
      gl_FragColor=vec4(l*f*(.77-.37*depth),1.);
      return;
     }
     gl_FragColor=vec4(col*a,1.);
    }
   `]]){
    const s=gl.createShader(type);gl.shaderSource(s,body);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)
   }
   gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
   gl.useProgram(prog);this.res=gl.getUniformLocation(prog,'res');this.buf=new Float32Array(16000*32);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,this.buf.byteLength,gl.DYNAMIC_DRAW);
   let ids=new Uint16Array(16000*6);
   for(let i=0,j=0;i<64000;i+=4){ids[j++]=i;ids[j++]=i+1;ids[j++]=i+2;ids[j++]=i+2;ids[j++]=i+3;ids[j++]=i}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ids,gl.STATIC_DRAW);
   for(let [k,s,n] of [['xy',2,0],['uv',2,8],['col',4,16]]){
    let loc=gl.getAttribLocation(prog,k);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,s,gl.FLOAT,false,32,n)
   }
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,1);this.n=0;
   this.clock=gl.getUniformLocation(prog,'clock');this.pixel=gl.getUniformLocation(prog,'pixel');
   const texture=(i,wrap)=>{
    const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.uniform1i(gl.getUniformLocation(prog,i?'image':'grain'),i);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,wrap);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    return tex
   };
   texture(0,gl.REPEAT);
   const rng=seedRnd(505355),noise=new Float32Array(65536),texels=new Uint8Array(65536*4);
   for(let cells=5;cells<256;cells*=2){
    const grid=Float32Array.from({length:cells*cells},()=>rng()-.5),amp=.94*Math.pow(5/cells,.63);
    for(let j=0;j<256;j++){
     let v=j*cells/256,b=Math.floor(v),f=ease(v-b),lo=b*cells,hi=(b+1)%cells*cells;
     for(let i=0;i<256;i++){
      let u=i*cells/256,a=Math.floor(u),ac=(a+1)%cells,k=ease(u-a);
      noise[j*256+i]+=amp*mix(mix(grid[lo+a],grid[lo+ac],k),mix(grid[hi+a],grid[hi+ac],k),f)
     }
    }
   }
   for(let j=0;j<noise.length;j++){
    texels[4*j]=clamp(.5+.9*noise[j])*255;texels[4*j+1]=rng()*255;texels[4*j+3]=255;
   }
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,texels);
   this.reflect=texture(1,gl.CLAMP_TO_EDGE);
   c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.fallback();this.resize()},{once:true});
  }catch(e){this.fallback()}
 }
 fallback(){
  this.gl=null;let c=canvas(1,1);c.id='lights';this.c.replaceWith(c);this.c=c;this.g=c.getContext('2d',{alpha:false});this.cache=new Map()
 }
 resize(){const gl=this.gl,c=this.c;let d=Math.min(D,1.6);
  if(gl){c.width=Math.round(W*d);c.height=Math.round(H*d);gl.viewport(0,0,c.width,c.height);gl.uniform2f(this.res,W,H);
   gl.uniform2f(this.pixel,1/c.width,1/c.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,c.width,c.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
  else{size(c,Math.min(1.2,d));this.g.lineCap='round'}
 }
 begin(){if(this.gl){this.gl.clear(this.gl.COLOR_BUFFER_BIT);this.gl.uniform1f(this.clock,now)}else{const g=this.g;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter'}}
 shade(x,y,w,h,strength){
  if(strength<.01)return;
  if(this.gl){
   this.flush();const gl=this.gl;gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
   this.quad(x-w,y,x+w,y,0,h,cream,strength,5);
   this.flush();gl.blendFunc(gl.ONE,gl.ONE)
  }else{
   const g=this.g;g.save();g.globalAlpha=1;g.globalCompositeOperation='source-over';g.translate(x,y);g.scale(1,h/w);
   halo(g,0,0,w,'0,0,0',strength,.91);g.restore()
  }
 }
 present(){
  this.flush();const gl=this.gl;
  if(!gl||quality<.51||(!shells.length&&!rockets.length&&!photo))return;
  gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,this.c.width,this.c.height);
  this.quad(0,H*.924,W,H*.924,0,H*.076,white,1,4);this.flush()
 }
 flush(){if(!this.gl||!this.n)return;const gl=this.gl;gl.bufferSubData(gl.ARRAY_BUFFER,0,this.buf.subarray(0,this.n));gl.drawElements(gl.TRIANGLES,this.n/32*6,gl.UNSIGNED_SHORT,0);this.n=0}
 quad(a,b,x,y,dx,dy,c,z,t){
  if(this.n>=this.buf.length)this.flush();
  const f=this.buf,R=c[0]*z,G=c[1]*z,B=c[2]*z;let i=this.n;
  for(let j=0;j<4;j++){
   const s=j<2?-1:1; f[i++]=(j==0||j==3?a:x)+dx*s;f[i++]=(j==0||j==3?b:y)+dy*s;
   f[i++]=(j==0||j==3?-1:1);f[i++]=s;
   f[i++]=R;f[i++]=G;f[i++]=B;f[i++]=t;
  }
  this.n=i
 }
 dot(x,y,rad,c,z=1,t=0,sy=rad){
  if(z<.008||x< -rad||x>W+rad||y< -sy||y>H+sy)return;
  if(this.gl){this.quad(x-rad,y,x+rad,y,0,sy,c,z,t);return}
  const g=this.g;
  if(!t&&rad<5){
   // Tiny embers use a single subpixel dab instead of a resampled texture.
   const d=Math.max(.83,.55*rad);
   g.globalAlpha=clamp(z*.91);g.fillStyle=c.css||(c.css='rgb('+c.map(v=>Math.round(v*255)).join()+')');
   g.fillRect(x-d*.5,y-d*.5,d,d);return
  }
  let bucket=this.cache.get(c);
  if(!bucket){bucket=[];this.cache.set(c,bucket)}
  let im=bucket[t];
  if(!im){let d=t?96:32;im=canvas(d,d);const b=im.getContext('2d'),h=d/2,gr=b.createRadialGradient(h,h,0,h,h,h);
   for(const s of [0,.09,.2,.35,.55,.8,1]){let f=1-s*s,val=t?f*f*f/(1+s*s*3):f*f*(.14+1.45/(1+s*s*52));gr.addColorStop(s,'rgba('+c.map(v=>Math.round(v*255)).join()+','+clamp(val)+')')}
   b.fillStyle=gr;b.fillRect(0,0,d,d);bucket[t]=im}
  g.globalAlpha=clamp(z);g.drawImage(im,x-rad,y-sy,rad*2,sy*2)
 }
 line(a,b,x,y,w,c,z){
  if(z<.009)return;
  if(this.gl){const dx=x-a,dy=y-b,q=w/Math.sqrt(.0001+dx*dx+dy*dy);this.quad(a,b,x,y,-dy*q,dx*q,c,z,1)}
  else{const g=this.g;g.globalAlpha=clamp(z*.84);g.strokeStyle=c.css||(c.css='rgb('+c.map(v=>Math.round(v*255)).join()+')');g.lineWidth=w*.76;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()}
 }
 flare(x,y,s,c,v){
  this.dot(x,y,s*2,c,v*.33,2);this.dot(x,y,s*.55,white,v*1.4);
  this.dot(x,y,s*1.6,c,v*.82,2,1.45*U);this.dot(x,y,1.35*U,white,v*.68,2,s)
 }
}
const p=new Painter($('#lights'));
