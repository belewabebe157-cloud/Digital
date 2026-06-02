// ══════════════════════════════════════════════════════ TOAST
function toast(msg, type='info') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = {info:'ℹ️',success:'✅',error:'❌',warning:'⚠️'};
  t.innerHTML = `<span>${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; t.style.transform='translateX(40px)'; setTimeout(()=>t.remove(),300); }, 3500);
}

// ══════════════════════════════════════════════════════ CHART ANIMATION
function animateCharts() {
  document.querySelectorAll('.chart-bar[data-target]').forEach((bar,i) => {
    setTimeout(()=>{ bar.style.height = bar.dataset.target; }, i*80);
  });
}

// Override showPage to trigger chart animation
const _origShow = showPage;
// MutationObserver to animate charts after page renders
const mo = new MutationObserver(()=>{ animateCharts(); });
document.addEventListener('DOMContentLoaded', ()=>{
  const mc = document.getElementById('mainContent');
  if(mc) mo.observe(mc, {childList:true,subtree:true});
});
setTimeout(()=>{
  const mc = document.getElementById('mainContent');
  if(mc) mo.observe(mc, {childList:true,subtree:true});
},2000);

// Search handler
document.addEventListener('DOMContentLoaded', ()=>{
  const si = document.getElementById('searchInput');
  if(si) si.addEventListener('keydown', e=>{
    if(e.key==='Enter' && e.target.value.trim()) {
      globalSearch(e.target.value);
      e.target.value='';
    }
  });
});
window.addEventListener('resize', () => { if (typeof updateMobileBottomNav === 'function') updateMobileBottomNav(); });

// Close modal on overlay click
document.getElementById('modalOverlay')?.addEventListener('click', function(e){
  if(e.target===this) closeModal();
});
