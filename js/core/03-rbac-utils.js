// ══════════════════════════════════════════════════════ RBAC (System Spec + Master Doc §5)
const PAGE_PERMISSIONS = {
  dashboard: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','ACCOUNTANT','COMPLIANCE_OFFICER','AUDITOR','CSO','BRANCH_ADMIN','MEMBER'],
  equbs: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','BRANCH_ADMIN','AUDITOR','MEMBER'],
  members: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','BRANCH_ADMIN','COMPLIANCE_OFFICER','AUDITOR','CSO'],
  kyc: ['SUPER_ADMIN','SYSTEM_ADMIN','COMPLIANCE_OFFICER','BRANCH_ADMIN','AUDITOR'],
  finance: ['SUPER_ADMIN','ACCOUNTANT','AUDITOR','BRANCH_ADMIN'],
  transactions: ['SUPER_ADMIN','ACCOUNTANT','EQUB_MANAGER','COMPLIANCE_OFFICER','AUDITOR','BRANCH_ADMIN','MEMBER'],
  reconciliation: ['SUPER_ADMIN','ACCOUNTANT'],
  draws: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','BRANCH_ADMIN','ACCOUNTANT','AUDITOR','MEMBER','COMPLIANCE_OFFICER'],
  video: ['SUPER_ADMIN','EQUB_MANAGER','AUDITOR','MEMBER'],
  bidding: ['SUPER_ADMIN','EQUB_MANAGER','MEMBER'],
  reports: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','ACCOUNTANT','COMPLIANCE_OFFICER','AUDITOR','BRANCH_ADMIN','MEMBER'],
  executive_analytics: ['SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN','EQUB_MANAGER','ACCOUNTANT','AUDITOR'],
  audit: ['SUPER_ADMIN','SYSTEM_ADMIN','COMPLIANCE_OFFICER','AUDITOR'],
  notifications: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','ACCOUNTANT','COMPLIANCE_OFFICER','CSO','MEMBER','BRANCH_ADMIN'],
  profile: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','ACCOUNTANT','COMPLIANCE_OFFICER','AUDITOR','CSO','BRANCH_ADMIN','MEMBER','GUEST'],
  settings: ['SUPER_ADMIN','SYSTEM_ADMIN'],
  platform_config: ['SUPER_ADMIN','SYSTEM_ADMIN'],
  support: ['CSO','SUPER_ADMIN'],
  my_equbs: ['MEMBER'],
  my_contributions: ['MEMBER'],
  my_credit: ['MEMBER'],
  guest_home: ['GUEST'],
  integrations: ['SUPER_ADMIN','SYSTEM_ADMIN','ACCOUNTANT'],
  infra_health: ['SUPER_ADMIN','SYSTEM_ADMIN','AUDITOR'],
  database_backup: ['SUPER_ADMIN','SYSTEM_ADMIN'],
  security_settings: ['SUPER_ADMIN','SYSTEM_ADMIN'],
  users_roles: ['SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN'],
  active_sessions: ['SUPER_ADMIN','SYSTEM_ADMIN','EQUB_MANAGER','MEMBER','BRANCH_ADMIN'],
  mfa_policy: ['SUPER_ADMIN','SYSTEM_ADMIN','MEMBER'],
  payment_gateways: ['SUPER_ADMIN','SYSTEM_ADMIN','MEMBER'],
  aml_monitoring: ['SUPER_ADMIN','COMPLIANCE_OFFICER'],
  credit_score: ['SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN','EQUB_MANAGER','ACCOUNTANT','AUDITOR','COMPLIANCE_OFFICER'],
  branches: ['SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN'],
  announcements: ['SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN','EQUB_MANAGER','CSO','MEMBER'],
  bulk_operations: ['SUPER_ADMIN','SYSTEM_ADMIN','BRANCH_ADMIN'],
  penalties: ['SUPER_ADMIN','BRANCH_ADMIN','ACCOUNTANT','EQUB_MANAGER'],
  disbursements: ['SUPER_ADMIN','ACCOUNTANT'],
  referrals: ['SUPER_ADMIN','BRANCH_ADMIN','EQUB_MANAGER'],
};

