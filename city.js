/* Seeded skyline. Draw once at resize, in the caller's CSS pixel coordinates. */
window.paintCity = function paintCity(ctx, width, height) {
  if (!(width > 1 && height > 1)) return;
  let seed = 27122026;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = a => a[Math.floor(rand() * a.length)];
  const W = Math.max(810, 820 * width / height), H = 210;
  const sx = width/W, sy = height/820*Math.min(1,.75+.16*width/height);
  const coast = height*.848, depth = (height-coast)/sy;
  const dpr = Math.min(2, Math.max(1, Math.abs(ctx.getTransform().a)));
  const art = document.createElement('canvas');
  art.width = Math.ceil(width*dpr);
  art.height = Math.ceil(H*sy*dpr);
  let c = art.getContext('2d');
  c.setTransform(art.width/W,0,0,art.height/H,0,art.height);
  const ice='#aecaff', gold='#ffbd74', ivory='#fff0c5', lilac='#ab9aff', pink='#fb827e';
  const lightCols = [ice,ice,lilac,gold,gold,ivory];
  const reflections=[];
  function box(x,y,w,h,col,a=1) {
    c.fillStyle=col; c.globalAlpha=a; c.fillRect(x,y,w,h);
  }
  function line(x,y,u,v,col,size=.6,a=1) {
    c.strokeStyle=col; c.globalAlpha=a; c.lineWidth=size;
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  function poly(arr,col,a=1) {
    c.beginPath(); c.moveTo(arr[0],arr[1]);
    for (let p=2;p<arr.length;p+=2) c.lineTo(arr[p],arr[p+1]);
    c.closePath(); c.fillStyle=col; c.globalAlpha=a; c.fill();
  }
  function grad(y1,y2,colors) {
    const g=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function mist(x,y,w,h,col,a) {
    c.save(); c.translate(x,y); c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col); g.addColorStop(.34,col+'7d'); g.addColorStop(1,col+'00');
    box(-1,-1,2,2,g,a); c.restore();
  }
  function lamp(x,y,color,r=1,a=1) {
    mist(x,y,r*5,r*5,color,a*.48);
    box(x-r*.75,y-r*.65,r*1.5,r*1.3,color,a);
    box(x-r*.36,y-r*.3,r*.72,r*.6,ivory,a);
  }
  function pool(x,col,power,length,spread) {
    reflections.push([x,col,power,length,spread]);
  }
  function edge(x) {
    const t=x/W;
    return .28+.72*Math.pow(Math.cos((t-.12)*3.6),2);
  }

  // Faint foothills, then layers of office blocks rising from the harbour mist.
  for(let i=0;i<2;i++){
    const p=[-1,0]; let noise=0;
    for(let x=-2;x<W+10;x+=6){
      noise=.79*noise+(rand()-.5)*5;
      p.push(x,-(37-15*i+edge(x)*(37+9*Math.sin(x*.022+i*2)+6*Math.sin(x*.043))+noise));
    }
    p.push(W+10,0);
    poly(p,i?'#131941':'#1d2550',.5);
  }
  box(0,-102,W,102,grad(-102,0,['#5d75c000','#6688eb15','#d3899880']));
  mist(.18*W,-25,.32*W,112,'#827fe3',.22);
  mist(.69*W,-6,.38*W,87,'#f0a0a2',.16);
  function building(x,w,h,layer) {
    const y=-h, face=['#242b50','#151e3d','#0b122d','#070e22'][layer];
    const facet=['#363868','#222c53','#162346','#0e1731'][layer];
    const col=pick(lightCols), d=rand(), tint=pick([lilac,ice,gold]);
    box(x,y,w,h,face);
    box(x,y,w*(.22+d*.38),h,facet,.76);
    if(rand()<.46){
      box(x+w*.12,y-2,w*.42,2,face);
      if(rand()<.48){
        const mh=2+rand()*8;
        box(x+w*.27,y-mh,.7,mh,face);
        if(rand()<.45) box(x+w*.27,y-mh,1,.9,pink,.74);
      }
    }
    if(rand()<.32) box(x,y,w,.72,tint,.33+rand()*.42);
    const step=layer===0?2.4:2.7+rand()*1.55;
    const colPitch=1.7+rand()*1.45;
    const nw=Math.floor((w-1)/colPitch), wx=(w-(nw-1)*colPitch)/2;
    const lit=layer===0?.15:.18+.25*rand();
    for(let yy=y+2;yy<-1;yy+=step){
      if(rand()<.31) continue;
      const tone=rand()<.24?pick(lightCols):col;
      const a=(.15+rand()*.67)*(layer===0?.48:1);
      if (rand()<.07&&layer>0) {box(x+.8,yy,w-1.6,.7,tone,a*.53);continue}
      for(let j=0;j<nw;j++) if(rand()<lit) {
        box(x+wx-.6+j*colPitch,yy,.65+rand()*.84,.73+rand()*.95,tone,a*(.4+.6*rand()));
      }
    }
    if(layer>0 && h>34 && d>.59){
      box(x+w-.85,y,.7,h*.72,tint,.43);
      if (d>.8) box(x+.6,y,.65,h*.55,tint,.64);
    }
  }
  function blocks(layer,lo,hi,foot,max) {
    for (let x=-12;x<W;) {
      const w=lo+rand()*(hi-lo);
      const h=foot+max*edge(x)*(.1+.9*rand()**1.6);
      building(x,w,h,layer); x+=w+.3+rand()*3;
    }
  }
  blocks(0,4,11,18,55);
  blocks(1,7,17,12,70);
  box(0,-56,W,56,grad(-56,0,['#658aff00','#738cea34']));

  // Angled glass crowns, thin warm metallic ribs and beacons.
  function tower(t,w,h,mode,tint) {
    const x=t*W, L=x-w/2, R=x+w/2, top=-h;
    const side=mode===1?.35:.62, mid=L+w*side;
    const a=mode===0?8:0, b=mode===1?15:0;
    const cut=top+Math.max(a,b), roof=top+Math.min(a,b);
    poly([L,0,L,top+a,R,top+b,R,0],grad(top,0,['#212b56','#0c1430','#151f38']));
    poly([mid,0,mid,top+a+(b-a)*side,R,top+b,R,0], '#080e25',.85);
    for (let y=cut+1;y<-7;y+=3.5) {
      box(L+.8,y,w-1.6,.55,tint,.06+rand()*.22);
      const n=rand();
      for(let i=L+1.5;i<R-1;i+=2.67)
        if (rand()<n*.64) box(i,y,1.15,1.25,n>.87?ivory:tint,.2+rand()*.59);
    }
    if (mode===2) {
      for(let i=0;i<3;i++) {
        const len=w*(.66-i*.21), y=top-5*(i+1);
        box(x-len/2,y,len,5,'#1a2244');
        box(x-len/2,y,len,.75,tint,.86);
        for (let j=x-len/2;j<x+len/2;j+=3)box(j,y,.72,5,tint,.58);
      }
      box(x-.5,top-28,1,13,tint,.65);
      lamp(x,top-28,pink,.88);
    } else if(mode===1) {
      for(let y=cut;y<-24;y+=25){
        line(L+.6,y,R-.6,y+25,tint,.65,.59);
        line(R-.6,y,L+.6,y+25,tint,.6,.36);
      }
    } else {
      for(let i=L+2.5;i<R;i+=3)
        box(i,top+a+(b-a)*(i-L)/w,.55,14,tint,.45);
    }
    line(L,top+a,R,top+b,tint,1.2,.92);
    for(const j of [L,mid,R]) {
      const y=top+a+(b-a)*(j-L)/w;
      box(j,y,.7,-y,tint,.58);
    }
    mist(x,cut,w*1.3,24,tint,.15);
    if(mode!==2){
      const k=a?R:L;
      box(k-.5,roof-11,.95,11,'#0b102e');
      lamp(k,roof-11,pink,.84);
    }
    pool(x,tint,.58,h*.83,w*.68);
  }
  if (W>1080) {
    building(W*.04,32,82,1);
    building(W*.145,18,94,2);
    building(W*.197,33,66,2);
    building(W*.253,25,84,1);
    building(W*.656,29,69,2);
    building(W*.727,22,69,2);
    building(W*.927,33,85,1);
  }
  tower(.046,22,90,2,gold);
  tower(.103,24,133,0,lilac);
  tower(.242,22,112,1,ice);
  tower(.292,17,73,2,gold);
  tower(.635,19,72,2,ice);
  tower(.685,25,126,1,lilac);
  tower(.712,19,99,0,ice);
  tower(.972,26,112,2,gold);

  // Needle tower, with a pair of luminous observation decks.
  {
    const x=W*.172;
    poly([x-16,0,x-3,-136,x+3,-136,x+16,0],'#0b122d');
    for (let i=-1;i<=1;i++) {
      line(x+i*12,0,x+i*2,-135,ice,.85,.73);
      if(i) line(x+i*16,0,x+i*3,-134,lilac,.9,.6);
    }
    for(let y=-125;y<-5;y+=4) box(x-1.2,y,2.4,1.4,gold,.68);
    box(x-1.75,-160,3.5,26,'#18213d');
    box(x-.53,-191,1.06,38,ice,.77);
    for(let y=-178;y<-142;y+=5)box(x-1.2,y,2.4,2,pink,.85);
    for(const [y,r,col] of [[-145,5,ice],[-134,12,gold],[-117,6,lilac],[-60,14,lilac]]) {
      poly([x-r,y,x-r*.44,y-5,x+r*.44,y-5,x+r,y,x+r*.63,y+6,x-r*.63,y+6],'#0e1230');
      box(x-r,y,2*r,1.2,col,.85);
      box(x-r*.76,y+4,1.52*r,.85,col,.92);
      for(let i=-r+1;i<r;i+=2)box(x+i,y+1,1,1.75,ivory,.9);
      mist(x,y,r*2.6,14,col,.35);
    }
    lamp(x,-191,pink,1.35);
    pool(x,gold,.8,depth,8);
    pool(x-4,lilac,.5,depth,8);
  }
  blocks(2,8,23,7,43);
  blocks(3,6,20,3,17);
  box(0,-6,W,6,'#070c1d');
  for(let x=0;x<W;x+=rand()*6+1){
    const a=rand(),col=pick(lightCols);
    box(x,-4-rand()*1.5,.8+rand()*2,1,col,.27+a*.72);
    if(a>.8){
      lamp(x,-5,col,.9+rand()*.53);
      pool(x,col,.3+rand()*.53,13+rand()*depth*.74,4+rand()*6);
    }
  }

  // A long illuminated suspension bridge, spanning the right channel.
  {
    const A=.77*W,B=.921*W, span=B-A, deck=-15;
    const alto=Math.min(93,span*.4);
    const cable=(u)=>deck-9-(alto-9)*(2*u-1)**2;
    for(let j=-1;j<=1;j++){
      const start=A+j*span;
      const lo=j===-1?.5:0, hi=j===1?.5:1;
      let px=start+span*lo, py=cable(lo);
      const count=Math.round(span*(hi-lo)/3.15);
      for(let i=1;i<=count;i++){
        const u=lo+(hi-lo)*i/count,x=start+span*u,y=cable(u);
        line(px,py,x,y,gold,.86,.88);
        if(i%2===0)line(x,y,x,deck,ice,.53,.35);
        box(x-.55,y-.65,1.1,1.3,ivory,.97);
        px=x;py=y;
      }
    }
    for(const x of [A,B]){
      const y=deck-alto;
      poly([x-5,0,x-3.6,y-7,x+3.6,y-7,x+5,0],'#101730');
      box(x-3.6,y-7,1.4,-y+7,gold,.89);
      box(x+2.5,y-7,1.3,-y+7,ice,.85);
      box(x-4,y-7,8,1.4,ivory,.98);
      for(let j=y+3;j<deck;j+=14) box(x-2.4,j,5,1.2,gold,.87);
      lamp(x,y-7,gold,1.75);
      mist(x,deck-4,15,52,gold,.18);
      pool(x,gold,.92,depth,6);
    }
    box(A-span*.5,deck,W,4,'#0a0e20');
    box(A-span*.5,deck,W,1,gold,.85);
    for(let x=A-span*.5;x<W;x+=4.4) {
      box(x,deck-1.25,1.9,1.25,ivory,.93);
      if(rand()>.85)lamp(x,deck,gold,1.1);
    }
  }

  // Sample the skyline in broken and horizontally displaced scanlines.
  c=ctx; c.save(); c.translate(0,coast); c.scale(sx,sy); c.globalAlpha=1;
  c.drawImage(art,0,-H,W,H);
  box(0,0,W,depth,grad(0,depth,['#101934','#0a112b','#040b1d']));
  const dh=1/(sy*dpr);
  for(let y=0;y<depth;y+=dh) {
    const k=y/depth;
    const dx=(rand()-.5)*(6+39*k)+Math.sin(y*.73)*1.9;
    const yy=Math.min(H-2,Math.max(1,y*1.14+(rand()-.5)*(3+19*k)));
    c.globalAlpha=(.53-.34*k)*(.55+rand()*.65);
    c.drawImage(art,0,art.height*(1-yy/H),art.width,1,dx,y,W,dh*1.05);
  }
  for(let i=0;i<1.8*W;i++) {
    const y=depth*rand(), k=y/depth;
    box(rand()*W,y,(4+34*k)*rand(),.42+.72*k,rand()<.55?'#050b21':'#617cc2',rand()*.14);
  }
  c.globalCompositeOperation='lighter';
  for(const [x,col,a,len,breadth] of reflections) {
    mist(x,0,breadth*1.9,len,col,.12*a);
    const num=.45*len;
    for(let i=0;i<num;i++){
      const k=rand()**1.65, y=k*len, size=rand()*(2.4+9*k)+.7;
      const dx=(rand()+rand()+rand()-1.5)*(breadth+10*k);
      box(x+dx-size/2,y,size,.42+rand()*.72,col,a*(1-k)*(.15+.61*rand()));
    }
  }
  c.globalCompositeOperation='source-over';
  box(0,0,W,depth,grad(0,depth,['#04081900','#04081930','#020612a6']));
  c.restore();
};
