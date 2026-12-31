/* V10.2 — aligned index rows, native scroll only when content exceeds viewport. */
(() => {
'use strict';
const projects=window.SITE_PROJECTS.slice();
const archive=document.querySelector('#archive');
const canvas=document.querySelector('#home-canvas');
const preview=document.querySelector('#cursor-preview');
const previewImg=document.querySelector('#cursor-preview-image');
const fields=['name','category','medium','context','year'];
const labels={name:'INDEX',category:'CATEGORY',medium:'MEDIUM',context:'CONTEXT',year:'YEAR'};
const css=getComputedStyle(canvas);
let ROW=parseFloat(css.getPropertyValue('--row-height'))||28;
let HEADER=parseFloat(css.getPropertyValue('--header-height'))||28;
const PREVIEW_LERP=0.33; // Change to 1 for instant pointer tracking
const PREVIEW_GAP_X=22;
const PREVIEW_GAP_Y=16;
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)');
let ordered=projects.slice();
let sortKey='year',ascending=false,activeId=null,activeRow=-1;
let previewId=null,previewActive=false,previewX=0,previewY=0;
let pointerX=0,pointerY=0,targetX=0,targetY=0,previewRAF=0;
function previewPosition(){
 const margin=12;
 const width=preview.offsetWidth||320;
 const height=preview.offsetHeight||195;
 let x=pointerX+PREVIEW_GAP_X;
 let y=pointerY+PREVIEW_GAP_Y;
 if(x+width+margin>innerWidth) x=pointerX-width-PREVIEW_GAP_X;
 if(y+height+margin>innerHeight) y=pointerY-height-PREVIEW_GAP_Y;
 targetX=Math.max(margin,Math.min(innerWidth-width-margin,x));
 targetY=Math.max(margin,Math.min(innerHeight-height-margin,y));
 if(!previewActive) return;
 if(REDUCED.matches){
  previewX=targetX;previewY=targetY;
  preview.style.transform=`translate3d(${previewX}px, ${previewY}px, 0)`;
 }else if(!previewRAF) previewRAF=requestAnimationFrame(animatePreview);
}
function animatePreview(){
 previewRAF=0;
 if(!previewActive)return;
 previewX+=(targetX-previewX)*PREVIEW_LERP;
 previewY+=(targetY-previewY)*PREVIEW_LERP;
 if(Math.abs(targetX-previewX)<0.25)previewX=targetX;
 if(Math.abs(targetY-previewY)<0.25)previewY=targetY;
 preview.style.transform=`translate3d(${previewX.toFixed(2)}px, ${previewY.toFixed(2)}px, 0)`;
 if(previewX!==targetX||previewY!==targetY)previewRAF=requestAnimationFrame(animatePreview);
}
function moveCursorPreview(e){
 if(e.pointerType==='touch')return;
 pointerX=e.clientX;pointerY=e.clientY;
 previewPosition();
}
function showCursorPreview(p){
 if(!p?.preview){hideCursorPreview();return;}
 if(previewId!==p.id){
  previewId=p.id;
  preview.classList.remove('is-visible');
  previewImg.src=p.preview;
  previewImg.alt=''; // Decorative image; text of the project is already visible
 }
 if(!previewActive){
  previewActive=true;
  // Position without tweening on first appearance; avoids flying from corner.
  previewPosition();previewX=targetX;previewY=targetY;
  preview.style.transform=`translate3d(${previewX}px, ${previewY}px, 0)`;
 }
 if(previewImg.complete&&previewImg.naturalWidth>0){preview.classList.add('is-visible');previewPosition();}
}
function hideCursorPreview(){
 previewActive=false;preview.classList.remove('is-visible');
 if(previewRAF){cancelAnimationFrame(previewRAF);previewRAF=0;}
}
previewImg.addEventListener('load',()=>{
 if(previewActive){preview.classList.add('is-visible');previewPosition();}
});
previewImg.addEventListener('error',()=>{preview.classList.remove('is-visible');});

const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
function yearValue(v){const nums=String(v||'').match(/\d{4}/g);return nums?Number(nums[nums.length-1]):0;}
function sortProjects(key,asc){return projects.map((p,i)=>({p,i})).sort((a,b)=>{
 let cmp;
 if(key==='year')cmp=yearValue(a.p.year)-yearValue(b.p.year);
 else cmp=collator.compare(String(a.p[key]??''),String(b.p[key]??''));
 return cmp?(asc?cmp:-cmp):a.i-b.i;
}).map(x=>x.p);}
ordered=sortProjects(sortKey,ascending);
function make(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function groupRuns(field){const runs=[];
 for(let i=0;i<ordered.length;i++){
  const value=String(ordered[i][field]??'');const last=runs[runs.length-1];
  if(last&&last.value===value&&last.end===i-1)last.end=i;
  else runs.push({value,start:i,end:i});
 }return runs;}
function positionCell(node,from,to){node.style.top=(HEADER+from*ROW)+'px';
 node.style.height=((to-from+1)*ROW)+'px';node.dataset.start=from;node.dataset.end=to;}
// Optional line breaks preserve the original strings for sorting and links.
const compactLabels=new Map([
 ['IRL_GlitchCreation','IRL_Glitch|Creation'],
 ['WhoAmIWhenIWakeUp','WhoAmI|WhenI|WakeUp'],
 ['Publication','Publi|cation'],['Installation','Instal|lation'],
 ['Interactive','Inter|active'],['Independent','Inde|pendent'],
 ['Documentary','Docu|mentary'],['Generative','Gener|ative']
]);
function wrapLabel(node,label){
 if(ROW<=28 || !compactLabels.has(label))return;
 const [first,...rest]=compactLabels.get(label).split('|');
 const span=document.createElement('span');
 span.append(first);
 for(const part of rest)span.append(document.createElement('wbr'),part);
 node.replaceChildren(span);
}
function render(){
 const columns=fields.map(field=>{
  const col=make('div','column');col.dataset.field=field;
  const title=make('button','cell is-header');title.type='button';title.style.top='0px';title.style.height=HEADER+'px';
  title.append(document.createTextNode(labels[field]));
  // The current Figma design only shows an arrow after YEAR.
  if(field==='year'){
   const arrow=make('span','sort-arrow',sortKey==='year'&&ascending?'↑':'↓');
   arrow.setAttribute('aria-hidden','true');title.append(arrow);
  }
  title.setAttribute('aria-label','Sort by '+field);title.setAttribute('aria-pressed',String(field===sortKey));
  title.addEventListener('click',()=>sortBy(field));col.append(title);
  if(field==='name'){
    const holder=make('div','name-track');
    for(const [i,p] of ordered.entries()){
      const node=make('a','cell row-name',p.name);wrapLabel(node,p.name);positionCell(node,i,i);
      node.href=p.href||'#';node.dataset.projectId=p.id;node.dataset.index=String(i);
      node.setAttribute('aria-label',p.name+' — open project');holder.append(node);
    }
    col.append(holder);
  }else{
   for(const g of groupRuns(field)){
    const node=make('div','cell merged',g.value);wrapLabel(node,g.value);positionCell(node,g.start,g.end);col.append(node);
   }
  }return col;
 });
 archive.replaceChildren(...columns);
 canvas.style.setProperty('--archive-height', (HEADER+ROW*ordered.length)+'px');
 paint();
}
function paint(){
 for(const n of archive.querySelectorAll('.selected'))n.classList.remove('selected');
 const pos=ordered.findIndex(x=>x.id===activeId);
 if(pos<0){hideCursorPreview();return;}
 const p=ordered[pos];
 showCursorPreview(p);
 // Preserve V8.3 white filled blocks with green active type.
 for(const field of fields){
  const col=archive.querySelector('.column[data-field="'+field+'"]');
  for(const cell of col.querySelectorAll('.cell:not(.is-header)')){
   if(Number(cell.dataset.start)<=pos&&pos<=Number(cell.dataset.end)){
    cell.classList.add('selected');break;
   }
  }
 }
}
function selectByIndex(i){
 if(i<0||i>=ordered.length){clear();return;}
 const id=ordered[i].id;if(activeId===id&&activeRow===i)return;
 activeRow=i;activeId=id;paint();
}
function clear(){if(activeId===null){hideCursorPreview();return;}activeId=null;activeRow=-1;paint();}
function sortBy(key){
 clear();if(key==='name'){sortKey='name';ascending=true;ordered=projects.slice();}
 else{ascending=key===sortKey?!ascending:(key==='year'?false:true);sortKey=key;
 ordered=sortProjects(key,ascending);}
 render();
}
function indexFromPointer(e){
 // Name cells are animated. Use their physical DOM box, not the unshifted row index.
 const anchor=e.target.closest('.row-name');
 if(anchor)return Number(anchor.dataset.index);
 const rect=archive.getBoundingClientRect();
 const y=e.clientY-rect.top;
 if(y<HEADER)return -1;
 return Math.floor((y-HEADER)/ROW);
}
archive.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'){clear();return;}
 moveCursorPreview(e);
 if(e.target.closest('.is-header')){clear();return;}
 selectByIndex(indexFromPointer(e));
});
archive.addEventListener('pointerleave',clear);
archive.addEventListener('click',e=>{
 const anchor=e.target.closest('.row-name');if(anchor)return;
 if(e.target.closest('.is-header'))return;
 const p=ordered[indexFromPointer(e)];if(p?.href)location.assign(p.href);
});
archive.addEventListener('keydown',e=>{
 if(e.target.closest('.is-header'))return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();selectByIndex(Math.max(0,Math.min(ordered.length-1,activeRow+(e.key==='ArrowDown'?1:-1))));
 }else if(e.key==='Enter'&&activeRow>=0){const p=ordered[activeRow];if(p?.href)location.assign(p.href);}
 else if(e.key==='Escape'){clear();if(document.activeElement===archive)archive.blur();}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){clear();if(document.activeElement===archive)archive.blur();}});
