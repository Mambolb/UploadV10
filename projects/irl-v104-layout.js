/* V10.4: Figma V4 layout, isolated to IRL Glitch.
   Scale the whole six-column composition to fit both dimensions of the hero.
   Base geometry: 220px tiles, 20px column gap, 40px row gap,
   9px side padding, 26px space below header (Figma y=65 minus y=39). */
(()=>{'use strict';
 const stage=document.getElementById('irl-stage');
 const gallery=document.getElementById('irl-gallery');
 if(!stage||!gallery)return;
 const photos=[...gallery.querySelectorAll('.irl-photo')];
 function fit(){
   const w=stage.clientWidth,h=stage.clientHeight;
   if(!w||!h)return;
   const mobile=w<700;
   const cols=mobile?2:6;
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
   const s=Math.max(.001,mobile
     ?Math.min((w-pad)/totalW,(h-pad)/totalH)
     :Math.min(w/(totalW+18),h/(totalH+52)));
   gallery.style.setProperty('--cols',cols);
   gallery.style.setProperty('--u',`${s}px`);
 }
 new ResizeObserver(fit).observe(stage);
 fit();
})();
