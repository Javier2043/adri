(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const busy=new Set();
 function mark(d,on){if(on)busy.add(d);else busy.delete(d);document.body.classList.toggle('song-folding',busy.size>0);}
 for(const d of document.querySelectorAll('.track details')){
  const summary=d.querySelector('summary'),ol=d.querySelector('ol');if(!summary||!ol)continue;
  const content=document.createElement('div');content.className='song-fold-content';ol.before(content);content.append(ol);
  let motion=null,desired=d.open;
  function settle(open){if(motion){motion.onfinish=null;motion.cancel();motion=null;}d.open=open;desired=open;content.style.removeProperty('height');content.style.removeProperty('overflow');mark(d,false);}
  summary.addEventListener('click',e=>{
   if(reduced.matches||!content.animate)return;
   e.preventDefault();
   const opening=motion?!desired:!d.open;
   let from=d.open?content.getBoundingClientRect().height:0;
   if(motion){motion.onfinish=null;motion.cancel();motion=null;}
   desired=opening;d.open=true;
   content.style.height='auto';const full=content.getBoundingClientRect().height;
   content.style.height=from+'px';content.style.overflow='hidden';mark(d,true);
   const to=opening?full:0;
   if(Math.abs(to-from)<1){settle(opening);return;}
   const duration=Math.max(140,Math.min(760, Math.abs(to-from)/Math.max(full,1)*760));
   const a=content.animate([{height:from+'px'},{height:to+'px'}],{duration,easing:'cubic-bezier(.35,.05,.22,1)',fill:'forwards'});
   motion=a;a.onfinish=()=>{if(motion===a)settle(opening);};
  });
  d.addEventListener('toggle',()=>{if(!d.open&&motion)settle(false);else if(!motion)desired=d.open;});
 }
})();
