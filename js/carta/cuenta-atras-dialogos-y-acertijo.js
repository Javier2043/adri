(()=>{
const q=(x)=>document.querySelector(x);const countdown=q('#birthday-countdown'), greeting=q('#birthday-greeting'), notice=q('#birthday-lock-notice');
function tick(){const now=Date.now(), left=birthdayStart-now;if(countdown.hidden!==(left<=0))countdown.hidden=left<=0;const action = left > 0 ? 'Abrir con código' : 'Abrir mi carta';
if (q('#cover-action').textContent !== action) q('#cover-action').textContent = action;
q('.envelope').setAttribute('aria-label', action);
q('#cover').classList.toggle('birthday-seal', now >= birthdayStart && now < birthdayEnd);
const hideGreeting=now<birthdayStart||now>=birthdayEnd;if(greeting.hidden!==hideGreeting)greeting.hidden=hideGreeting;if(left>0){const seconds=Math.floor(left/1000);const values=[Math.floor(seconds/86400),Math.floor(seconds%86400/3600),Math.floor(seconds%3600/60),seconds%60];['days','hours','minutes','seconds'].forEach((key,i)=>{const el=q('#cd-'+key),v=String(values[i]).padStart(2,'0');if(el.textContent!==v)el.textContent=v;});}else if(!notice.hidden){notice.hidden=true;}}
tick();setInterval(tick,1000);
const pdf=q('#pdf-dialog');pdf.querySelector('.dialog-close').addEventListener('click',()=>pdf.close());pdf.addEventListener('click',e=>{if(e.target===pdf)pdf.close();});
pdf.close?.();q('#read-letter').addEventListener('click',()=>{pdf.showModal();q('#letter-pages').scrollTop=0;});q('#pdf-download').addEventListener('click',()=>q('#download-letter').click());
let attempts = 0;
const secretAnswer = q('#secret-answer');
const secretSlots = [...document.querySelectorAll('#riddle-slots span')];
const secretFeedback = q('#secret-feedback');
function syncSecretSlots() {
  if (!secretSlots.length) return;
  const chars = secretAnswer.value.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]/g, '').slice(0, 6).toUpperCase();
  const focused = document.activeElement === secretAnswer;
  secretSlots.forEach((slot, i) => {
    const ch = chars[i] || '';
    slot.textContent = ch;
    slot.classList.toggle('is-filled', Boolean(ch));
    slot.classList.toggle('is-current', focused && i === Math.min(chars.length, secretSlots.length - 1));
  });
}
q('#riddle-slots')?.addEventListener('click', () => secretAnswer.focus());
secretAnswer.addEventListener('input', syncSecretSlots);
secretAnswer.addEventListener('focus', syncSecretSlots);
secretAnswer.addEventListener('blur', syncSecretSlots);
q('#entry-riddle').addEventListener('close', syncSecretSlots);
syncSecretSlots();
const letterPreview = q('#riddle-letter-preview');
const passageButton = q('#riddle-show-paragraph');
const passageMarker = q('#riddle-paragraph-marker');for(const item of document.querySelectorAll('.riddle-clue')){const btn=item.querySelector('.riddle-clue-hint'),help=item.querySelector('.riddle-clue-help'),idx=Number(item.dataset.clue);if(btn&&help)btn.addEventListener('click',()=>{const info=window.adriPistasAcceso?.pistaDe?.(idx);if(!info)return;const opening=help.hidden;help.textContent=info.ayuda;help.hidden=!opening;btn.setAttribute('aria-expanded',String(opening));btn.textContent=opening?'Ocultar':'Pista';if(opening)showPassageHint(info.pasaje);});}

const clues = [...document.querySelectorAll('.riddle-clue')];
const navigation = document.createElement('nav');
navigation.className = 'clue-tabs';
navigation.setAttribute('aria-label', 'Pistas de la llave');
clues[0].before(navigation);
const paragraphs = [3, 3, 8, 9, 4, 4];
function selectClue(selected) {
  clues.forEach((card, i) => {
    card.hidden = i !== selected;
    navigation.children[i].setAttribute('aria-pressed', String(!card.hidden));
  });
}
clues.forEach((card, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = i + 1;
  button.setAttribute('aria-label', 'Pista ' + (i + 1));
  button.onclick = () => selectClue(i);
  navigation.append(button);
  const passage = document.createElement('details');
  const label = document.createElement('summary');
  label.textContent = 'Ver párrafo';
  const excerpt = document.createElement('p');
  passage.addEventListener('toggle', () => {
    if (passage.open) excerpt.textContent = window.adriCartaContenido[0][paragraphs[i]].texto;
  });
  passage.append(label, excerpt);
  card.append(passage);
});
selectClue(0);
q('#entry-riddle').addEventListener('close', () => selectClue(0));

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

q('#secret-form').addEventListener('submit', event => {
  event.preventDefault();
  const result = window.adriPistasAcceso.comprobar(secretAnswer.value, 2, ++attempts);
  if (!result.correcta) {
    secretFeedback.textContent = result.pista;
    showPassageHint(result.pasaje);
    return;
  }
  riddleUnlocked = true;
  q('#entry-riddle').close();
  attempts = 0;
  letterPreview.open = false;
  showPassageHint(null);document.querySelectorAll('.riddle-clue').forEach(item=>{const btn=item.querySelector('.riddle-clue-hint'),help=item.querySelector('.riddle-clue-help');if(help)help.hidden=true;if(btn){btn.setAttribute('aria-expanded','false');btn.textContent='Pista';}});
  secretAnswer.value = '';
  secretFeedback.textContent = '';
  syncSecretSlots();
  q('#discover').click();
});
q('#riddle-cancel').addEventListener('click', () => q('#entry-riddle').close());

})();
