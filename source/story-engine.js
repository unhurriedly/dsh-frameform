(() => {
  const original = window.MotionEngine;
  const rows = [
    ['标题入场','OttoPlex Harness',4,'入场|停留|出场'],
    null, // Retired scene ID; keep the remaining scene IDs stable.
    ['粒子聚盘','',3,'粒子扩散|圆盘成形|收束'],
    ['标志与标题','Codex will help you',3,'缩放|标题入场|停留'],
    ['圆盘化形','随意操作',3,'标题淡出|圆盘拉伸|输入栏'],
    ['输入需求','帮我为健身应用建一个着陆页，避免 AI 的粗糙，我附上一些截图参考，请查看并获得灵感',6,'开始输入|自动换行|光标'],
    ['附件与发送','',3,'附件弹入|就绪|发送闪白'],
    ['设计进行时','思考 / 查看参考 / 制作设计',5,'思考|查看参考|制作设计'],
    ['工作摘要','为 1m 24s 工作',4,'设计预览|工作摘要|文件统计'],
    ['标志回弹','',2,'留白|放大|回弹'],
    ['联合署名','Made using Openmotion',4,'并列|署名|收幕'],
    ['视频聚焦','东京浅草，一日漫游',5,'画面展开|标题浮现|提示停留']
  ];
  const presets=rows.flatMap((row,i)=>{
    if(!row)return [];
    const [name,text,duration,phases]=row;
    return {...original.presets[0],scene:i+1,name,text,duration,phases:phases.split('|'),bg:i>=2&&i<=6?'#131313':'#ffffff',color:i>=2&&i<=6?'#ffffff':'#242424',bullets:'完成健身应用着陆页布局\n整合参考图与视觉风格\n适配桌面和移动端',fileCount:3,footer:'已编辑 3 个文件'};
  });
  presets[0].textEffect='diagonal';
  presets.find(c=>c.scene===12).hint='旅行灵感 · 东京，日本';
  window.drawStoryLogo=(g,c,type,x,y,s)=>{if(!(s>0))return;const im=c[type];if(im?.naturalWidth){const f=s/Math.max(im.naturalWidth,im.naturalHeight);g.drawImage(im,x-im.naturalWidth*f/2,y-im.naturalHeight*f/2,im.naturalWidth*f,im.naturalHeight*f);return}g.save();g.translate(x,y);g.scale(s/100,s/100);g.strokeStyle=g.fillStyle='#171817';g.lineCap=g.lineJoin='round';g.lineWidth=8;if(type==='codex'){g.beginPath();g.roundRect(-44,-36,88,72,19);g.stroke();g.beginPath();g.moveTo(-25,-12);g.lineTo(-12,0);g.lineTo(-25,12);g.moveTo(0,13);g.lineTo(21,13);g.stroke()}else{for(let i=0;i<3;i++){g.beginPath();g.moveTo(-45+i*29,28);g.lineTo(-32+i*29,-28);g.lineTo(-11+i*29,-28);g.lineTo(-24+i*29,28);g.fill()}}g.restore()};
  function draw(canvas,c,t){if(c.sequence){let s=t*c.duration;for(let i=0;i<c.sequence.length;i++){const sc=c.sequence[i];if(s<sc.duration||i===c.sequence.length-1)return draw(canvas,sc,Math.min(1,s/sc.duration));s-=sc.duration}}
    CardFonts.use(canvas.getContext('2d'),c);
    const clock=t;
    t=animationTime(c,t);
    if(c.scene<=2)return original.draw(canvas,c,c.scene===2?Math.min(1,t*1.08):t);
    const g=canvas.getContext('2d'),scale=Math.min(canvas.width,canvas.height)/1080,w=canvas.width/scale,h=canvas.height/scale;g.save();try{g.setTransform(scale,0,0,scale,0,0);g.fillStyle=c.bg;g.fillRect(0,0,w,h);if(c.image?.naturalWidth){const im=c.image,f=Math.max(w/im.naturalWidth,h/im.naturalHeight);g.drawImage(im,(w-im.naturalWidth*f)/2,(h-im.naturalHeight*f)/2,im.naturalWidth*f,im.naturalHeight*f)}(c.scene===12?window.drawVideoFocus:c.scene<=7?window.drawDarkScene:window.drawLightScene)(g,c,Math.min(1,Math.max(0,t)),w,h,clock)}finally{g.restore()}}
  function stageLabels(text){
    return String(text ?? '').split(/[\\/／＼\r\n]+/u).map(s=>s.trim()).filter(Boolean);
  }
  function phaseKey(c){
    return c.scene===8 ? 'stages'+(stageLabels(c.text).length||1) : (c.textEffect||'base');
  }
  function nativeBounds(c){
    if(c.scene===8){const n=stageLabels(c.text).length||1;return Array.from({length:n-1},(_,i)=>(i+1)/n)}
    if(c.scene===1)return c.textEffect==='fly'?[.19,.81]:c.textEffect==='zoom'?[.34,.68]:[.48,.72];
    if(c.scene===7)return [.60,1-.3/c.duration];
    return ({3:[.31,.68],4:[.17,.94],5:[.27,.83],6:[.38,.88],9:[.43,.70],10:[.15,.43],11:[.37,.89],12:[.18,.60]})[c.scene] || [1/3,2/3];
  }
  function phaseBounds(c){
    const stored=c.phaseTiming?.[phaseKey(c)], native=nativeBounds(c);
    return Array.isArray(stored)&&stored.length===native.length?stored:native;
  }
  // Piecewise-linear retiming between the native and the adjusted boundaries.
  function animationTime(c,t){
    const stored=c.phaseTiming?.[phaseKey(c)],native=nativeBounds(c);
    if(!Array.isArray(stored)||stored.length!==native.length||!native.length)return t;
    // Domain is the user's timeline (stored); range is the native keyframe timeline.
    const X=[0,...native,1],A=[0,...stored,1];
    for(let i=0;i<A.length-1;i++){
      if(t<=A[i+1]||i===A.length-2){
        const span=A[i+1]-A[i];
        return span>0?X[i]+(t-A[i])*(X[i+1]-X[i])/span:X[i];
      }
    }
    return t;
  }
  window.MotionEngine={presets,draw,phaseBounds,nativeBounds,stageLabels,phaseKey};
})();