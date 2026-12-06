(()=>{
 const dialog=document.getElementById('pdf-dialog'), viewport=document.getElementById('letter-pages');
 if(!dialog||!viewport)return;
 const pages=[...viewport.querySelectorAll('.letter-page')];if(!pages.length)return;const pageImages=pages.map(p=>p.querySelector('img'));
 const stage=document.createElement('div');stage.className='book-stage';viewport.append(stage);pages.forEach(p=>stage.append(p));const ribbon=document.createElement('span');ribbon.className='book-ribbon';ribbon.setAttribute('aria-hidden','true');stage.append(ribbon);
 const nav=document.createElement('div');nav.className='letter-nav';nav.setAttribute('role','group');nav.setAttribute('aria-label','Navegación de la carta');
 nav.innerHTML='<button type="button" class="btn outline" aria-label="Página anterior">‹ Anterior</button><span class="letter-nav-status" aria-live="polite"></span><button type="button" class="btn outline" aria-label="Página siguiente">Siguiente ›</button>';
 const [prev,status,next]=nav.children;viewport.after(nav);
 const hint=document.createElement('p');hint.className='letter-nav-hint';hint.textContent='Desliza la hoja o usa las flechas para pasar de página';nav.after(hint);
 viewport.classList.add('flip-ready');let index=0,leaf=null,target=0,direction=1,angle=0,gesture=null,busy=false,anim=null;
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');const reduced=()=>motionPreference.matches;
 function display(n){pages.forEach((p,i)=>p.hidden=i!==n);}
 function controls(){status.textContent=index===0?'Cubierta':`Página ${index} de ${pages.length-1}`;next.textContent=index===0?'Abrir ›':'Siguiente ›';stage.classList.toggle('cover-closed',index===0);prev.disabled=busy||index===0;next.disabled=busy||index===pages.length-1;}
 function clean(){if(anim){anim.cancel();anim=null;}leaf?.remove();leaf=null;stage.style.setProperty('--turn-shadow','0');busy=false;gesture=null;display(index);controls();}
 function start(n){if(busy||n<0||n>=pages.length||n===index)return false;target=n;direction=n>index?1:-1;busy=true;controls();
  leaf=document.createElement('canvas');leaf.className='book-curl';leaf.setAttribute('aria-hidden','true');stage.append(leaf);paint(0);display(direction===1?target:index);return true;}
 function paint(a){angle=a;if(!leaf)return;
  const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(devicePixelRatio||1,2),W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(!w||!h)return;if(leaf.width!==W||leaf.height!==H){leaf.width=W;leaf.height=H;}
  const ctx=leaf.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const img=pageImages[direction===1?index:target],t=(direction===1?a:180-a)/180,rad=Math.PI*t,curve=Math.sin(rad)*(index===0?0.12:2.55),N=76;
  const points=[{x:0,z:0}],cosines=[],sines=[];let x=0,z=0;
  for(let i=0;i<N;i++){const u=(i+.5)/N,theta=rad+curve*(u-.5);const c=Math.cos(theta),sn=Math.sin(theta);cosines.push(c);sines.push(sn);x+=c*w/N;z+=sn*w/N;points.push({x,z});}
  const project=p=>{const scale=1+p.z/(w*3.4);return {x:p.x,y:(h-h*scale)/2,scale};};
  const projected=points.map(project);const shadow=Math.sin(rad);const cast=ctx.createLinearGradient(direction===1?0:w,0,direction===1?w:0,0);cast.addColorStop(0,`rgba(51,29,17,${shadow*.42})`);cast.addColorStop(.38,`rgba(51,29,17,${shadow*.16})`);cast.addColorStop(1,"rgba(51,29,17,0)");ctx.fillStyle=cast;ctx.fillRect(0,0,w,h);
  if((direction===1?index:target)===0){
    const width=Math.max(0,Math.cos(rad)*w);if(width>.05){
      ctx.save();ctx.beginPath();ctx.rect(0,0,width,h);ctx.clip();ctx.fillStyle='#682538';ctx.fillRect(0,0,width,h);
      if(img?.complete&&img.naturalWidth)ctx.drawImage(img,0,0,width,h);
      const coverShade=ctx.createLinearGradient(0,0,width,0);coverShade.addColorStop(0,`rgba(30,8,18,${shadow*.32})`);coverShade.addColorStop(.65,`rgba(30,8,18,${shadow*.08})`);coverShade.addColorStop(1,`rgba(30,8,18,${shadow*.22})`);ctx.fillStyle=coverShade;ctx.fillRect(0,0,width,h);ctx.restore();
    }
    stage.style.setProperty('--turn-shadow',String(shadow));return;
   }
   const order=Array.from({length:N},(_,i)=>i).sort((i,j)=>(points[i].z+points[i+1].z)-(points[j].z+points[j+1].z));
  for(const i of order){const p=projected[i],q=projected[i+1],dx=q.x-p.x;if(Math.abs(dx)<.03)continue;
   const cosine=cosines[i],sine=sines[i],front=cosine>0;
   const sx=i/N,sw=1/N;
   ctx.save();ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineTo(q.x,h-q.y);ctx.lineTo(p.x,h-p.y);ctx.closePath();ctx.clip();
   const left=Math.min(p.x,q.x),width=Math.abs(dx)+.8,top=Math.min(p.y,q.y),height=h-top*2;
   ctx.fillStyle=front?'#fff9eb':'#f1e4ce';ctx.fillRect(left-.4,top,width,height);
   if(front&&img.complete&&img.naturalWidth){ctx.drawImage(img,sx*img.naturalWidth,0,sw*img.naturalWidth,img.naturalHeight,left-.4,top,width,height);}
   const shade=Math.min(.38,(1-Math.abs(cosine))*.32+shadow*.04);ctx.fillStyle=`rgba(83,54,30,${shade})`;ctx.fillRect(left-.4,top,width,height);
   if(!front){ctx.fillStyle=`rgba(255,255,255,${Math.max(0,sine)*.17})`;ctx.fillRect(left-.4,top,width,height);}
   ctx.restore();
  }
  stage.style.setProperty('--turn-shadow',String(shadow));
 }
 function finish(commit){if(!leaf)return;if(commit)document.dispatchEvent(new Event('adri-page-turn'));const end=commit?180:0,from=angle;
  const done=()=>{if(commit){index=target;viewport.scrollTop=0;}stage.style.setProperty('--turn-shadow','0');clean();};
  if(reduced()){done();return;}const duration=Math.max(420,Math.abs(end-from)*10.5),startTime=performance.now();let frame=0,cancelled=false;
  anim={cancel(){cancelled=true;cancelAnimationFrame(frame);}};
  function tick(now){if(cancelled)return;const t=Math.min(1,(now-startTime)/duration),ease=t*t*t*(t*(t*6-15)+10);paint(from+(end-from)*ease);if(t<1)frame=requestAnimationFrame(tick);else done();}frame=requestAnimationFrame(tick);
 }
 function turn(n){if(busy||n<0||n>=pages.length||n===index)return;if(reduced()){document.dispatchEvent(new Event('adri-page-turn'));index=n;display(index);controls();viewport.scrollTop=0;return;}if(start(n))finish(true);}
 prev.onclick=()=>turn(index-1);next.onclick=()=>turn(index+1);
 stage.addEventListener('pointerdown',e=>{if(busy||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,active:false};});
 stage.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(!gesture.active){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){gesture=null;return;}if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.5)return;if(!start(index+(dx<0?1:-1))){gesture=null;return;}gesture.active=true;stage.setPointerCapture(e.pointerId);}paint(Math.max(0,Math.min(155,-direction*dx/stage.clientWidth*180)));});
 function release(e,cancel){if(!gesture||gesture.id!==e.pointerId)return;const active=gesture.active;const dx=e.clientX-gesture.x;gesture=null;if(active)finish(!cancel&&(-direction*dx>Math.min(65,stage.clientWidth*.2)));}
 stage.addEventListener('pointerup',e=>release(e,false));stage.addEventListener('pointercancel',e=>release(e,true));stage.addEventListener('lostpointercapture',e=>release(e,true));
 dialog.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(index+(e.key==='ArrowRight'?1:-1));}});
 document.getElementById('read-letter')?.addEventListener('click',()=>{index=0;clean();viewport.scrollTop=0;});dialog.addEventListener('close',clean);display(0);controls();
})();
