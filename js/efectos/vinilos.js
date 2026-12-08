(()=>{
const cover=document.getElementById('cover'),panel=document.getElementById('revealed'),envelope=cover.querySelector('.envelope');
for(const side of ['left','right']){const piece=document.createElement('span');piece.className='wax-piece '+side;piece.setAttribute('aria-hidden','true');piece.textContent='A';envelope.append(piece);}
for(const disc of panel.querySelectorAll('.record.cover-art')){
 const deck=document.createElement('div');deck.className='vinyl-deck';disc.before(deck);deck.append(disc);
 deck.insertAdjacentHTML('beforeend',`<span class="vinyl-sheen" aria-hidden="true"></span><span class="vinyl-led" aria-hidden="true"></span><svg class="tonearm" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="85" cy="14" r="8.5" fill="#3a2b2e" stroke="#e4c792" stroke-width="1.5"/><g class="arm-moving"><g class="arm-wobble"><path class="arm-shadow-path" d="M85 14 L78 44 Q77 48 73 51 L65 58" fill="none" stroke="rgba(10,5,8,0.52)" stroke-width="7" stroke-linecap="round"/><path d="M85 14 L78 44 Q77 48 73 51 L65 58" fill="none" stroke="#2d2024" stroke-width="6" stroke-linecap="round"/><path d="M85 14 L78 44 Q77 48 73 51 L65 58" fill="none" stroke="#e2ceb0" stroke-width="2.8" stroke-linecap="round"/><rect x="59" y="53" width="11" height="7" rx="1.6" fill="#9c744b" stroke="#f5dca8" stroke-width=".8" transform="rotate(-42 64.5 56.5)"/><circle cx="62" cy="59" r="1.4" fill="#ffe7b8"/><circle cx="85" cy="14" r="3.2" fill="#f0d7ac"/></g></g></svg>`);
}
function write(el){if(!el)return;el.classList.remove('ink-writing');el.classList.add('ink-writing');}
write(cover.querySelector('.cover-name'));

new MutationObserver(()=>{if(!cover.hidden)write(cover.querySelector('.cover-name'));}).observe(cover,{attributes:true,attributeFilter:['hidden']});
})();
