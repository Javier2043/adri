(()=>{
const $=s=>document.querySelector(s), panel=$('#revealed'), tracks=[...document.querySelectorAll('.track')];
if(!panel||!tracks.length)return;

const dust=document.createElement('div');dust.id='fusion-dust';dust.setAttribute('aria-hidden','true');
for(let i=0;i<7;i++){const star=document.createElement('i');star.textContent=i%3?'·':'✦';star.style.cssText=`left:${(i*37+9)%100}%;top:${(i*23+4)%100}%;font-size:${10+i%4*3}px;animation-delay:-${i%9}s`;dust.append(star);}document.body.prepend(dust);
const mini=document.createElement('aside');mini.id='fusion-mini';mini.hidden=true;mini.setAttribute('aria-label','Reproductor de canciones');mini.innerHTML='<img decoding="async" alt=""><div id="fusion-mini-info"><span id="fusion-mini-title"></span><span id="fusion-mini-time"></span></div><div class="fusion-transport"><button class="fusion-button" type="button" data-action="prev" aria-label="Canción anterior">‹</button><button class="fusion-button" type="button" data-action="play" aria-label="Pausar o reproducir">Ⅱ</button><button class="fusion-button" type="button" data-action="next" aria-label="Canción siguiente">›</button><button class="fusion-button" type="button" data-action="close" aria-label="Cerrar reproductor">×</button><button class="fusion-button" type="button" data-action="mute" aria-label="Silenciar">♪</button></div><div class="fusion-seek"><input type="range" min="0" max="100" step="0.1" value="0" aria-label="Posición de reproducción"><span class="fusion-message" role="status"></span></div>';document.body.append(mini);
let current=null;const seek=mini.querySelector("input"),message=mini.querySelector(".fusion-message");let dragging=false;
let vinylTrack = null;
function updateVinyl(track, audio) {
  if (vinylTrack !== track) {
    vinylTrack?.classList.remove('vinyl-engaged', 'fusion-playing');
    vinylTrack = track;
    track?.classList.add('vinyl-engaged');
  }
  if (!track) return;

  const progress = Number.isFinite(audio.duration) && audio.duration > 0
    ? Math.max(0, Math.min(1, audio.currentTime / audio.duration))
    : 0;
  const angle = (-23 + progress * 13).toFixed(1) + 'deg';
  if (track.style.getPropertyValue('--tonearm-angle') !== angle) {
    track.style.setProperty('--tonearm-angle', angle);
  }

  const playing = !audio.paused && !audio.ended && !audio.error && !audio.seeking &&
    audio.readyState >= 3 && (audio.adriPlaying?.() ?? true);
  track.classList.toggle('fusion-playing', playing);
}
function fmt(n){n=Math.floor(Number(n)||0);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function update(){const audio=panel.querySelector('.song-player audio');if(current!==audio){message.textContent='';}current=audio;const card=audio?.closest('.track');const hide=!audio||panel.hidden;updateVinyl(hide ? null : card,audio);if(mini.hidden!==hide)mini.hidden=hide;document.body.classList.toggle('fusion-mini-open',!mini.hidden);if(mini.hidden)return;const image=mini.querySelector('img'),src=card.querySelector('.cover-art img').src;if(image.getAttribute('src')!==src)image.src=src;const title=$('#fusion-mini-title'),name=card.querySelector('h3').textContent;if(title.textContent!==name)title.textContent=name;const time=$('#fusion-mini-time'),value=fmt(audio.currentTime)+(Number.isFinite(audio.duration)?' / '+fmt(audio.duration):'');if(time.textContent!==value)time.textContent=value;const play=mini.querySelector('[data-action="play"]'),isPlaying=audio.adriPlaying?audio.adriPlaying():!audio.paused,label=isPlaying?'Ⅱ':'▶';if(play.textContent!==label)play.textContent=label;play.setAttribute('aria-label',isPlaying?'Pausar':'Reproducir');const mute=mini.querySelector('[data-action="mute"]');mute.textContent=audio.muted?'🔇':'♪';mute.setAttribute('aria-label',audio.muted?'Activar sonido':'Silenciar');mute.setAttribute('aria-pressed',String(audio.muted));seek.disabled=!Number.isFinite(audio.duration)||audio.duration<=0;if(!dragging&&!seek.disabled)seek.value=100*audio.currentTime/audio.duration;}
for(const ev of ['play','playing','pause','waiting','ended','timeupdate','loadedmetadata','durationchange','seeking','seeked','error','playblocked'])panel.addEventListener(ev,update,true);
new MutationObserver(update).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
mini.addEventListener('click',e=>{const action=e.target.dataset.action;if(!current||!action)return;const card=current.closest('.track');if(action==='play'){if(current.adriPlaying?!current.adriPlaying():current.paused){current.muted=false;message.textContent='';(current.adriPlay?current.adriPlay():current.play()).catch(()=>{message.textContent='Pulsa reproducir para activar el sonido.';});}else if(current.adriPause)current.adriPause();else current.pause();}else if(action==='mute'){current.muted=!current.muted;}else if(action==='close'){card.querySelector('.song-play[aria-expanded="true"]')?.click();}else{const i=tracks.indexOf(card)+(action==='next'?1:-1);const target=tracks[(i+tracks.length)%tracks.length];const details=target.querySelector('details');if(details)details.open=true;target.querySelector('.song-play')?.click();}update();});
seek.addEventListener('pointerdown',()=>dragging=true);seek.addEventListener('input',()=>{if(current&&Number.isFinite(current.duration)){const position=Number(seek.value)/100*current.duration;if(current.adriSeek)current.adriSeek(position);else current.currentTime=position;}});seek.addEventListener('change',()=>{dragging=false;update();});seek.addEventListener('pointercancel',()=>{dragging=false;update();});panel.addEventListener('playblocked',()=>{message.textContent='Pulsa reproducir para activar el sonido.';},true);panel.addEventListener('playing',()=>{message.textContent='';},true);
update();
})();
