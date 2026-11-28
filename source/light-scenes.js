(() => {
  'use strict';
  const clamp = x => Math.max(0, Math.min(1, x));
  const step = (t,a,b) => { const u=clamp((t-a)/(b-a)); return u*u*(3-2*u); };
  const mix = (a,b,u) => a+(b-a)*u;
  const font = 'Arial, "PingFang SC", "Microsoft YaHei", sans-serif';
  function text(g,s,x,y,size,color,weight=500,max) {
    g.fillStyle=color; g.font=`${weight} ${size}px ${CardFonts.family(g,font,size>=30)}`;
    if (max>0) g.fillText(String(s),x,y,max); else g.fillText(String(s),x,y);
  }
  function rect(g,x,y,w,h,color) { g.fillStyle=color; g.fillRect(x,y,w,h); }
  function shape(g,x,y,w,h,r) { g.beginPath(); g.roundRect(x,y,w,h,r); }
  function image(g,img,w,h) {
    if (!img || img.complete===false) return false;
    const iw=img.naturalWidth??img.videoWidth??img.width, ih=img.naturalHeight??img.videoHeight??img.height;
    if (!(iw>0 && ih>0)) return false;
    const k=Math.max(w/iw,h/ih);
    g.drawImage(img,(iw-w/k)/2,(ih-h/k)/2,w/k,h/k,0,0,w,h); return true;
  }
// A referenced stage shows only the other card's material, never its layout.
  function drawMedia(g,m,t,x,y,w,h){
    const clip=m.clip;
    if(clip&&Array.isArray(clip.frames)&&clip.frames.length){
      const fps=clip.fps>0?clip.fps:24,d=clip.duration>0?clip.duration:clip.frames.length/fps;
      const f=clip.frames[Math.min(clip.frames.length-1,Math.max(0,Math.floor(((t*d)%d)*fps)))];
      if(f){g.save();g.translate(x,y);image(g,f,w,h);g.restore();return}
    }
    const src=m.poster||m.image;
    if(src){g.save();g.translate(x,y);image(g,src,w,h);g.restore()}
  }
  // A cast-iron bell: a continuous arched handle, an enamel body and a stamped plate.
  function bell(g,x,y,scale) {
    g.save(); g.translate(x,y); g.scale(scale,scale); g.rotate(-.19);
    const iron=g.createLinearGradient(-125,-90,112,95);
    [[0,'#111716'],[.13,'#56605b'],[.22,'#a1a6a0'],[.33,'#4c514c'],[.67,'#232825'],[1,'#080b09']].forEach(([n,c])=>iron.addColorStop(n,c));
    g.beginPath();g.moveTo(-76,-16);g.bezierCurveTo(-125,-157,-90,-175,0,-175);g.bezierCurveTo(98,-175,126,-153,77,-12);
    g.lineWidth=39;g.lineCap='round';g.strokeStyle=iron;g.stroke();
    const body=g.createRadialGradient(-61,-36,1,13,52,141);
    [[0,'#838980'],[.32,'#515952'],[.69,'#282d28'],[.92,'#151915'],[1,'#323a32']].forEach(([n,c])=>body.addColorStop(n,c));
    g.fillStyle=body;g.beginPath();g.moveTo(-55,-54);g.bezierCurveTo(-146,-40,-152,98,-79,135);g.quadraticCurveTo(-8,157,78,132);g.bezierCurveTo(159,92,127,-39,63,-52);g.quadraticCurveTo(0,-69,-55,-54);g.fill();
    // Deterministic stippling, clipped to the casting.
    g.save();g.clip(); let seed=319;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<740;i++){const a=rnd()*265-132,b=rnd()*210-65;rect(g,a,b,1.6,1,rnd()>.5?'#ffffff23':'#00000030');}g.restore();
    g.textAlign='center';text(g,'24',4,36,50,'#adb3a4',800);text(g,'KILOGRAMS',4,64,9,'#bfc5b4',700);g.restore();
  }
  function web(g,img,cx,cy,width) {
    g.save();g.translate(cx-width/2,cy-width*9/32);g.scale(width/960,width/960);
    shape(g,0,0,960,540,13);g.fillStyle='#1a201b';g.shadowColor='#10201326';g.shadowBlur=14;g.shadowOffsetY=4;g.fill();g.shadowBlur=0;g.shadowOffsetY=0;g.clip();
    if(!image(g,img,960,540)) {
      rect(g,0,0,960,540,'#d7f84b');
      // Concentric track markings make a continuous field behind the equipment.
      g.save();g.translate(846,235);g.rotate(-.58);g.strokeStyle='#a0ba38';g.lineWidth=2;
      for(let i=0;i<8;i++){shape(g,-162-i*19,-342-i*19,324+i*38,684+i*38,162+i*19);g.stroke();}g.restore();
      rect(g,0,0,960,55,'#191e19');text(g,'FORM / LAB',27,29,25,'#eef3e7',900);
      text(g,'TRAINING SYSTEMS',403,29,11,'#c2c6bb',700);text(g,'EQUIPMENT',564,29,11,'#c2c6bb',700);text(g,'JOIN THE CLUB  ↗',818,29,12,'#daf54b',700);
      text(g,'01   /   STRENGTH SERIES',31,96,15,'#394431',700);
      text(g,'BUILD',25,173,110,'#171c16',900);text(g,'STRENGTH.',25,266,97,'#171c16',900,560);
      text(g,'Engineered for everyday athletes.',32,335,21,'#263023',500);
      rect(g,32,371,196,45,'#1a2019');text(g,'Explore the program   ↗',45,394,15,'#f1f4e9',700);
      bell(g,751,286,1.07);
      rect(g,0,467,960,73,'#eef0e5');text(g,'F/L',30,505,29,'#232920',900);text(g,'THE TRAINING INDEX',100,505,15,'#232920',700);
      text(g,'01  /  CONTROL',506,505,13,'#434a40',700);text(g,'02  /  ENDURANCE',718,505,13,'#434a40',700);
    }
    g.restore();
  }
  function reference(g,i,img,x,y,w,h,a) {
    if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x+w/2,y+h/2+18*(1-a));g.scale(.85+.15*a,.85+.15*a);g.translate(-w/2,-h/2);shape(g,0,0,w,h,9);g.clip();
    if(!image(g,img,w,h)){
      rect(g,0,0,w,h,['#d7f84b','#b0b9ae','#262d29'][i]);
      if(i===0){g.save();g.translate(w*.46,h*.65);g.rotate(-.65);g.strokeStyle='#434b26';g.lineWidth=w*.022;for(let j=0;j<7;j++){let r=w*(.18+j*.08);shape(g,-r,-r*2.3,2*r,4.6*r,r);g.stroke();}g.restore();}
      if(i===1)bell(g,w*.48,h*.62,w/272);
      if(i===2){text(g,'F/L',w*.06,h*.51,w*.50,'#eef0df',900,w*.9);rect(g,w*.08,h*.82,w*.79,2,'#d7f84b');}
      text(g,`REF. 0${i+1}`,w*.07,h*.1,w*.08,i===2?'#e8eadd':'#243023',700);
    }g.restore();
  }
  function grid(w,h) {
    const total=Math.min(w*.88,1190),cw=total*.61;
    return {left:(w-total)/2,cx:(w+total-cw)/2,cy:h/2,cw,label:total*.33};
  }
  function logo(g,c,key,x,y,size) {
    if(size>0 && typeof window.drawStoryLogo==='function') { g.save();window.drawStoryLogo(g,c,key,x,y,size);g.restore(); }
  }
  function stages(g,c,t,w,h,r) {
    const {left,cx,cy,cw,label}=grid(w,h), names=MotionEngine.stageLabels(c.text), count=names.length;
    if(!count)return;
    const ix=Math.min(count-1,Math.floor(t*count)), beat=t*count-ix;
    const visible=Math.min(count,7),start=Math.max(0,Math.min(count-visible,ix-Math.floor(visible/2)));
    const fs=Math.min(55*r,label*.24,h*.76/(visible*1.55));
    for(let j=0;j<visible;j++){const i=j+start;text(g,names[i],left,cy+(j-(visible-1)/2)*fs*1.55,fs,i===ix?(c.color||'#222421'):'#afb2ad',c.weight||600,label)}
    const aspect=w/h,bw=Math.min(cw,h*.72*aspect),bh=bw/aspect,bx=cx-bw/2,by=cy-bh/2;
    g.save();g.beginPath();g.roundRect(bx,by,bw,bh,14);g.clip();
    const media=c.stageMedia?.[ix],linked=!!(c.stageLinks&&Object.prototype.hasOwnProperty.call(c.stageLinks,ix));
    if(media)drawMedia(g,media,beat,bx,by,bw,bh);
    else{g.fillStyle='#e7e8e6';g.fillRect(bx,by,bw,bh);
      if(linked&&!c.stageImages?.[ix]){g.save();g.fillStyle='#9aa09a';g.textAlign='center';g.font=`500 ${Math.max(15,24*r)}px ${CardFonts.family(g,font,false)}`;g.fillText('该分镜暂无图片素材',bx+bw/2,by+bh/2);g.restore()}
      else image(g,c.stageImages?.[ix],bw,bh)}
    g.restore();
  }
  function summary(g,c,t,w,h,r){
    const {cx,cy,cw}=grid(w,h), rows=String(c.bullets??'完成响应式首页设计\n整合训练内容与视觉系统').split(/\r?\n/).map(s=>s.replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean);
    const width=Math.min(w*.83,965,h*.92), scale=Math.min(r,1.65,(h*.85-width*9/16)/(152+rows.length*43)),panel=(152+rows.length*43)*scale,gap=26*scale,cardH=width*9/16;
    const top=(h-cardH-panel-gap)/2, q=step(t,0,.43);
    web(g,c.design,mix(cx,w/2,q),mix(cy,top+cardH/2,q),mix(cw,width,q));
    const a=step(t,.27,.52);if(!a)return;const x=(w-width)/2,y=top+cardH+gap+(1-a)*20;
    g.save();g.globalAlpha*=a;shape(g,x,y,width,panel,13);g.fillStyle='#f6f7f5';g.fill();
    const px=x+30*scale,ink=c.color||'#252824',headingY=y+42*scale;
    logo(g,c,'codex',px+17*scale,headingY,34*scale);text(g,c.text||'为 1m 24s 工作',px+49*scale,headingY,30*scale,ink,c.weight||600,width-112*scale);
    rows.forEach((s,i)=>{g.save();g.globalAlpha*=step(t,.41+.20*i/rows.length,.59+.20*i/rows.length);const by=y+(89+i*43)*scale;g.beginPath();g.arc(px+5*scale,by,3.2*scale,0,Math.PI*2);g.fillStyle='#747a72';g.fill();text(g,s,px+25*scale,by,25*scale,ink,400,width-86*scale);g.restore();});
    const fy=y+panel-31*scale,footer=String(c.footer??`已编辑 ${c.fileCount??3} 个文件`);if(footer.trim()){g.globalAlpha*=step(t,.63,.83);const maxW=width-60*scale;let fs=22*scale;g.font=`500 ${fs}px ${CardFonts.family(g,font,false)}`;const fw=g.measureText(footer).width;if(fw>maxW)fs=Math.max(12*scale,fs*maxW/fw);rect(g,px,fy-29*scale,maxW,1,'#d9dcd6');text(g,footer,px,fy,fs,'#666c64',500,maxW)}g.restore();
  }
  window.drawLightScene=function(g,c,t,w,h){
    const sc=Number(c.scene);if(![8,9,10,11].includes(sc))return;
    t=clamp(Number(t)||0);const r=Math.max(.1,(Number(c.size)||96)/96),mark=Math.min(148*r,w*.30,h*.30);
    g.save();try{
      g.textBaseline='middle';g.textAlign='left';
      if(sc===8)stages(g,c,t,w,h,r);
      if(sc===9)summary(g,c,t,w,h,r);
      if(sc===10){const u=clamp((t-.15)/.65);if(u>0){const k=1-Math.exp(-7*u)*Math.cos(12*u)*(1-u);logo(g,c,'codex',w/2,h/2,mark*k);}}
      if(sc===11){const q=step(t,.035,.37),show=step(t,.12,.43),caption=step(t,.33,.53),close=1-step(t,.89,1),y=h/2-mark*.24*q;
        g.globalAlpha*=close;logo(g,c,'codex',w/2-mark*.66*q,y,mark);
        if(show){g.save();g.globalAlpha*=show;logo(g,c,'openmotion',w/2+mark*.66,y+mark*.13*(1-show),mark);g.restore();}
        if(caption){g.globalAlpha*=caption;g.textAlign='center';text(g,c.text??'Made using Openmotion',w/2,y+mark*.93,Math.min(38*r,mark*.35),c.color||'#242623',c.weight||500,w*.88);}
      }
    }finally{g.restore();}
  };
})();