const PAGE_TITLES = {
  dashboard:'Dashboard', equbs:'Equb Groups', members:'Members', kyc:'KYC Review',
  finance:'Finance & Ledger', transactions:'Transactions', reconciliation:'Reconciliation',
  draws:'Draw Events', video:'Video Sessions', bidding:'Bidding (Seleme)',
  reports:'Reports & Analytics', executive_analytics:'Executive Analytics',
  audit:'Audit Logs', notifications:'Notifications', profile:'My Profile',
  settings:'System Settings', platform_config:'System Configuration',
  support:'Support Tickets', my_equbs:'My Equb Groups', my_contributions:'My Contributions',
  my_credit:'My Credit Score', guest_home:'Welcome',
  integrations:'Integrations', infra_health:'Infrastructure Health',
  database_backup:'Database & Backup', security_settings:'Security Settings',
  users_roles:'Users & Roles', active_sessions:'Active Sessions', mfa_policy:'MFA Policy',
  payment_gateways:'Payment Integration', aml_monitoring:'AML Monitoring',
  credit_score:'Credit Score', branches:'Branch Management', announcements:'Announcements',
  bulk_operations:'Bulk Operations', penalties:'Penalty Management', disbursements:'Disbursements',
  referrals:'Referral Management',
  access_control:'Role & Permission Management',
};

PAGE_PERMISSIONS.access_control = ['SUPER_ADMIN', 'SYSTEM_ADMIN'];

function canAccessPage(pageId) {
  const dynamic = typeof dynamicCanAccessPage === 'function' ? dynamicCanAccessPage(pageId) : null;
  if (dynamic !== null) return dynamic;
  const roleKey = typeof getEffectiveRoleKey === 'function' ? getEffectiveRoleKey() : state.role;
  const allowed = PAGE_PERMISSIONS[pageId];
  return !allowed || allowed.includes(roleKey);
}

function isReadOnlyRole() {
  return state.role === 'AUDITOR';
}

function canWritePage(pageId) {
  const roleKey = typeof getEffectiveRoleKey === 'function' ? getEffectiveRoleKey() : state.role;
  if (isReadOnlyRole() || roleKey === 'AUDITOR') return false;
  const isCustom = typeof getCustomRoles === 'function' && getCustomRoles().some(r => r.key === roleKey);
  const permOverride = typeof LS !== 'undefined' && LS.get('equb_role_permissions')?.[roleKey] != null;
  if ((isCustom || permOverride) && typeof roleCanPerform === 'function') {
    return roleCanPerform(pageId, 'write') || roleCanPerform(pageId, 'manage');
  }
  if (roleKey === 'CSO' && ['finance','reconciliation','disbursements','penalties'].includes(pageId)) return false;
  if (roleKey === 'EQUB_MANAGER' && ['finance','reconciliation','disbursements','settings','users_roles','access_control'].includes(pageId)) return false;
  if (roleKey === 'MEMBER' && !['my_equbs','my_contributions','my_credit','profile','bidding','payment_gateways','notifications','mfa_policy','dashboard','draws','video'].includes(pageId)) return false;
  if (pageId === 'access_control') return ['SUPER_ADMIN','SYSTEM_ADMIN'].includes(roleKey);
  return true;
}

function filterByBranchScope(items, branchKey = 'branch') {
  if (!items || !items.length) return items || [];
  if (state.role !== 'BRANCH_ADMIN') return items;
  const branch = ROLES.BRANCH_ADMIN?.branch || 'Bishoftu';
  return items.filter(i => (i[branchKey] || '') === branch);
}

