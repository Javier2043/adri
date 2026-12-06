(function(){
const cover=document.getElementById('cover'), button=document.getElementById('discover'), panel=document.getElementById('revealed'), envelope=cover.querySelector('.envelope');
const tracks=[...panel.querySelectorAll('.track')];
tracks.forEach((track,i)=>{
 track.style.setProperty('--order',i);

});
envelope.addEventListener('click',()=>button.click());
envelope.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();button.click();}});
document.getElementById('close-envelope').addEventListener('click',()=>{
 panel.hidden=true;panel.classList.remove('reveal-in');cover.classList.remove('opening');cover.hidden=false;
 button.disabled=false;button.setAttribute('aria-expanded','false');
 tracks.forEach(t=>t.querySelector('details').open=false);
 window.scrollTo({top:0,behavior:'instant'});button.focus({preventScroll:true});
});
})();
