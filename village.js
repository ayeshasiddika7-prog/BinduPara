// Adapted from the supplied index.html: exponential scroll easing, DPR-aware
// cover drawing and short-GOP WebCodecs caching. Frame order is always the
// original supplied film. No crossfades, video autoplay, or scroll hijacking.
(() => {
  const BASE='assets/village/';
  const FPS=30, FRAME_COUNT=351, LAST=FRAME_COUNT-1, GOP=12;
  const W=1920,H=1080,MAX_CACHED_GOPS=4;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const smoothstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const navRoutes=['home','learning','careers','marketplace','business'];
  // Time windows are measured from the user-supplied 11.7-second film.
  const windows=[
    [0,0,1.95,2.35],
    [2.30,3.02,3.85,4.38],
    [4.47,5.18,6.30,6.90],
    [7.86,8.75,9.51,10.05],
    [10.12,10.83,20,21]
  ];
  let dispose=()=>{};
  function start(){
    dispose();
    const journey=document.getElementById('village-journey');
    if(!journey)return;
    const stage=journey.querySelector('.village-stage');
    const canvas=journey.querySelector('#stage-canvas');
    const poster=journey.querySelector('.village-poster');
    const fallbackVideo=journey.querySelector('#fallback-video');
    const ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});
    const slides=[...journey.querySelectorAll('[data-village-chapter]')];
    const nav=document.getElementById('nav');
    const header=nav.closest('.site-header');
    const navLinks=[...nav.querySelectorAll('[data-landing-stop]')];
    const directory=document.getElementById('chapter-bulk');
    let currentNav='',directoryVisible=false,navObserver,currentStoryNav=0;
    function slideUnderline(){
      const active=navLinks.find(a=>a.classList.contains('active'));
      if(!active||!nav.getClientRects().length)return;
      const box=nav.getBoundingClientRect(),link=active.getBoundingClientRect();
      nav.style.setProperty('--nav-line-left',(link.left-box.left+nav.scrollLeft)+'px');
      nav.style.setProperty('--nav-line-width',link.width+'px');
    }
    function setNav(route){
      if(currentNav===route)return;
      currentNav=route;
      navLinks.forEach(link=>{
        const active=link.hash==='#'+route;
        link.classList.toggle('active',active);
        if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
      });
      slideUnderline();
      // On narrow phones, keep the active item in view without scrolling the page.
      const active=navLinks.find(link=>link.classList.contains('active'));
      if(active&&nav.scrollWidth>nav.clientWidth+2){
        const left=active.offsetLeft,right=left+active.offsetWidth;
        if(left<nav.scrollLeft||right>nav.scrollLeft+nav.clientWidth)
          nav.scrollTo({left:Math.max(0,left-(nav.clientWidth-active.offsetWidth)/2),behavior:reduced.matches?'instant':'smooth'});
      }
    }
    function syncNav(){
      setNav(directoryVisible?'bulk':navRoutes[currentStoryNav]||'home');
    }
    const controller=new AbortController();
    const listeners=[];
    const cache=new Map(),pending=new Map(),atlasCache=new Map(),atlasPending=new Map(),decoders=new Set();
    let alive=true,mode='loading',currentProgress=0,targetProgress=0,scrollDirection=1;
    let lastTimestamp=0,rafId=0,lastRenderedFrame=-1,activeChapter=-1,captionChapter=-1;
    let width=0,height=0,renderW=0,renderH=0,forceDraw=true;
    let generation=0,modeStarted=false,codecConfig=null,atlasCount=176;
    let nativeLastTime=0,nativeSeeking=false,resizeObserver;
    const on=(el,event,fn,opts)=>{el.addEventListener(event,fn,opts);listeners.push(()=>el.removeEventListener(event,fn,opts))};
    function fetchFile(file){return fetch(BASE+file,{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error(file+' unavailable');return r.arrayBuffer()})}
    function getScrollProgress(){
      const distance=journey.offsetHeight-stage.offsetHeight;
      return distance>0?clamp(-journey.getBoundingClientRect().top/distance):0;
    }
    function cropFocus(time){
      // Use the original camera movement on desktop. For tall screens, follow
      // the subject within that exact frame, avoiding an abrupt mobile crop.
      const points=[[0,.5],[2,.48],[3.5,.30],[4.4,.40],[5.85,.45],[6.9,.48],[8,.62],[9.2,.74],[10,.62],[11.67,.49]];
      for(let i=1;i<points.length;i++){
        const [t,x]=points[i],[a,b]=points[i-1];
        if(time<=t)return lerp(b,x,smoothstep(a,t,time));
      }
      return .49;
    }
    function cropFor(w,h,time){
      const scale=Math.max(renderW/w,renderH/h);
      const sw=renderW/scale,sh=renderH/scale;
      const subject=cropFocus(time);
      // Shift only as far as cropping requires; never add zoom to the footage.
      const sx=clamp(w*subject-sw/2,0,Math.max(0,w-sw));
      return [sx,(h-sh)/2,sw,sh];
    }
    function drawCover(source,sourceW,sourceH,t,sheetOffsetX=0,sheetOffsetY=0){
      const [sx,sy,sw,sh]=cropFor(sourceW,sourceH,t);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,sheetOffsetX+sx,sheetOffsetY+sy,sw,sh,0,0,renderW,renderH);
    }
    function resizeCanvas(){
      const rect=stage.getBoundingClientRect();
      width=Math.max(1,rect.width);height=Math.max(1,rect.height);
      // Limit backing pixels while retaining a full-HD source.
      const dpr=Math.min(window.devicePixelRatio||1,2,2560/width,1800/height);
      renderW=Math.max(1,Math.round(width*dpr));renderH=Math.max(1,Math.round(height*dpr));
      if(canvas.width!==renderW||canvas.height!==renderH){canvas.width=renderW;canvas.height=renderH;forceDraw=true}
      renderCurrent(currentProgress,true);
      onScroll();
    }
    function syncText(time,progress){
      let best=-1,bestAlpha=0;
      for(let i=0;i<slides.length;i++){
        const [a,b,c,d]=windows[i];
        const alpha=(i===0?1:smoothstep(a,b,time))*(1-smoothstep(c,d,time));
        const item=slides[i];
        item.style.setProperty('--copy-alpha',alpha.toFixed(3));
        item.style.setProperty('--copy-shift',((1-alpha)*15).toFixed(1)+'px');
        item.toggleAttribute('data-visible',alpha>.005);
        if(alpha>bestAlpha){bestAlpha=alpha;best=i}
      }
      const active=bestAlpha>.45?best:-1;
      if(active!==activeChapter){
        slides.forEach((slide,i)=>{
          slide.inert=i!==active;
          slide.toggleAttribute('data-active',i===active);
          if(i===active)slide.removeAttribute('aria-hidden');else slide.setAttribute('aria-hidden','true');
        });
        activeChapter=active;
      }
      let label=0;
      if(time>=10.12)label=4;else if(time>=7.86)label=3;else if(time>=4.47)label=2;else if(time>=2.30)label=1;
      if(label!==captionChapter){
        captionChapter=label;
      }
      // The underline changes when the new text actually becomes readable.
      if(active>=0)currentStoryNav=active;
      syncNav();
      stage.dataset.chapter=String(label+1);
      stage.dataset.time=time.toFixed(3);
    }
    function closeFrames(group){group?.forEach(f=>f.close())}
    function evict(group){
      while(cache.size>MAX_CACHED_GOPS){
        const keys=[...cache.keys()].filter(k=>k!==group).sort((a,b)=>Math.abs(b-group)-Math.abs(a-group));
        if(!keys.length)break;
        const old=keys[0];closeFrames(cache.get(old));cache.delete(old);
      }
    }
    function dropCodec(){
      generation++;
      decoders.forEach(d=>{try{if(d.state!=='closed')d.close()}catch{}});
      decoders.clear();cache.forEach(closeFrames);cache.clear();pending.clear();
    }
    function decodeGop(index){
      if(mode!=='codec'||index<0||index>Math.floor(LAST/GOP)||cache.has(index)||pending.has(index)||pending.size>=3)return;
      const pass=generation;
      const task=(async()=>{
        let decoder;
        const frames=new Map();
        try{
          const buffer=await fetchFile('gop-'+String(index).padStart(2,'0')+'.ivf');
          if(!alive||mode!=='codec'||pass!==generation)return;
          const bytes=new Uint8Array(buffer),view=new DataView(buffer);
          if(String.fromCharCode(...bytes.slice(0,4))!=='DKIF'||String.fromCharCode(...bytes.slice(8,12))!=='VP80'||view.getUint16(12,true)!==W||view.getUint16(14,true)!==H)throw new Error('Video segment invalid');
          let failure;
          decoder=new VideoDecoder({output(frame){
            if(!alive||mode!=='codec'||pass!==generation){frame.close();return}
            const frameIndex=Math.round(frame.timestamp*FPS/1e6);
            frames.set(frameIndex,frame);
          },error(err){failure=err}});
          decoders.add(decoder);decoder.configure(codecConfig);
          let p=view.getUint16(6,true),n=index*GOP;
          while(p+12<=bytes.length){
            const size=view.getUint32(p,true);p+=12;
            if(!size||p+size>bytes.length)throw new Error('Invalid GOP packet');
            const data=bytes.subarray(p,p+size);p+=size;
            decoder.decode(new EncodedVideoChunk({type:(data[0]&1)?'delta':'key',timestamp:Math.round(n*1e6/FPS),duration:Math.round(1e6/FPS),data}));n++;
          }
          await decoder.flush();
          if(failure||frames.size!==Math.min(GOP,FRAME_COUNT-index*GOP))throw failure||new Error('Incomplete frame group');
          if(!alive||mode!=='codec'||pass!==generation){closeFrames(frames);return}
          cache.set(index,frames);evict(Math.floor(Math.round(currentProgress*LAST)/GOP));schedule();
        }catch(err){closeFrames(frames);if(alive&&mode==='codec'&&pass===generation)startAtlas()}
        finally{if(decoder){decoders.delete(decoder);try{if(decoder.state!=='closed')decoder.close()}catch{}}pending.delete(index)}
      })();
      pending.set(index,task);
    }
    function ensureGops(index){
      const g=Math.floor(index/GOP);
      decodeGop(g);
      decodeGop(g+scrollDirection);
      decodeGop(g+2*scrollDirection);
      decodeGop(g-scrollDirection);
    }
    function atlasImage(index){
      if(index<0||index>=Math.ceil(atlasCount/12)||atlasCache.has(index)||atlasPending.has(index)||atlasPending.size>=3)return;
      const img=new Image();
      atlasPending.set(index,img);
      img.onload=()=>{
        atlasPending.delete(index);
        if(!alive||mode!=='atlas')return;
        atlasCache.set(index,img);
        const group=Math.floor(Math.round(currentProgress*(atlasCount-1))/12);
        while(atlasCache.size>5){const old=[...atlasCache.keys()].sort((a,b)=>Math.abs(b-group)-Math.abs(a-group))[0];atlasCache.delete(old)}
        schedule();
      };
      img.onerror=()=>{atlasPending.delete(index);if(alive&&mode==='atlas')startNative()};
      img.src=BASE+'atlas-'+String(index).padStart(2,'0')+'.webp';
    }
    function ensureAtlas(index){
      const group=Math.floor(index/12);
      atlasImage(group);atlasImage(group+scrollDirection);atlasImage(group+2*scrollDirection);atlasImage(group-scrollDirection);
    }
    function startAtlas(){
      if(!alive||mode==='atlas'||mode==='native')return;
      dropCodec();mode='atlas';stage.dataset.renderer='frame-backup';
      ensureAtlas(Math.round(currentProgress*(atlasCount-1)));
      schedule();
    }
    function startNative(){
      if(!alive||mode==='native')return;
      mode='native';stage.dataset.renderer='video-backup';
      fallbackVideo.muted=true;fallbackVideo.src=BASE+'village.mp4';fallbackVideo.preload='auto';
      on(fallbackVideo,'loadeddata',()=>{nativeLastTime=fallbackVideo.currentTime;modeStarted=true;fallbackVideo.hidden=false;canvas.hidden=true;poster.hidden=true;schedule()});
      on(fallbackVideo,'seeked',()=>{nativeSeeking=false;nativeLastTime=fallbackVideo.currentTime;syncText(nativeLastTime,nativeLastTime/(LAST/FPS));schedule()});
      on(fallbackVideo,'error',()=>{stage.dataset.renderer='poster';mode='poster';modeStarted=true;schedule()});
      fallbackVideo.load();
    }
    function renderCurrent(progress,forced=false){
      if(!width||!height||!ctx)return false;
      const index=Math.round(clamp(progress)*LAST),time=index/FPS;
      if(mode==='codec'){
        ensureGops(index);
        const frame=cache.get(Math.floor(index/GOP))?.get(index);
        if(!frame)return false;
        if(index!==lastRenderedFrame||forced||forceDraw){
          drawCover(frame,W,H,time);lastRenderedFrame=index;
        }
      }else if(mode==='atlas'){
        const idx=Math.round(progress*(atlasCount-1));
        ensureAtlas(idx);
        const img=atlasCache.get(Math.floor(idx/12));
        if(!img)return false;
        const slot=idx%12;
        if(index!==lastRenderedFrame||forced||forceDraw){
          drawCover(img,960,540,time,(slot%3)*960,Math.floor(slot/3)*540);
          lastRenderedFrame=index;
        }
      }else return false;
      canvas.hidden=false;poster.hidden=true;fallbackVideo.hidden=true;forceDraw=false;
      stage.dataset.frame=String(index);syncText(time,progress);return true;
    }
    function tick(timestamp){
      rafId=0;if(!alive)return;
      const dt=lastTimestamp?Math.min((timestamp-lastTimestamp)/1000,.05):1/60;
      lastTimestamp=timestamp;
      const diff=targetProgress-currentProgress;
      // A capped easing rate avoids skipping from one artisan to another on a fast wheel fling.
      const delta=reduced.matches?diff:Math.sign(diff)*Math.min(Math.abs(diff)*(1-Math.exp(-7*dt)),.78*dt);
      const next=Math.abs(diff)<.00015?targetProgress:clamp(currentProgress+delta);
      if(mode==='native'){
        if(fallbackVideo.readyState>=2){
          const t=next*LAST/FPS;
          fallbackVideo.style.objectPosition=(cropFocus(t)*100)+'% 50%';
          if(!nativeSeeking&&Math.abs(t-nativeLastTime)>.034){nativeSeeking=true;fallbackVideo.currentTime=t;currentProgress=next}
          else if(!nativeSeeking){currentProgress=next;syncText(nativeLastTime,currentProgress)}
        }
      }else if(mode==='poster'){
        currentProgress=next;syncText(currentProgress*LAST/FPS,currentProgress);
      }else{
        const candidate=modeStarted?next:currentProgress;
        if(renderCurrent(candidate,forceDraw)){currentProgress=candidate;modeStarted=true;}
      }
      if(!modeStarted||Math.abs(targetProgress-currentProgress)>.0001||nativeSeeking){rafId=requestAnimationFrame(tick)}
      else{lastTimestamp=0}
    }
    function schedule(){if(alive&&!rafId)rafId=requestAnimationFrame(tick)}
    function onScroll(){
      const next=getScrollProgress();
      directoryVisible=directory.getBoundingClientRect().top<=innerHeight*.5;
      header.toggleAttribute('data-over-content',journey.getBoundingClientRect().bottom<=stage.offsetHeight);
      syncNav();
      if(next>targetProgress+.00001)scrollDirection=1;else if(next<targetProgress-.00001)scrollDirection=-1;
      targetProgress=next;
      schedule();
    }
    async function init(){
      if(!ctx){startNative();return}
      if(typeof VideoDecoder!=='function'||typeof EncodedVideoChunk!=='function'){startAtlas();return}
      try{
        const config={codec:'vp8',codedWidth:W,codedHeight:H,optimizeForLatency:true};
        const support=await VideoDecoder.isConfigSupported(config);
        if(!alive)return;
        if(!support.supported){startAtlas();return}
        codecConfig=config;mode='codec';stage.dataset.renderer='webcodecs-1080p';
        ensureGops(Math.round(currentProgress*LAST));schedule();
      }catch{startAtlas()}
    }
    if(typeof ResizeObserver==='function'){navObserver=new ResizeObserver(slideUnderline);navObserver.observe(nav);navLinks.forEach(link=>navObserver.observe(link))}
    syncText(0,0);targetProgress=currentProgress=getScrollProgress();
    resizeCanvas();on(window,'scroll',onScroll,{passive:true});on(window,'resize',resizeCanvas,{passive:true});on(window,'pageshow',onScroll,{passive:true});
    on(document,'visibilitychange',()=>{lastTimestamp=0;if(!document.hidden)schedule()});
    on(reduced,'change',onScroll);
    dispose=()=>{
      alive=false;header.removeAttribute('data-over-content');controller.abort();cancelAnimationFrame(rafId);dropCodec();
      atlasPending.forEach(i=>{i.onload=null;i.onerror=null;i.removeAttribute('src')});
      atlasPending.clear();atlasCache.clear();listeners.forEach(fn=>fn());resizeObserver?.disconnect();navObserver?.disconnect();fallbackVideo.pause();fallbackVideo.removeAttribute('src');
    };
    init();schedule();
  }
  window.initVillageStory=start;
  window.stopVillageStory=()=>{dispose();dispose=()=>{}};
})();
