/* V10.0: CSS handles standard projects. JS retains IRL and interactions. */
(()=>{'use strict';
 const wrap=document.getElementById('project-wrap');
 const board=document.getElementById('project-artboard');
 if(!wrap||!board)return;
 const gallery=board.querySelector('.irl-gallery');
 if(gallery){
  const title=board.querySelector('.work-title'),description=board.querySelector('.description');
  const baseHeight=Number(wrap.dataset.height)||1024;
  function layout(){
   const y=Math.max(782,gallery.offsetTop+gallery.offsetHeight+20);
   title.style.top=y+'px';description.style.top=(y+Math.max(64,title.offsetHeight+27))+'px';
   const bottom=Math.max(baseHeight,description.offsetTop+description.offsetHeight+30);
   board.style.height=wrap.style.height=bottom+'px';
  }
  let pending=false;
  function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;layout()})}}
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('load',schedule,{once:true});
  document.fonts?.ready?.then(schedule).catch(()=>{});
  layout();
 }
 for(const video of document.querySelectorAll('video')){
   video.addEventListener('click',()=>{video.muted=!video.muted;if(video.paused)video.play().catch(()=>{});});
   video.addEventListener('loadedmetadata',()=>{if(video.dataset.startTime){try{video.currentTime=Number(video.dataset.startTime)}catch(e){}}},{once:true});
 }
 for(const element of document.querySelectorAll('.irl-photo')){
   element.addEventListener('pointerenter',()=>element.classList.add('is-selected'));
   element.addEventListener('pointerleave',()=>element.classList.remove('is-selected'));
   element.addEventListener('focus',()=>element.classList.add('is-selected'));
   element.addEventListener('blur',()=>element.classList.remove('is-selected'));
   element.addEventListener('click',()=>element.classList.toggle('is-selected'));
 }
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     if(document.activeElement?.matches?.('.irl-photo')){document.activeElement.blur();return;}
     location.assign('../index.html');
   }
 });
})();