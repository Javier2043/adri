(()=>{
const $=s=>document.querySelector(s), panel=$('#revealed'), tracks=[...document.querySelectorAll('.track')];
if(!panel||!tracks.length)return;

const dust=document.createElement('div');dust.id='fusion-dust';dust.setAttribute('aria-hidden','true');
for(let i=0;i<7;i++){const star=document.createElement('i');star.textContent=i%3?'·':'✦';star.style.cssText=`left:${(i*37+9)%100}%;top:${(i*23+4)%100}%;font-size:${10+i%4*3}px;animation-delay:-${i%9}s`;dust.append(star);}document.body.prepend(dust);
const mini=document.createElement('aside');mini.id='fusion-mini';mini.hidden=true;mini.setAttribute('aria-label','Reproductor de canciones');mini.innerHTML='<img decoding="async" alt=""><div id="fusion-mini-info"><span id="fusion-mini-title"></span><span id="fusion-mini-time"></span></div><div class="fusion-transport"><button class="fusion-button" type="button" data-action="prev" aria-label="Canción anterior">‹</button><button class="fusion-button" type="button" data-action="play" aria-label="Pausar o reproducir">Ⅱ</button><button class="fusion-button" type="button" data-action="next" aria-label="Canción siguiente">›</button><button class="fusion-button" type="button" data-action="close" aria-label="Cerrar reproductor">×</button><button class="fusion-button" type="button" data-action="mute" aria-label="Silenciar">♪</button></div><div class="fusion-seek"><input type="range" min="0" max="100" step="0.1" value="0" aria-label="Posición de reproducción"><span class="fusion-message" role="status"></span></div>';document.body.append(mini);
let current=null;const seek=mini.querySelector("input"),message=mini.querySelector(".fusion-message");let dragging=false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let vinylTrack = null, ytTrack = null, vinylPlaying = false, vinylAngle = 0, vinylSpeed = 0, vinylRaf = 0, vinylLast = 0;
function stepVinyl(now) {
  vinylRaf = 0;
  if (!vinylTrack || reducedMotion.matches) {
    vinylSpeed = 0;
    return;
  }
  const dt = Math.min(0.05, Math.max(0, (now - vinylLast) / 1000));
  vinylLast = now;
  const target = vinylPlaying ? 155 : 0;
  vinylSpeed += (target - vinylSpeed) * Math.min(1, dt * (vinylPlaying ? 2.1 : 1.7));
  if (vinylSpeed < 0.25 && !vinylPlaying) {
    vinylSpeed = 0;
    vinylTrack.style.setProperty('--tonearm-wobble', '0deg');
    return;
  }
  vinylAngle = (vinylAngle + vinylSpeed * dt) % 360;
  const disc = vinylTrack.querySelector('.record.cover-art');
  if (disc) disc.style.transform = 'rotate(' + vinylAngle.toFixed(2) + 'deg)';
  const miniImg = !mini.hidden && mini.querySelector('img');
  if (miniImg) {
    if (vinylPlaying || vinylSpeed > 0.25) miniImg.style.transform = 'rotate(' + (vinylAngle * 0.5).toFixed(2) + 'deg)';
    else miniImg.style.removeProperty('transform');
  }
  const wobble = (Math.sin(now * 0.0055) * 1.25 * (vinylSpeed / 155)).toFixed(2) + 'deg';
  vinylTrack.style.setProperty('--tonearm-wobble', wobble);
  vinylRaf = requestAnimationFrame(stepVinyl);
}
function ensureVinylSpin() {
  if (reducedMotion.matches || vinylRaf || (!vinylPlaying && vinylSpeed <= 0)) return;
  vinylLast = performance.now();
  vinylRaf = requestAnimationFrame(stepVinyl);
}
function updateVinyl(track, audio) {
  const activeTrack = track || ytTrack;
  if (vinylTrack !== activeTrack) {
    if (vinylTrack) {
      vinylTrack.classList.remove('vinyl-engaged', 'fusion-playing');
      vinylTrack.style.removeProperty('--tonearm-wobble');
      const prevDisc = vinylTrack.querySelector('.record.cover-art');
      if (prevDisc) prevDisc.style.removeProperty('transform');
    }
    vinylTrack = activeTrack;
    vinylAngle = 0;
    vinylSpeed = 0;
    activeTrack?.classList.add('vinyl-engaged');
  }
  if (!activeTrack) {
    vinylPlaying = false;
    return;
  }

  let progress = 0.15;
  let playing = false;
  if (audio && track) {
    progress = Number.isFinite(audio.duration) && audio.duration > 0
      ? Math.max(0, Math.min(1, audio.currentTime / audio.duration))
      : 0;
    playing = !audio.paused && !audio.ended && !audio.error && !audio.seeking &&
      audio.readyState >= 3 && (audio.adriPlaying?.() ?? true);
  } else if (ytTrack === activeTrack) {
    playing = true;
  }

  const angle = (-28 + progress * 22).toFixed(1) + 'deg';
  if (activeTrack.style.getPropertyValue('--tonearm-angle') !== angle) {
    activeTrack.style.setProperty('--tonearm-angle', angle);
  }
  vinylPlaying = playing;
  activeTrack.classList.toggle('fusion-playing', playing);
  mini.classList.toggle('is-playing', playing);
  if (playing || vinylSpeed > 0) ensureVinylSpin();
}
function fmt(n){n=Math.floor(Number(n)||0);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function update(){const audio=panel.querySelector('.song-player audio');if(current!==audio){message.textContent='';}current=audio;const card=audio?.closest('.track');const hide=!audio||panel.hidden;updateVinyl(hide ? null : card,audio);if(mini.hidden!==hide)mini.hidden=hide;document.body.classList.toggle('fusion-mini-open',!mini.hidden);if(mini.hidden)return;const image=mini.querySelector('img'),src=card.querySelector('.cover-art img').src;if(image.getAttribute('src')!==src)image.src=src;const title=$('#fusion-mini-title'),name=card.querySelector('h3').textContent;if(title.textContent!==name)title.textContent=name;const time=$('#fusion-mini-time'),value=fmt(audio.currentTime)+(Number.isFinite(audio.duration)?' / '+fmt(audio.duration):'');if(time.textContent!==value)time.textContent=value;const play=mini.querySelector('[data-action="play"]'),isPlaying=audio.adriPlaying?audio.adriPlaying():!audio.paused,label=isPlaying?'Ⅱ':'▶';if(play.textContent!==label)play.textContent=label;play.setAttribute('aria-label',isPlaying?'Pausar':'Reproducir');const mute=mini.querySelector('[data-action="mute"]');mute.textContent=audio.muted?'🔇':'♪';mute.setAttribute('aria-label',audio.muted?'Activar sonido':'Silenciar');mute.setAttribute('aria-pressed',String(audio.muted));seek.disabled=!Number.isFinite(audio.duration)||audio.duration<=0;if(!dragging&&!seek.disabled)seek.value=100*audio.currentTime/audio.duration;}
for(const ev of ['play','playing','pause','waiting','ended','timeupdate','loadedmetadata','durationchange','seeking','seeked','error','playblocked'])panel.addEventListener(ev,update,true);
new MutationObserver(update).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
mini.addEventListener('click',e=>{const action=e.target.dataset.action;if(!current||!action)return;const card=current.closest('.track');if(action==='play'){if(current.adriPlaying?!current.adriPlaying():current.paused){current.muted=false;message.textContent='';(current.adriPlay?current.adriPlay():current.play()).catch(()=>{message.textContent='Pulsa reproducir para activar el sonido.';});}else if(current.adriPause)current.adriPause();else current.pause();}else if(action==='mute'){current.muted=!current.muted;}else if(action==='close'){card.querySelector('.song-play[aria-expanded="true"]')?.click();}else{const i=tracks.indexOf(card)+(action==='next'?1:-1);const target=tracks[(i+tracks.length)%tracks.length];const details=target.querySelector('details');if(details)details.open=true;target.querySelector('.song-play')?.click();}update();});
seek.addEventListener('pointerdown',()=>dragging=true);seek.addEventListener('input',()=>{if(current&&Number.isFinite(current.duration)){const position=Number(seek.value)/100*current.duration;if(current.adriSeek)current.adriSeek(position);else current.currentTime=position;}});seek.addEventListener('change',()=>{dragging=false;update();});seek.addEventListener('pointercancel',()=>{dragging=false;update();});panel.addEventListener('playblocked',()=>{message.textContent='Pulsa reproducir para activar el sonido.';},true);panel.addEventListener('playing',()=>{message.textContent='';},true);
document.addEventListener('yt-modal-open',e=>{ytTrack=e.detail?.track||null;update();});
document.addEventListener('yt-modal-close',()=>{ytTrack=null;update();});
update();
})();
