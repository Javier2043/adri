const birthdayStart = Date.parse('2027-01-07T00:00:00+01:00');
const birthdayEnd = Date.parse('2027-01-08T00:00:00+01:00');
let previewUnlocked = false;
let riddleUnlocked = false;
const earlyDialog = document.createElement('dialog');
earlyDialog.className = 'extra-dialog';
earlyDialog.id = 'early-access-dialog';
earlyDialog.setAttribute('aria-labelledby','early-access-title');
earlyDialog.innerHTML = `<form id="early-access-form" style="display:grid;gap:12px;width:min(320px,75vw)">
<h3 id="early-access-title">Acceso anticipado</h3>
<p style="margin:0">La sorpresa estará disponible el 7 de enero de 2027. Introduce el código para abrirla antes.</p>
<label for="early-access-code">Código de acceso</label>
<input id="early-access-code" type="password" required enterkeyhint="go" autocomplete="off" autocapitalize="none" spellcheck="false" style="width:100%;padding:12px;border:1px solid #c9aaa0;border-radius:10px;background:#fffaf1;color:#822e46;font-size:16px">
<p id="early-access-error" role="alert" hidden style="margin:0;font-size:13px">Código incorrecto. Inténtalo de nuevo.</p>
<button class="btn" type="submit">Abrir la carta</button>
<button class="btn outline" type="button" id="early-access-cancel">Cancelar</button>
</form>`;
document.body.append(earlyDialog);
const earlyCode = earlyDialog.querySelector('#early-access-code');
const earlyError = earlyDialog.querySelector('#early-access-error');
earlyDialog.querySelector('#early-access-cancel').addEventListener('click',()=>earlyDialog.close());
earlyDialog.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();
 if(earlyCode.value.trim().toLowerCase() !== '698910829jmm' && Date.now()<birthdayStart){earlyError.hidden=false;earlyCode.focus();return;}
 previewUnlocked=true;
 earlyDialog.close();
 const openButton=document.getElementById('discover');
 openButton.disabled=false;
 openButton.click();
});
earlyCode.addEventListener('input',()=>{earlyError.hidden=true;});
earlyDialog.addEventListener('close',()=>{earlyCode.value='';earlyError.hidden=true;});
document.getElementById('discover').addEventListener('click',function(){
 const cover=document.getElementById('cover');
 if(cover.classList.contains('opening'))return;
 if(Date.now()<birthdayStart && !previewUnlocked){
   if(!earlyDialog.open){earlyCode.value='';earlyError.hidden=true;earlyDialog.showModal();earlyCode.focus();}
   return;
 }
 if(!riddleUnlocked){const dialog=document.getElementById('entry-riddle');if(!dialog.open){dialog.showModal();document.getElementById('secret-answer').focus();}return;}
 previewUnlocked=false;riddleUnlocked=false;
 document.getElementById('birthday-lock-notice').hidden=true;
 this.setAttribute('aria-expanded','true');this.disabled=true;
 const panel=document.getElementById('revealed'), intro=panel.querySelector('.intro'), letter=cover.querySelector('.envelope-letter');
 const title=intro.querySelector('h1'), subtitle=intro.querySelector('h2');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let ghost;
 function reveal() {
  if (cover.hidden) return;
  cover.hidden = true;
  for (const prop of ['position', 'left', 'top', 'width', 'height', 'margin', 'z-index']) {
   cover.style.removeProperty(prop);
  }
  panel.hidden = false;
  panel.classList.remove('opening-target', 'title-in-flight');
  title.classList.remove('ink-writing');
  window.scrollTo(0, 0);
  title.focus({ preventScroll: true });
  document.dispatchEvent(new Event('adri-envelope-opened'));
 }
 const envelope=cover.querySelector('.envelope');
 envelope.style.setProperty('--opening-start-transform',getComputedStyle(envelope).transform==='none'?'translateY(0px)':getComputedStyle(envelope).transform);
 cover.classList.add('opening','single-opening');document.dispatchEvent(new Event('adri-wax-open'));
 if(reduced||!Element.prototype.animate){reveal();return;}
 (async()=>{try{
  await wait(4650);
  const paper=letter.getBoundingClientRect();
  // Measure destination in its real layout, without painting an intermediate frame.
  const coverRect=cover.getBoundingClientRect();
  // Keep the original cover rendered throughout the flight: display:none restarts CSS animations.
  Object.assign(cover.style,{position:'fixed',left:coverRect.left+'px',top:coverRect.top+'px',width:coverRect.width+'px',height:coverRect.height+'px',margin:'0',zIndex:'90'});
  panel.classList.add('opening-target');panel.hidden=false;window.scrollTo(0,0);
  const rects=[title.getBoundingClientRect(),subtitle.getBoundingClientRect()];
  const l=Math.min(...rects.map(r=>r.left)),t=rects[0].top,w=Math.max(...rects.map(r=>r.right))-l,h=rects[1].bottom-t;
  ghost=document.createElement('div');ghost.className='single-title-flight';ghost.setAttribute('aria-hidden','true');
  Object.assign(ghost.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'});
  [title,subtitle].forEach((node,i)=>{const r=rects[i],c=getComputedStyle(node),line=document.createElement('div');line.textContent=node.textContent;Object.assign(line.style,{position:'absolute',left:r.left-l+'px',top:r.top-t+'px',width:r.width+'px',height:r.height+'px',fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,fontStyle:c.fontStyle,lineHeight:c.lineHeight,letterSpacing:c.letterSpacing,color:c.color,textAlign:c.textAlign,whiteSpace:'nowrap',clipPath:'inset(0 100% 0 0)'});ghost.append(line);});
  // Destination stays mounted and invisible until the handoff.
  const scale=Math.min(paper.width*.85/w,paper.height*.52/h),x=paper.left+paper.width/2-l-w*scale/2,y=paper.top+paper.height*.34-t-h*scale/2;
  const from=`translate(${x}px,${y}px) scale(${scale})`;
  ghost.style.transform=from;document.body.append(ghost);
  for(const [i,line] of [...ghost.children].entries()){await line.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(-10% -10% -10% -10%)'}],{duration:i?1000:1650,easing:'linear',fill:'forwards'}).finished;}
  await wait(500);
  panel.classList.add('title-in-flight');panel.classList.remove('opening-target');
  cover.animate([{opacity:1},{opacity:0}],{duration:2200,easing:'ease-in-out',fill:'forwards'});
  await ghost.animate([{transform:from},{transform:'translate(0px,0px) scale(1)'}],{duration:2200,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).finished;
  reveal();ghost.remove();ghost=null;
 }catch(err){ghost?.remove();cover.style.removeProperty('display');reveal();}
 finally{cover.getAnimations().forEach(a=>a.cancel());cover.classList.remove('single-opening');}
 })();
});