function emptyState(icon, title, text, ctaHtml='') {
  return `<div class="empty-state" role="status"><div class="empty-state-icon">${icon}</div><div class="empty-state-title">${title}</div><p class="text-sm">${text}</p>${ctaHtml?`<div style="margin-top:16px">${ctaHtml}</div>`:''}</div>`;
}
function formatETB(n) { return 'ETB ' + Number(n||0).toLocaleString('en-ET'); }
function validateRequired(ids) {
  let ok = true;
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const v = (el.value || '').trim();
    let err = el.parentElement.querySelector('.field-error');
    if (!v) { ok = false; el.classList.add('invalid');
      if (!err) { err = document.createElement('div'); err.className = 'field-error'; el.parentElement.appendChild(err); }
      err.textContent = 'This field is required';
    } else { el.classList.remove('invalid'); if (err) err.remove(); }
  });
  return ok;
}
function exportTableCSV(tableId, filename) {
  const table = document.getElementById(tableId);
  if (!table) { toast('No table to export','error'); return; }
  const rows = [...table.querySelectorAll('tr')].map(tr =>
    [...tr.querySelectorAll('th,td')].map(c => '"' + c.innerText.replace(/"/g,'""').trim() + '"').join(',')
  );
  const blob = new Blob([rows.join('\n')], {type:'text/csv'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  toast('Export downloaded','success');
}
function exportReportPDF() { toast('Generating PDF…','info'); setTimeout(()=>toast('Report exported — Lakeview_Report.pdf','success'), 1200); }
function renderBreadcrumbs(pageId) {
  const dash = typeof t === 'function' ? t('common.dashboard') : 'Dashboard';
  const current = typeof I18n !== 'undefined' ? I18n.getPageTitle(pageId) : (PAGE_TITLES[pageId] || pageId);
  if (pageId === 'dashboard') return `<nav class="breadcrumbs" aria-label="Breadcrumb"><span>${dash}</span></nav>`;
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a onclick="showPage('dashboard')">${dash}</a> › <span>${current}</span></nav>`;
}
function toggleSidebar(open) {
  document.getElementById('sidebar').classList.toggle('open', open);
  document.getElementById('sidebarOverlay').classList.toggle('show', open);
}
function openDrawer(title, html) {
  document.getElementById('drawerTitle').textContent = title;
  document.getElementById('drawerBody').innerHTML = html;
  document.getElementById('drawerOverlay').classList.remove('hidden');
}
function closeDrawer() { document.getElementById('drawerOverlay').classList.add('hidden'); }
function toggleLang() {
  if (typeof I18n === 'undefined') return;
  const next = I18n.getLocale() === 'en' ? 'am' : 'en';
  I18n.setLocale(next);
  if (typeof mountLanguageSwitcher === 'function') mountLanguageSwitcher();
  if (typeof refreshLocaleUI === 'function') refreshLocaleUI();
}
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  LS.set('equb_dark', document.body.classList.contains('dark-mode'));
  toast(document.body.classList.contains('dark-mode') ? 'Dark mode on' : 'Light mode on', 'info');
}
function globalSearch(q) {
  q = q.trim().toLowerCase();
  if (!q) return;
  const members = filterByBranchScope(state.data.members()).filter(m => m.name_en.toLowerCase().includes(q) || m.code.toLowerCase().includes(q) || (m.phone||'').includes(q));
  if (members.length && canAccessPage('members')) { showPage('members'); setTimeout(() => filterMembersTable(q), 100); toast(`Found ${members.length} member(s)`, 'success'); return; }
  const equbs = filterByBranchScope(state.data.equbs()).filter(e => e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q));
  if (equbs.length && canAccessPage('equbs')) { showPage('equbs'); toast(`Found ${equbs.length} equb(s)`, 'success'); return; }
  toast('No matches found', 'warning');
}

window.changePagLimit = function (limit) {
  if (!state.pagination) state.pagination = { limit: 10, page: 1 };
  state.pagination.limit = Number(limit);
  state.pagination.page = 1;
  showPage(state.currentPage);
};

window.prevPagPage = function () {
  if (state.pagination && state.pagination.page > 1) {
    state.pagination.page--;
    showPage(state.currentPage);
  }
};

window.nextPagPage = function (total) {
  if (!state.pagination) state.pagination = { limit: 10, page: 1 };
  const maxPage = Math.max(1, Math.ceil(total / state.pagination.limit));
  if (state.pagination.page < maxPage) {
    state.pagination.page++;
    showPage(state.currentPage);
  }
};

function renderPaginationControls(total) {
  if (!state.pagination) state.pagination = { limit: 10, page: 1 };
  const limit = state.pagination.limit || 10;
  const page = state.pagination.page || 1;
  const maxPage = Math.max(1, Math.ceil(total / limit));
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);
  return `
    <div class="flex justify-between items-center mt-16 px-16 pb-16" style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border-top:1px solid var(--border)">
      <div style="font-size:12px; color:var(--sub)">
        Showing <span class="font-bold">${start}</span> to <span class="font-bold">${end}</span> of <span class="font-bold">${total}</span> entries
      </div>
      <div style="display:flex; align-items:center; gap:8px; display:inline-flex; align-items:center">
        <span style="font-size:12px; color:var(--sub)">Rows per page:</span>
        <select class="form-select" style="width:auto; padding:4px 8px; font-size:12px; height:auto; margin:0 8px" onchange="changePagLimit(this.value)">
          ${[5, 10, 25, 50].map(v => `<option value="${v}" ${limit === v ? 'selected' : ''}>${v}</option>`).join('')}
        </select>
        <div class="flex gap-4" style="display:inline-flex; gap:4px">
          <button type="button" class="btn btn-sm btn-outline" onclick="prevPagPage()" ${page === 1 ? 'disabled' : ''} style="padding:4px 8px; font-size:11px">Prev</button>
          <span style="font-size:12px; color:var(--sub); align-self:center; margin:0 4px">Page ${page} of ${maxPage}</span>
          <button type="button" class="btn btn-sm btn-outline" onclick="nextPagPage(${total})" ${page === maxPage ? 'disabled' : ''} style="padding:4px 8px; font-size:11px">Next</button>
        </div>
      </div>
    </div>
  `;
}
