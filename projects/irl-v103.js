/* V10.3: no change to the shared gallery fitting algorithm. */
(()=>{'use strict';
 const stage=document.getElementById('irl-stage');
 if(!stage)return;
 const gallery=document.getElementById('irl-gallery');
 const enlarged=document.getElementById('irl-enlarged');
 const largeImage=enlarged.querySelector('img');
 const cursor=stage.querySelector('.irl-zoom-cursor');
 let active=null;
 const hoverMedia=matchMedia('(hover:hover) and (pointer:fine)');
 function hideCursor(){stage.classList.remove('has-zoom-cursor')}
 function positionCursor(e){
   if(!hoverMedia.matches || e.pointerType==='touch'){hideCursor();return;}
   const target=active?enlarged:e.target.closest('.irl-photo');
   if(!target){hideCursor();return;}
   const r=stage.getBoundingClientRect();
   stage.style.setProperty('--zoom-x',`${Math.max(16,Math.min(r.width-16,e.clientX-r.left))}px`);
   stage.style.setProperty('--zoom-y',`${Math.max(24,Math.min(r.height-24,e.clientY-r.top))}px`);
   cursor.textContent=active?'-':'+';
   stage.classList.add('has-zoom-cursor');
 }
 function open(photo,e){
   if(active)return;
   const img=photo.querySelector('img');
   active=photo;
   largeImage.src=img.currentSrc||img.src;
   largeImage.alt=img.alt;
   enlarged.hidden=false;
   // Keep the gallery in the same grid cell (and its ResizeObserver dimensions)
   // while hiding its content and disabling interaction.
   gallery.inert=true;
   gallery.style.visibility='hidden';
   cursor.textContent='-';
   enlarged.focus({preventScroll:true});
   if(e.detail && e.pointerType!=='touch')positionCursor(e);else hideCursor();
 }
 function close(e){
   if(!active)return;
   const photo=active;active=null;
   enlarged.hidden=true;
   gallery.inert=false;
   gallery.style.removeProperty('visibility');
   cursor.textContent='+';
   hideCursor();
   photo.focus({preventScroll:true});
   if(e?.type==='click' && e.detail && e.pointerType!=='touch'){
     const hit=document.elementFromPoint(e.clientX,e.clientY);
     if(hit?.closest('.irl-photo'))positionCursor({...e,target:hit,clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType});
   }
 }
 for(const photo of gallery.querySelectorAll('.irl-photo')) photo.addEventListener('click',e=>open(photo,e));
 enlarged.addEventListener('click',close);
 stage.addEventListener('pointermove',positionCursor);
 stage.addEventListener('pointerover',positionCursor);
 stage.addEventListener('pointerleave',hideCursor);
 window.addEventListener('scroll',hideCursor,{passive:true});
 window.addEventListener('keydown',e=>{
   if(e.key!=='Escape'||e.ctrlKey||e.metaKey||e.altKey)return;
   if(active){e.preventDefault();close();return;}
   if(document.activeElement?.matches('.irl-photo')){document.activeElement.blur();return;}
   location.assign('../index.html');
 });
})();
