// ══════════════════════════════════════════════════════ UI COMPONENTS (§9.5)
function enhanceTable(tableId, options = {}) {
  const table = document.getElementById(tableId);
  if (!table || table.dataset.enhanced === '1') return;
  table.dataset.enhanced = '1';
  const pageSize = options.pageSize || 10;
  const tbody = table.querySelector('tbody');
  if (!tbody) return;
  const allRows = [...tbody.querySelectorAll('tr')];
  let page = 0;
  let sortCol = -1;
  let sortAsc = true;
  const wrap = table.closest('.table-wrap') || table.parentElement;
  const toolbar = document.createElement('div');
  toolbar.className = 'table-toolbar';
  toolbar.innerHTML = `
    <input type="search" class="form-input" placeholder="Filter rows…" aria-label="Filter table">
    <select class="form-select page-size-select" aria-label="Rows per page"><option>10</option><option>25</option><option>50</option></select>
  `;
  wrap.parentElement.insertBefore(toolbar, wrap);
  const filterInput = toolbar.querySelector('input');
  const sizeSelect = toolbar.querySelector('select');
  sizeSelect.value = String(pageSize);
  const pager = document.createElement('div');
  pager.className = 'pagination';
  wrap.after(pager);
  function visibleRows() {
    const q = (filterInput.value || '').toLowerCase();
    return allRows.filter(r => !q || r.textContent.toLowerCase().includes(q));
  }
  function render() {
    const rows = visibleRows();
    if (sortCol >= 0) {
      rows.sort((a, b) => {
        const av = (a.cells[sortCol]?.textContent || '').trim();
        const bv = (b.cells[sortCol]?.textContent || '').trim();
        const an = parseFloat(av.replace(/[^0-9.-]/g, ''));
        const bn = parseFloat(bv.replace(/[^0-9.-]/g, ''));
        const cmp = (!isNaN(an) && !isNaN(bn)) ? an - bn : av.localeCompare(bv);
        return sortAsc ? cmp : -cmp;
      });
    }
    const ps = parseInt(sizeSelect.value, 10) || 10;
    const totalPages = Math.max(1, Math.ceil(rows.length / ps));
    if (page >= totalPages) page = totalPages - 1;
    tbody.innerHTML = '';
    rows.slice(page * ps, page * ps + ps).forEach(r => tbody.appendChild(r));
    pager.innerHTML = `<span class="text-sm text-sub">Showing ${rows.length ? page * ps + 1 : 0}–${Math.min((page + 1) * ps, rows.length)} of ${rows.length}</span>
      <div class="pagination-btns">
        <button type="button" class="btn btn-sm btn-outline" data-pg="prev">Prev</button>
        <button type="button" class="btn btn-sm btn-outline" data-pg="next">Next</button>
      </div>`;
    pager.querySelector('[data-pg="prev"]').disabled = page <= 0;
    pager.querySelector('[data-pg="next"]').disabled = page >= totalPages - 1;
    pager.querySelector('[data-pg="prev"]').onclick = () => { page--; render(); };
    pager.querySelector('[data-pg="next"]').onclick = () => { page++; render(); };
  }
  filterInput.oninput = () => { page = 0; render(); };
  sizeSelect.onchange = () => { page = 0; render(); };
  table.querySelectorAll('thead th').forEach((th, i) => {
    th.style.cursor = 'pointer';
    th.title = 'Sort';
    th.onclick = () => { sortCol = i; sortAsc = sortCol === i ? !sortAsc : true; render(); };
  });
  render();
}

function updateMobileBottomNav() {
  const nav = document.getElementById('mobileBottomNav');
  if (!nav) return;
  document.body.classList.toggle('role-member', state.role === 'MEMBER');
  if (state.role !== 'MEMBER' || window.innerWidth > 768) {
    nav.innerHTML = '';
    return;
  }
  const items = [
    { id: 'dashboard', icon: '🏠', label: typeof t === 'function' ? t('mobile.home') : 'Home' },
    { id: 'my_equbs', icon: '⚡', label: typeof t === 'function' ? t('mobile.equbs') : 'Equbs' },
    { id: 'my_contributions', icon: '💳', label: typeof t === 'function' ? t('mobile.pay') : 'Pay' },
    { id: 'notifications', icon: '🔔', label: typeof t === 'function' ? t('mobile.alerts') : 'Alerts' },
    { id: 'profile', icon: '👤', label: typeof t === 'function' ? t('common.profile') : 'Profile' },
  ];
  nav.innerHTML = items.map(it => `
    <button type="button" class="mbn-item ${state.currentPage === it.id ? 'active' : ''}" onclick="showPage('${it.id}')">
      <span>${it.icon}</span><span>${it.label}</span>
    </button>
  `).join('');
}
