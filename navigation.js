document.querySelectorAll('.header details').forEach(panel=>{
const toggle=panel.querySelector('summary');
document.addEventListener('click',e=>{if(!panel.contains(e.target)||e.target.closest('a'))panel.open=false});
document.addEventListener('keydown',e=>{if(panel.open&&e.key==='Escape'){panel.open=false;toggle.focus()}},true);
panel.addEventListener('focusout',e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget))panel.open=false});
window.addEventListener('resize',()=>{if(!panel.offsetWidth)panel.open=false});
});