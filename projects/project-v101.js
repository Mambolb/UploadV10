/* V10.1 — isolated publication navigation and IRL gallery fitting. */
(()=>{'use strict';
 const reader=document.querySelector('.publication-reader');
 if(reader){
   const image=reader.querySelector('#publication-scan');
   const status=reader.querySelector('.publication-status');
   // Start with Figma's Scan 30; navigate in numerical scan order, cyclically.
   const scans=[30,32,37,17,24,27];
   const src=n=>`../assets/publication-scans/scan-${n}.png`;
   let index=0;
   const cache=new Map();
   function preload(i){const n=scans[(i+scans.length)%scans.length];if(!cache.has(n)){const img=new Image();img.decoding='async';img.src=src(n);cache.set(n,img)}}
   function neighbors(){preload(index+1);preload(index-1)}
   function updateStatus(){status.textContent=`Page ${index+1} of ${scans.length} (scan ${scans[index]})`}
   function turn(delta){index=(index+delta+scans.length)%scans.length;const n=scans[index];image.src=src(n);image.alt=`Publication scan ${n}`;updateStatus();neighbors()}
   for(const button of reader.querySelectorAll('.publication-turn')){
     const delta=button.classList.contains('publication-prev')?-1:1;
     button.addEventListener('click',()=>turn(delta));
     button.addEventListener('pointermove',e=>{
       if(e.pointerType==='touch')return;
       const r=button.getBoundingClientRect();
       // Follow the pointer; keep the glyph inside its zone and hero.
       const x=Math.max(26,Math.min(r.width-26,e.clientX-r.left));
       const y=Math.max(31,Math.min(r.height-31,e.clientY-r.top));
       button.style.setProperty('--arrow-x',`${x}px`);button.style.setProperty('--arrow-y',`${y}px`);
     });
     button.addEventListener('pointerleave',()=>{button.style.removeProperty('--arrow-x');button.style.removeProperty('--arrow-y')});
   }
   reader.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}});
   updateStatus();if(image.complete)neighbors();else image.addEventListener('load',neighbors,{once:true});
 }
 const stage=document.querySelector('.irl-gallery-stage');
 if(stage){
   const gallery=stage.querySelector('.irl-gallery-fit');
   const photos=[...gallery.querySelectorAll('.irl-photo')];
   function fit(){
     const w=stage.clientWidth,h=stage.clientHeight;
     if(!w||!h)return;
     const cols=w<700?2:5;
     let totalH=0;
     for(let start=0;start<photos.length;start+=cols){
       let rowH=0;
       for(let j=start;j<Math.min(start+cols,photos.length);j++){
         const img=photos[j].querySelector('img');
         const ratio=Number(img.getAttribute('height'))/Number(img.getAttribute('width'));
         rowH=Math.max(rowH,220*ratio+4+(j===0?16:29));
       }
       totalH+=rowH+(start?40:0);
     }
     const totalW=cols*220+(cols-1)*20;
     const pad=Math.min(40,w*.06,h*.08);
     const s=Math.max(.001,Math.min((w-pad)/totalW,(h-pad)/totalH));
     gallery.style.setProperty('--cols',cols);
     gallery.style.setProperty('--u',`${s}px`);
   }
   new ResizeObserver(fit).observe(stage);
   fit();
 }
})();
