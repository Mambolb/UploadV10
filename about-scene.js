// The MP4 stores RGB above a synchronized grayscale alpha plane.
(()=>{
 const panel=document.querySelector('#intro');
 const video=document.querySelector('#scene-source');
 const canvas=document.querySelector('#about-scene');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const output=canvas.getContext('2d');
 const buffer=document.createElement('canvas');
 const {width:w,height:h}=canvas;
 buffer.width=w;buffer.height=2*h;
 const ctx=buffer.getContext('2d',{willReadFrequently:true});
 if(!ctx||!output)return;
 const frame=output.createImageData(w,h);
 let running=false,callback;
 const native=typeof video.requestVideoFrameCallback==='function';
 function schedule(){
   callback=native?video.requestVideoFrameCallback(draw):requestAnimationFrame(draw);
 }
 function draw(){
   if(!running)return;
   if(video.readyState>=2){
     ctx.drawImage(video,0,0);
     const pixels=ctx.getImageData(0,0,w,h*2).data;
     const n=frame.data.length;
     frame.data.set(pixels.subarray(0,n));
     for(let i=3;i<n;i+=4){
       const alpha=pixels[n+i-2];
       frame.data[i]=alpha<4?0:alpha>251?255:alpha;
     }
     output.putImageData(frame,0,0);
     canvas.classList.add('playing');
   }
   schedule();
 }
 function sync(){
   const active=!panel.hidden&&!document.hidden&&!reduced.matches;
   if(active===running)return;
   running=active;
   if(active){
     video.muted=true;
     video.play().then(()=>{if(running&&callback==null)schedule()}).catch(()=>{});
   }else{
     video.pause();
     if(callback!=null){
       if(native)video.cancelVideoFrameCallback(callback);
       else cancelAnimationFrame(callback);
       callback=null;
     }
   }
 }
 new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 sync();
})();
