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
 if(cover.hidden||cover.classList.contains('physical-opening'))return;
 if(Date.now()<birthdayStart && !previewUnlocked){
   if(!earlyDialog.open){earlyCode.value='';earlyError.hidden=true;earlyDialog.showModal();earlyCode.focus();}
   return;
 }
 if(!riddleUnlocked){const dialog=document.getElementById('entry-riddle');if(!dialog.open){dialog.showModal();document.getElementById('secret-answer').focus();}return;}
 previewUnlocked=false;riddleUnlocked=false;
 document.getElementById('birthday-lock-notice').hidden=true;
 this.setAttribute('aria-expanded','true');this.disabled=true;
 animarSobre(cover,document.getElementById('revealed'));
});
