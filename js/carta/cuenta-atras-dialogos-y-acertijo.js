(()=>{
const q=(x)=>document.querySelector(x);const countdown=q('#birthday-countdown'), greeting=q('#birthday-greeting'), notice=q('#birthday-lock-notice');
function tick(){const now=Date.now(), left=birthdayStart-now;if(countdown.hidden!==(left<=0))countdown.hidden=left<=0;const hideGreeting=now<birthdayStart||now>=birthdayEnd;if(greeting.hidden!==hideGreeting)greeting.hidden=hideGreeting;if(left>0){const seconds=Math.floor(left/1000);const values=[Math.floor(seconds/86400),Math.floor(seconds%86400/3600),Math.floor(seconds%3600/60),seconds%60];['days','hours','minutes','seconds'].forEach((key,i)=>{const el=q('#cd-'+key),v=String(values[i]).padStart(2,'0');if(el.textContent!==v)el.textContent=v;});}else if(!notice.hidden){notice.hidden=true;}}
tick();setInterval(tick,1000);
const art=q('#art-dialog'),pdf=q('#pdf-dialog');document.querySelectorAll('.art-zoom').forEach(b=>b.addEventListener('click',()=>{let img=b.closest('.track').querySelector('img');q('#large-art').src=img.src;q('#large-art').alt=img.alt;art.showModal();}));[art,pdf].forEach(d=>{d.querySelector('.dialog-close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close();});});
pdf.close?.();q('#read-letter').addEventListener('click',()=>{pdf.showModal();q('#letter-pages').scrollTop=0;});q('#pdf-download').addEventListener('click',()=>q('#download-letter').click());
let riddleStage = 1;
let attempts = 0;
const secretAnswer = q('#secret-answer');
const secretFeedback = q('#secret-feedback');
const letterPreview = q('#riddle-letter-preview');
const passageButton = q('#riddle-show-paragraph');
const passageMarker = q('#riddle-paragraph-marker');

function showPassageHint(passage) {
  passageButton.hidden = !passage;
  passageMarker.hidden = true;
  passageMarker.dataset.passage = passage || '';
}

passageButton.addEventListener('click', () => {
  letterPreview.open = true;
  passageMarker.hidden = false;
  passageMarker.focus({ preventScroll: true });
  passageMarker.scrollIntoView({
    block: 'center',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
});

function showRiddleStage(stage) {
  riddleStage = stage;
  attempts = 0;
  const second = stage === 2;
  q('#riddle-first').hidden = second;
  q('#riddle-second').hidden = !second;
  letterPreview.open = false;
  showPassageHint(null);
  q('#riddle-stage').textContent = second ? 'LLAVE 2 DE 2' : 'LLAVE 1 DE 2';
  q('#riddle-answer-label').textContent = second ? '¿Qué palabra has encontrado en la carta?' : '¿Qué palabra esconden?';
  q('#riddle-submit').textContent = second ? 'Abrir el sobre' : 'Comprobar primera llave';
  secretAnswer.value = '';
  secretFeedback.textContent = second ? 'Primera llave encontrada.' : '';
}

q('#secret-form').addEventListener('submit', event => {
  event.preventDefault();
  const result = window.adriPistasAcceso.comprobar(secretAnswer.value, riddleStage, ++attempts);
  if (!result.correcta) {
    secretFeedback.textContent = result.pista;
    showPassageHint(result.pasaje);
    return;
  }
  if (riddleStage === 1) {
    showRiddleStage(2);
    secretAnswer.focus();
    return;
  }
  riddleUnlocked = true;
  q('#entry-riddle').close();
  showRiddleStage(1);
  q('#discover').click();
});
q('#riddle-cancel').addEventListener('click', () => q('#entry-riddle').close());

})();