window.addEventListener('blur',clear);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
addEventListener('scroll',clear,{passive:true});
function syncArchiveSize(){
 const row=parseFloat(css.getPropertyValue('--row-height'));
 const header=parseFloat(css.getPropertyValue('--header-height'));
 if(row===ROW && header===HEADER)return;
 clear();
 ROW=row;
 HEADER=header;
 render();
}
addEventListener('resize',syncArchiveSize,{passive:true});
addEventListener('resize',()=>{if(previewActive)previewPosition();},{passive:true});
// Preload lightweight artwork thumbnails to eliminate first-hover flicker.
const warmPreview=()=>{
 for(const p of projects){if(!p.preview)continue;const image=new Image();image.decoding='async';image.src=p.preview;}
};
if('requestIdleCallback' in window)requestIdleCallback(warmPreview,{timeout:2500});
else addEventListener('load',warmPreview,{once:true});
render();
})();

// One header controls both panels without rebuilding the archive.
(()=>{
 const archive=document.querySelector('#archive');
 const panels=['intro','contact'].map(id=>document.getElementById(id));
 function show(panel){
   for(const item of panels){
     item.hidden=item!==panel;
     document.querySelector('[aria-controls="'+item.id+'"]').setAttribute('aria-expanded',String(!item.hidden));
   }
   archive.inert=Boolean(panel);
   if(!panel)history.replaceState({...history.state,entered:true},'');
 }
 for(const panel of panels){
   const trigger=document.querySelector('[aria-controls="'+panel.id+'"]');
   trigger.addEventListener('click',()=>show(panel.hidden?panel:null));
   panel.addEventListener('click',e=>{if(!e.target.closest('a'))show(null)});
 }
 document.querySelector('.header-brand').addEventListener('click',()=>show(null));
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape' && archive.inert)show(null);
 });
 const returning=document.referrer.startsWith(new URL('projects/',location.href).href);
 show(returning || history.state?.entered ? null : panels[0]);
})();
