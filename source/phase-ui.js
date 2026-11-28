window.makePhaseUI=function(track,getCfg,onChange){
 const cursor=track.querySelector('#cursor');
 const legend=document.createElement('div');legend.className='phase-values';track.after(legend);
 const tip=document.createElement('span');tip.className='phase-tip';tip.hidden=true;track.append(tip);
 const MIN=.015;
 Array.from(track.children).forEach(el=>{if(el.tagName==='DIV')el.remove()});
 let segments=[],values=[],handles=[],count=-1,names=[];

 function show(k,bounds){
  const a=k?bounds[k-1]:0,b=k<bounds.length-1?bounds[k+1]:1;
  tip.textContent=`${names[k]||''} ${Math.round((bounds[k]-a)*100)}% · ${names[k+1]||''} ${Math.round((b-bounds[k])*100)}%`;
  tip.style.left=(bounds[k]*100)+'%';tip.hidden=false;
 }
 function write(c,bounds,at){
  c.phaseTiming={...c.phaseTiming,[MotionEngine.phaseKey(c)]:bounds};
  onChange(at);
 }
 function edit(k,next){
  const c=getCfg();if(!c)return;
  const bounds=[...MotionEngine.phaseBounds(c)];
  if(k<0||k>=bounds.length)return;
  const left=k?bounds[k-1]+MIN:MIN,right=k<bounds.length-1?bounds[k+1]-MIN:1-MIN;
  bounds[k]=Math.max(left,Math.min(right,Math.round(next*1000)/1000));
  show(k,bounds);
  write(c,bounds,bounds[k]);
 }
 function bind(h,k){
  let drag=null;
  h.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||!getCfg())return;
   e.preventDefault();h.focus();h.setPointerCapture(e.pointerId);
   drag={c:getCfg(),p:e.pointerId,start:e.clientX,from:MotionEngine.phaseBounds(getCfg())[k]};
  };
  h.onpointermove=e=>{
   if(!drag||drag.c!==getCfg()||e.pointerId!==drag.p)return;
   edit(k,drag.from+(e.clientX-drag.start)/Math.max(1,track.getBoundingClientRect().width));
  };
  h.onlostpointercapture=()=>{drag=null;tip.hidden=true};
  h.onblur=()=>{tip.hidden=true};
  h.onkeydown=e=>{
   if(!getCfg()||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();
   const now=MotionEngine.phaseBounds(getCfg())[k];
   edit(k,e.key==='Home'?0:e.key==='End'?1:now+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?.05:.01));
  };
 }
 function build(n){
  segments.forEach(el=>el.remove());handles.forEach(el=>el.remove());
  segments=[];values=[];handles=[];legend.replaceChildren();
  for(let i=0;i<n;i++){
   const el=document.createElement('div');track.insertBefore(el,cursor);segments.push(el);
   const s=document.createElement('span');legend.append(s);values.push(s);
  }
  for(let i=0;i<n-1;i++){
   const h=document.createElement('button');h.type='button';h.className='phase-handle';
   h.setAttribute('role','slider');h.dataset.boundary=String(i);bind(h,i);
   track.append(h);handles.push(h);
  }
  count=n;
 }
 return (c,labels)=>{
  labels=Array.isArray(labels)?labels:[];
  names=labels;
  if(labels.length!==count)build(labels.length);
  const bounds=[0,...MotionEngine.phaseBounds(c),1];
  segments.forEach((el,i)=>{
   const width=bounds[i+1]-bounds[i],value=(width*c.duration).toFixed(2)+'s',ratio=(width*100).toFixed(1)+'%';
   el.style.left=100*bounds[i]+'%';el.style.width=100*width+'%';
   el.textContent=labels[i]||'';el.title=`${labels[i]} · ${value} · ${ratio}`;
   el.hidden=!labels[i];
   values[i].textContent=labels[i]?`${labels[i]} ${value} · ${ratio}`:'';
  });
  handles.forEach((h,i)=>{
   const pos=bounds[i+1]*100;
   h.style.left=pos+'%';
   h.title=`拖动调整${labels[i]}与${labels[i+1]}的时长`;
   h.setAttribute('aria-label',h.title);
   h.setAttribute('aria-valuenow',pos.toFixed(1));
   h.setAttribute('aria-valuemin',(i?bounds[i]*100+2:2).toFixed(1));
   h.setAttribute('aria-valuemax',(i<bounds.length-2?bounds[i+2]*100-2:98).toFixed(1));
   h.setAttribute('aria-valuetext',(pos*c.duration/100).toFixed(2)+' 秒');
   h.hidden=!labels[i]||!labels[i+1];
  });
 };
};
