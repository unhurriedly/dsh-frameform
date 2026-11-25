window.makePhaseUI=function(track,getCfg,onChange){
 const parts=Array.from(track.children).filter(el=>el.tagName==='DIV');
 const legend=document.createElement('div');legend.className='phase-values';track.after(legend);
 const values=parts.map(()=>{const s=document.createElement('span');legend.append(s);return s});
 const handles=[0,1].map(i=>{
  const h=document.createElement('button');h.type='button';h.className='phase-handle';h.setAttribute('role','slider');track.append(h);
  let drag=null;
  function set(value){const c=getCfg();if(!c)return;const cuts=[...MotionEngine.phaseBounds(c)],lo=i?cuts[0]+.02:.02,hi=i?.98:cuts[1]-.02;
   cuts[i]=Math.max(lo,Math.min(hi,Math.round(value*1000)/1000));c.phaseTiming={...c.phaseTiming,[c.textEffect||'base']:cuts};onChange();}
  h.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||!getCfg())return;e.preventDefault();h.focus();h.setPointerCapture(e.pointerId);drag={c:getCfg(),p:e.pointerId,start:e.clientX,cut:MotionEngine.phaseBounds(getCfg())[i]}};
  h.onpointermove=e=>{if(drag&&drag.c===getCfg()&&e.pointerId===drag.p)set(drag.cut+(e.clientX-drag.start)/track.getBoundingClientRect().width)};
  h.onlostpointercapture=()=>{drag=null};h.onkeydown=e=>{if(!getCfg()||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();set(MotionEngine.phaseBounds(getCfg())[i]+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?.05:.01))};return h;
 });
 return (c,labels)=>{const [a,b]=MotionEngine.phaseBounds(c),bounds=[0,a,b,1];parts.forEach((el,i)=>{const width=bounds[i+1]-bounds[i],value=(width*c.duration).toFixed(2)+'s',ratio=+(width*100).toFixed(1)+'%';el.style.left=100*bounds[i]+'%';el.style.width=100*width+'%';el.textContent=labels[i];el.title=`${labels[i]} · ${value} · ${ratio}`;values[i].textContent=`${labels[i]} ${value} · ${ratio}`});handles.forEach((h,i)=>{const pos=bounds[i+1]*100;h.style.left=pos+'%';h.title=`调整${labels[i]}与${labels[i+1]}的时长`;h.setAttribute('aria-label',h.title);h.setAttribute('aria-valuenow',pos.toFixed(1));h.setAttribute('aria-valuemin',i?(a*100+2).toFixed(1):'2');h.setAttribute('aria-valuemax',i?'98':(b*100-2).toFixed(1));h.setAttribute('aria-valuetext',(pos*c.duration/100).toFixed(2)+' 秒')})};
};