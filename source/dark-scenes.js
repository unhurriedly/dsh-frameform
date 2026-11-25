(() => {
  'use strict';
  const tau=2*Math.PI, clamp=x=>Math.min(1,Math.max(0,x)), mix=(a,b,u)=>a+(b-a)*u;
  const phase=(t,a,b)=>clamp((t-a)/(b-a));
  function ease(t,a,b){const u=phase(t,a,b);return u*u*(3-2*u);}
  const family='system-ui, -apple-system, "PingFang SC", sans-serif';
  const splitter=typeof Intl!=='undefined' && Intl.Segmenter && new Intl.Segmenter(undefined,{granularity:'grapheme'});
  const chars=s=>splitter?Array.from(splitter.segment(s),g=>g.segment):Array.from(s);
  const scale=c=>Math.max(.15,(Number(c.size)||96)/96);
  function opacity(k,a,fn){if(a<=0)return;k.save();try{k.globalAlpha*=a;fn();}finally{k.restore();}}
  function circle(k,x,y,r,fill){k.beginPath();k.arc(x,y,r,0,tau);k.fillStyle=fill;k.fill();}
  function box(k,x,y,w,h,r){k.beginPath();k.roundRect(x,y,w,h,Math.min(r,w/2,h/2));}
  function line(k,...points){k.beginPath();k.moveTo(...points[0]);points.slice(1).forEach(p=>k.lineTo(...p));k.stroke();}
  function logo(k,c,x,y,d,a=1){opacity(k,a,()=>window.drawStoryLogo(k,c,'codex',x,y,d*.58));}
  const grain=i=>{const n=Math.sin(i*78.233+18.4)*43758.5453;return n-Math.floor(n);};
  function reveal(k,c,t,x,y,w,h){
    for(let i=0;i<76;i++){
      const u=phase(t,-.018+grain(i)*.075,.20+grain(i+30)*.11);if(u<=0||t>=.37)continue;
      const a=i*tau/76+(1-u)**2*(grain(i+51)-.5)*1.4;
      const dist=(1-(1-u)**3)*136+Math.sin(Math.PI*u)**2*(18+95*grain(i+80));
      const dx=Math.cos(a),dy=Math.sin(a),px=x+dist*dx,py=y+dist*dy;
      opacity(k,ease(u,0,.12)*(1-ease(t,.29,.37))*(.50+.48*grain(i+82)),()=>{
        k.strokeStyle='#fff';k.lineWidth=1.6+3.1*grain(i+32);const tail=2+12*(1-u)*grain(i+60);
        line(k,[px-tail*dx,py-tail*dy],[px,py]);
      });
    }
    const d=276*(.76+.24*ease(t,0,.30))*(1-.30*ease(t,.68,.92)),r=d/2,inner=(r-4)*(1-ease(t,.34,.59));
    opacity(k,ease(t,.23,.34),()=>{
      if(inner<.001){circle(k,x,y,r,'white');return;}
      k.beginPath();k.arc(x,y,r,0,tau);k.moveTo(x+inner,y);k.arc(x,y,inner,0,tau,true);k.fillStyle='white';k.fill('evenodd');
    });logo(k,c,x,y,d,ease(t,.43,.65));
  }
  function lockup(k,c,w,h){
    const active=+c.scene===4,style=active?c:c.headingStyle||c,text=String((active?c.text:c.heading)??'Codex will help you').replace(/\s+/gu,' ').trim();
    const glyphs=chars(text),d=104,gap=text?24:0;let fs=74*scale(style);
    const font=()=>{k.font=`${style.weight||600} ${fs}px ${CardFonts.family(k,family)}`;};font();
    fs*=Math.min(1,(w*.88-d-gap)/Math.max(1,k.measureText(text).width));font();
    const x=(w-(d+gap+k.measureText(text).width))/2;
    return {x:x+d/2,d,draw(t,alpha){
      if(alpha<=0)return;
      font();k.fillStyle=style.color||'#fff';k.textAlign='left';k.textBaseline='middle';
      let prefix='';glyphs.forEach((g,i)=>{
        const delay=.32*i/Math.max(1,glyphs.length-1),u=ease(t,.17+delay,.62+delay);
        const dx=k.measureText(prefix).width;prefix+=g;
        opacity(k,alpha*u,()=>k.fillText(g,x+d+gap+dx+(1-u)*38,h/2-(1-u)*28));
      });
    }};
  }
  const inputWidth=w=>Math.min(w*.86,1210);
  function wrap(k,glyphs,width){
    const lines=[''];for(const g of glyphs){const i=lines.length-1;
      if(g==='\n')lines.push('');else if(lines[i] && k.measureText(lines[i]+g).width>width)lines.push(g);else lines[i]+=g;
    }return lines;
  }
  function input(k,c,w,h,progress,cursor,pulse,chrome=1,background=true){
    const scene=+c.scene,pw=inputWidth(w),left=(w-pw)/2,cy=h/2;
    const ph=scene===5?c:c.placeholderStyle||c,st=scene===7?c.promptStyle||c:c;
    const source=String((scene===6?c.text:c.promptText)??'').replace(/\r\n?/g,'\n');
    const gs=progress?chars(source):[],shown=gs.slice(0,Math.floor(gs.length*progress));
    const maxText=pw-237,fs=Math.min(70,42*scale(st)),leading=fs*1.38;
    k.font=`${st.weight||500} ${fs}px ${CardFonts.family(k,family,false)}`;
    const rows=wrap(k,shown,maxText),cap=Math.max(1,Math.floor((h*.48-100)/leading));
    const visible=rows.slice(-cap),height=116+(visible.length-1)*leading,top=cy-height/2;
    if(background){box(k,left,top,pw,height,58);k.fillStyle='rgba(255,255,255,.13)';k.fill();k.strokeStyle='rgba(255,255,255,.18)';k.lineWidth=1.6;k.stroke();}
    opacity(k,chrome,()=>{
      k.textAlign='left';k.textBaseline='middle';k.lineWidth=3.8;k.strokeStyle='#e8e8e8';
      const by=top+height-58,plus=left+48,send=left+pw-51,mic=send-73,tx=left+91;
      line(k,[plus-13,by],[plus+13,by]);line(k,[plus,by-13],[plus,by+13]);
      if(!shown.length){k.font=`${ph.weight||500} ${Math.min(70,42*scale(ph))}px ${CardFonts.family(k,family,false)}`;k.fillStyle=ph.color||'#fff';opacity(k,.52,()=>k.fillText(String((scene===5?c.text:c.placeholder)??'随意操作'),tx,cy,maxText));}
      else{k.fillStyle=st.color||'#fff';visible.forEach((row,i)=>k.fillText(row,tx,top+58+i*leading));
        opacity(k,cursor,()=>k.fillRect(tx+k.measureText(visible[visible.length-1]).width+3,by-fs*.5,3,fs));}
      box(k,mic-7,by-17,14,24,7);k.stroke();k.beginPath();k.arc(mic,by,13,0,Math.PI);k.stroke();line(k,[mic,by+13],[mic,by+20]);
      k.save();k.translate(send,by);k.scale(1+.15*pulse,1+.15*pulse);circle(k,0,0,30,'#fafafa');k.strokeStyle='#202020';line(k,[0,13],[0,-12]);line(k,[-10,-2],[0,-12],[10,-2]);k.restore();
    });return {left,top};
  }
  function card(k,img,x,y,i,u){
    opacity(k,u,()=>{
      k.translate(x,y+22*(1-u));k.scale(.92+.08*u,.92+.08*u);
      const a=122,b=100;k.save();box(k,0,0,a,b,12);k.clip();
      const iw=img&&(img.naturalWidth||img.videoWidth||img.width),ih=img&&(img.naturalHeight||img.videoHeight||img.height);
      if(iw&&ih&&img.complete!==false){const z=Math.max(a/iw,b/ih);k.drawImage(img,(a-iw*z)/2,(b-ih*z)/2,iw*z,ih*z);}
      else{
        k.fillStyle=['#cecec6','#a1a8ab','#d5cfc4'][i];k.fillRect(0,0,a,b);k.strokeStyle=['#626760','#525a63','#887e70'][i];k.lineWidth=2;
        for(let j=-4;j<14;j++){k.beginPath();for(let n=0;n<=36;n++){const xx=n*a/36,yy=j*9+16*Math.sin(n*.12+i*1.7+j*.11)+9*Math.cos(n*.25+i);if(n===0)k.moveTo(xx,yy);else k.lineTo(xx,yy);}k.stroke();}
      }k.restore();box(k,0,0,a,b,12);k.strokeStyle='rgba(255,255,255,.4)';k.lineWidth=1.5;k.stroke();
      circle(k,a-2,3,13,'#ebebeb');k.strokeStyle='#282828';k.lineWidth=2.3;line(k,[a-6,-1],[a+2,7]);line(k,[a+2,-1],[a-6,7]);
    });
  }
  window.drawDarkScene=function(k,c,t,w,h){
    t=clamp(t);const scene=+c.scene,x=w/2,y=h/2;
    k.save();try{
      k.lineCap='round';k.lineJoin='round';
      if(scene===3){reveal(k,c,t,x,y,w,h);return;}
      if(scene===4||scene===5){
        const mark=lockup(k,c,w,h);
        if(scene===4){const u=ease(t,0,.65),cx=mix(x,mark.x,u),d=mix(276*.7,mark.d,u);circle(k,cx,y,d/2,'white');logo(k,c,cx,y,d);mark.draw(t,1);return;}
        const u=ease(t,.12,.83),pw=inputWidth(w),bw=mix(mark.d,pw,u),bh=mix(mark.d,116,u),cx=mix(mark.x,x,u);
        if(!u)circle(k,cx,y,mark.d/2,'white');else{box(k,cx-bw/2,y-bh/2,bw,bh,bh/2);k.fillStyle=`rgba(255,255,255,${mix(1,.13,u)})`;k.fill();k.lineWidth=1.6;k.strokeStyle=`rgba(255,255,255,${u*.18})`;k.stroke();}
        logo(k,c,cx,y,mark.d,1-ease(t,0,.28));mark.draw(1,1-ease(t,0,.27));input(k,c,w,h,0,0,0,ease(t,.60,.92),false);return;
      }
      if(scene===6){const u=phase(t,.055,.88),blink=t>.90?1:.5+.5*Math.cos(t*(+c.duration||3)*tau*1.5);input(k,c,w,h,u,blink,0);return;}
      if(scene===7){const duration=Math.max(.3,+c.duration||3),s=phase(t,1-.3/duration,1);
        const layout=input(k,c,w,h,1,1-ease(t,0,.14),Math.sin(Math.PI*phase(s,0,.68)));
        for(let i=0;i<3;i++)card(k,c.refs&&c.refs[i],layout.left+22+i*143,layout.top-125,i,ease(t,.06+i*.13,.34+i*.13));
        opacity(k,ease(s,.47,1),()=>{k.fillStyle='#fff';k.fillRect(0,0,w,h);});
      }
    }finally{k.restore();}
  };
})();
