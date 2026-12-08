(()=>{
const cover=document.getElementById('cover'),panel=document.getElementById('revealed'),envelope=cover.querySelector('.envelope');
for(const side of ['left','right']){const piece=document.createElement('span');piece.className='wax-piece '+side;piece.setAttribute('aria-hidden','true');piece.textContent='A';envelope.append(piece);}
for(const disc of panel.querySelectorAll('.record.cover-art')){
 const deck=document.createElement('div');deck.className='vinyl-deck';disc.before(deck);deck.append(disc);
 deck.insertAdjacentHTML('beforeend',`<svg class="tonearm" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="83" cy="14" r="8" fill="#473b39" stroke="#d5b37a" stroke-width="1.5"/><g class="arm-moving"><path d="M83 14 L77 44 Q76 48 72 51 L65 58" fill="none" stroke="#3b3031" stroke-width="6" stroke-linecap="round"/><path d="M83 14 L77 44 Q76 48 72 51 L65 58" fill="none" stroke="#d9c5a5" stroke-width="3" stroke-linecap="round"/><rect x="60" y="54" width="10" height="7" rx="1.5" fill="#9c744b" stroke="#f2d5a5" stroke-width=".7" transform="rotate(-42 65 57.5)"/><circle cx="83" cy="14" r="3" fill="#e9d4b0"/></g></svg>`);
 const zoom=disc.closest('.track')?.querySelector('.art-zoom');
 if(zoom){
  zoom.innerHTML='<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  deck.append(zoom);
 }
}
function write(el){if(!el)return;el.classList.remove('ink-writing');el.classList.add('ink-writing');}
write(cover.querySelector('.cover-name'));

new MutationObserver(()=>{if(!cover.hidden)write(cover.querySelector('.cover-name'));}).observe(cover,{attributes:true,attributeFilter:['hidden']});
})();
