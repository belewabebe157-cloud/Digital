// ══════════════════════════════════════════════════════ RBAC ADMIN UI

function canManageRbac() {
  return ['SUPER_ADMIN', 'SYSTEM_ADMIN'].includes(state.role) && canWritePage('access_control');
}

function renderAccessControlPage() {
  const tab = state.accessControlTab || 'roles';
  return `
    ${typeof i18nPageHeader === 'function' ? i18nPageHeader('access_control', `
      <div class="flex gap-8 flex-wrap items-center">
        <span class="rbac-live-badge"><span class="rbac-live-dot"></span> ${t('rbac.liveSync')}</span>
        ${canManageRbac() ? `<button type="button" class="btn btn-primary" onclick="openCreateRoleModal()">+ ${t('rbac.createRole')}</button>` : ''}
      </div>`) : ''}
    <div class="info-box info mb-16">
      <div class="info-box-title">${t('rbac.enterpriseTitle')}</div>
      <div class="info-box-text">${t('rbac.enterpriseText')}</div>
    </div>
    <div class="rbac-tabs" role="tablist">
      ${['roles', 'users', 'matrix', 'modules'].map(id => `
        <button type="button" class="rbac-tab ${tab === id ? 'active' : ''}" role="tab" onclick="renderAccessControlTab('${id}')">
          ${t(`rbac.tabs.${id}`)}
        </button>
      `).join('')}
    </div>
    <div id="accessControlPanel">${renderAccessControlTabContent(tab)}</div>
  `;
}

function renderAccessControlTab(tab) {
  state.accessControlTab = tab;
  const panel = document.getElementById('accessControlPanel');
  if (panel) panel.innerHTML = renderAccessControlTabContent(tab);
  document.querySelectorAll('.rbac-tab').forEach((btn, i) => {
    const tabs = ['roles', 'users', 'matrix', 'modules'];
    btn.classList.toggle('active', tabs[i] === tab);
  });
}

function renderAccessControlTabContent(tab) {
  if (tab === 'users') return renderRbacUsersTab();
  if (tab === 'matrix') return renderRbacMatrixTab();
  if (tab === 'modules') return renderRbacModulesTab();
  return renderRbacRolesTab();
}

function renderRbacRolesTab() {
  const custom = getCustomRoles();
  const builtins = RBAC_BUILTIN_ROLES.filter(r => r !== 'GUEST');
  return `
    <div class="grid-2-1">
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Built-in Roles</div><span class="badge badge-navy">${builtins.length}</span></div>
          <div class="card-body">
            ${builtins.map(key => renderRoleCard(key, true)).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Custom Roles</div><span class="badge badge-gold">${custom.length}</span></div>
          <div class="card-body">
            ${custom.length ? custom.map(r => renderRoleCard(r.key, false)).join('') : emptyState('🎭', 'No custom roles', 'Create a role to define tailored permissions.', canManageRbac() ? '<button class="btn btn-teal" onclick="openCreateRoleModal()">+ Create Role</button>' : '')}
          </div>
        </div>
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Role Hierarchy</div></div>
          <div class="card-body">
            ${[...builtins.map(k => getRoleDefinition(k)), ...custom]
              .sort((a, b) => (b.hierarchy || 0) - (a.hierarchy || 0))
              .map(r => `
                <div class="flex justify-between items-center mb-12">
                  <span class="text-sm font-bold">${r.label || r.key}</span>
                  <span class="badge badge-navy">${r.tier || r.hierarchy}</span>
                </div>
                <div class="rbac-hierarchy-bar mb-16"><div class="rbac-hierarchy-fill" style="width:${r.hierarchy || 10}%"></div></div>
              `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Preview as Role</div></div>
          <div class="card-body">
            <p class="text-sm text-sub mb-12">Test navigation and access without logging out.</p>
            <select class="form-select mb-12" id="rbacPreviewRole">
              <option value="">— Select role —</option>
              ${[...RBAC_BUILTIN_ROLES, ...custom.map(r => r.key)].map(k => `<option value="${k}">${getRoleDefinition(k)?.label || k}</option>`).join('')}
            </select>
            <div class="flex gap-8 flex-wrap">
              <button type="button" class="btn btn-teal btn-sm" onclick="setSessionRoleOverride(document.getElementById('rbacPreviewRole').value)">Apply Preview</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="setSessionRoleOverride(null);LS.remove('equb_session_role_override');state.role=LS.get('equb_role');buildNav();showPage('access_control')">Reset</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderRoleCard(roleKey, builtin) {
  const def = getRoleDefinition(roleKey);
  const users = getUserDirectory().filter(u => u.roleKey === roleKey).length;
  const h = def?.hierarchy ?? 10;
  return `
    <div class="rbac-role-card ${builtin ? 'builtin' : 'custom'}">
      <div>
        <div class="font-bold">${def?.label || roleKey}</div>
        <div class="text-xs text-sub">${roleKey} · ${users} user(s) · ${builtin ? 'Built-in' : 'Custom'}</div>
        ${def?.parentRole ? `<div class="text-xs text-sub">Inherits from: ${def.parentRole}</div>` : ''}
      </div>
      <div class="flex gap-8 flex-wrap">
        <button type="button" class="btn btn-sm btn-outline" onclick="openRolePermissionEditor('${roleKey}')">Edit Permissions</button>
        ${!builtin && canManageRbac() ? `
          <button type="button" class="btn btn-sm btn-outline" onclick="openEditRoleModal('${roleKey}')">Edit</button>
          <button type="button" class="btn btn-sm btn-red" onclick="confirmDeleteRole('${roleKey}')">Delete</button>
        ` : ''}
      </div>
    </div>
  `;
}

function renderRbacUsersTab() {
  const users = getUserDirectory();
  const allRoles = [...RBAC_BUILTIN_ROLES, ...getCustomRoles().map(r => r.key)];
  return `
    <div class="card mb-16">
      <div class="card-header">
        <div class="card-title">User → Role Assignment</div>
        ${canManageRbac() ? '<button type="button" class="btn btn-sm btn-primary" onclick="openInviteUserModal()">+ Add User</button>' : ''}
      </div>
      <div class="table-wrap">
        <table id="rbacUsersTable">
          <thead><tr><th>Name</th><th>Email</th><th>Assigned Role</th><th>Branch</th><th>Status</th>${canManageRbac() ? '<th>Actions</th>' : ''}</tr></thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td class="td-bold">${u.name}</td>
                <td class="text-sub">${u.email}</td>
                <td>
                  ${canManageRbac() ? `
                    <select class="form-select" style="padding:6px 8px;font-size:12px;min-width:160px" onchange="onAssignUserRole('${u.id}', this.value)">
                      ${allRoles.map(r => `<option value="${r}" ${u.roleKey === r ? 'selected' : ''}>${getRoleDefinition(r)?.label || r}</option>`).join('')}
                    </select>
                  ` : `<span class="badge badge-navy">${u.roleKey}</span>`}
                </td>
                <td>${u.branch || '—'}</td>
                <td><span class="badge ${u.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}">${u.status}</span></td>
                ${canManageRbac() ? `<td><button type="button" class="btn btn-sm btn-outline" onclick="openUserAccessDrawer('${u.id}')">Access Summary</button></td>` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderRbacMatrixTab() {
  const roleKey = state.rbacMatrixRole || 'SUPER_ADMIN';
  const allRoles = [...RBAC_BUILTIN_ROLES.filter(r => r !== 'GUEST'), ...getCustomRoles().map(r => r.key)];
  const perms = getStoredRolePermissions(roleKey);
  return `
    <div class="card mb-16">
      <div class="card-header">
        <div class="card-title">Permission Matrix</div>
        <select class="form-select" style="width:auto;max-width:240px" onchange="state.rbacMatrixRole=this.value;renderAccessControlTab('matrix')">
          ${allRoles.map(r => `<option value="${r}" ${r === roleKey ? 'selected' : ''}>${getRoleDefinition(r)?.label || r}</option>`).join('')}
        </select>
      </div>
      <div class="card-body">
        <p class="text-sm text-sub mb-16">Granular controls: <strong>Read</strong> · <strong>Write</strong> · <strong>Delete</strong> · <strong>Manage</strong> per feature. Module must be active.</p>
        <div class="rbac-matrix-wrap">
          <table class="rbac-matrix" id="rbacPermMatrix">
            <thead>
              <tr>
                <th class="rbac-feature-col">Module / Feature</th>
                ${RBAC_ACTIONS.map(a => `<th>${a.charAt(0).toUpperCase() + a.slice(1)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${RBAC_SYSTEM_MODULES.map(mod => {
                const inactive = !isModuleActive(mod.id);
                return `
                  <tr class="rbac-module-row"><td colspan="5">${mod.icon} ${mod.name} ${inactive ? '(inactive)' : ''}</td></tr>
                  ${mod.features.map(f => {
                    const k = `${mod.id}.${f}`;
                    const p = perms[k] || { read: false, write: false, delete: false, manage: false };
                    return `
                      <tr>
                        <td class="rbac-feature-col">${f.replace(/_/g, ' ')}</td>
                        ${RBAC_ACTIONS.map(action => `
                          <td>
                            <button type="button" class="rbac-perm-toggle ${p[action] ? 'on' : ''}"
                              ${!canManageRbac() || inactive ? 'disabled' : ''}
                              data-role="${roleKey}" data-key="${k}" data-action="${action}"
                              onclick="toggleRbacPermission(this)"
                              aria-label="${action} ${f}">${p[action] ? '✓' : '—'}</button>
                          </td>
                        `).join('')}
                      </tr>
                    `;
                  }).join('')}
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${canManageRbac() ? `
          <div class="flex gap-8 mt-16 flex-wrap">
            <button type="button" class="btn btn-teal" onclick="saveRbacMatrixRole('${roleKey}')">Save Matrix</button>
            <button type="button" class="btn btn-outline" onclick="cloneRbacRole('${roleKey}')">Clone to New Role</button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderRbacModulesTab() {
  const registry = getModuleRegistry();
  return `
    <div class="info-box info mb-16">
      <div class="info-box-text">${typeof t === 'function' ? t('sysconfig.rbacModulesHint', 'Module activation is managed in System Configuration → Modules tab.') : 'Module activation is managed in System Configuration.'}
        <button type="button" class="btn btn-sm btn-teal mt-8" onclick="showPage('platform_config'); state.systemConfigTab='modules'">${typeof t === 'function' ? t('sysconfig.openSysconfig') : 'Open System Configuration'}</button>
      </div>
    </div>
    <div class="stats-grid mb-16">
      <div class="stat-card green"><div class="stat-val">${Object.values(registry).filter(m => m.active).length}</div><div class="stat-label">Active Modules</div></div>
      <div class="stat-card amber"><div class="stat-val">${Object.values(registry).filter(m => !m.active).length}</div><div class="stat-label">Inactive</div></div>
      <div class="stat-card navy"><div class="stat-val">${RBAC_SYSTEM_MODULES.length}</div><div class="stat-label">Total Modules</div></div>
    </div>
    ${RBAC_SYSTEM_MODULES.map(mod => {
      const reg = registry[mod.id] || { active: true };
      const active = reg.active !== false;
      return `
        <div class="rbac-module-card ${active ? '' : 'inactive'}">
          <div class="flex justify-between items-start flex-wrap gap-12">
            <div>
              <div class="font-bold" style="font-size:16px">${mod.icon} ${mod.name}</div>
              <div class="text-xs text-sub mt-4">ID: ${mod.id} · ${mod.pages.length} pages · ${mod.features.length} features</div>
              <div class="text-xs text-sub mt-4">Pages: ${mod.pages.join(', ')}</div>
            </div>
            <div class="flex items-center gap-12">
              <span class="badge ${active ? 'badge-green' : 'badge-gray'}">${active ? 'ACTIVE' : 'INACTIVE'}</span>
              ${canManageRbac() ? `
                <div onclick="toggleModuleStatus('${mod.id}')" style="width:48px;height:26px;background:${active ? 'var(--teal)' : 'var(--muted)'};border-radius:13px;cursor:pointer;position:relative">
                  <div style="width:22px;height:22px;background:#fff;border-radius:50%;position:absolute;top:2px;${active ? 'right:2px' : 'left:2px'};box-shadow:0 1px 4px rgba(0,0,0,.2)"></div>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('')}
  `;
}

// ── Actions
function toggleRbacPermission(btn) {
  if (!canManageRbac()) return;
  btn.classList.toggle('on');
  btn.textContent = btn.classList.contains('on') ? '✓' : '—';
  state._rbacMatrixDirty = true;
}

function saveRbacMatrixRole(roleKey) {
  const perms = rbacEmptyPermissions();
  document.querySelectorAll('#rbacPermMatrix .rbac-perm-toggle').forEach(btn => {
    if (btn.dataset.role !== roleKey) return;
    const k = btn.dataset.key;
    const action = btn.dataset.action;
    if (!perms[k]) perms[k] = { read: false, write: false, delete: false, manage: false };
    perms[k][action] = btn.classList.contains('on');
  });
  saveRolePermissions(roleKey, perms);
  const custom = getCustomRoles().find(r => r.key === roleKey);
  if (custom) updateCustomRole(roleKey, { permissions: perms });
  state._rbacMatrixDirty = false;
  toast(`Permissions saved for ${getRoleDefinition(roleKey)?.label || roleKey}`, 'success');
}

function toggleModuleStatus(moduleId) {
  if (!canManageRbac()) return;
  const reg = getModuleRegistry();
  const next = !(reg[moduleId]?.active !== false);
  setModuleActive(moduleId, next);
  toast(`Module ${moduleId} ${next ? 'activated' : 'deactivated'}`, next ? 'success' : 'warning');
  renderAccessControlTab('modules');
}

function onAssignUserRole(userId, roleKey) {
  const res = assignUserRole(userId, roleKey);
  if (res.ok) toast(`Role updated to ${roleKey}`, 'success');
  else toast(res.error, 'error');
}

function openCreateRoleModal() {
  openModal('Create Custom Role', `
    <div class="form-group"><label class="form-label">Role Key *</label>
      <input class="form-input" id="newRoleKey" placeholder="e.g. BRANCH_VIEWER"></div>
    <div class="form-group"><label class="form-label">Display Name *</label>
      <input class="form-input" id="newRoleLabel" placeholder="Branch Viewer"></div>
    <div class="form-group"><label class="form-label">Description</label>
      <textarea class="form-input" id="newRoleDesc" rows="2"></textarea></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Hierarchy Level (0–100)</label>
        <input class="form-input" id="newRoleHierarchy" type="number" min="0" max="100" value="25"></div>
      <div class="form-group"><label class="form-label">Parent Role (optional)</label>
        <select class="form-select" id="newRoleParent">
          <option value="">— None —</option>
          ${RBAC_BUILTIN_ROLES.map(r => `<option value="${r}">${r}</option>`).join('')}
        </select></div>
    </div>
    <div class="form-group"><label class="form-label">Tier</label>
      <select class="form-select" id="newRoleTier">
        ${RBAC_HIERARCHY.map(h => `<option value="${h.tier}">${h.label}</option>`).join('')}
      </select></div>
  `, `
    <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
    <button type="button" class="btn btn-primary" onclick="submitCreateRole()">Create Role</button>
  `);
}

function submitCreateRole() {
  if (!validateRequired(['newRoleKey', 'newRoleLabel'])) return;
  const parent = document.getElementById('newRoleParent')?.value;
  let perms = rbacEmptyPermissions();
  if (parent) {
    perms = JSON.parse(JSON.stringify(getStoredRolePermissions(parent)));
  }
  const res = createCustomRole({
    key: document.getElementById('newRoleKey').value,
    label: document.getElementById('newRoleLabel').value,
    description: document.getElementById('newRoleDesc')?.value,
    hierarchy: document.getElementById('newRoleHierarchy')?.value,
    tier: document.getElementById('newRoleTier')?.value,
    parentRole: parent || null,
    permissions: perms,
  });
  if (!res.ok) { toast(res.error, 'error'); return; }
  closeModal();
  toast(`Role ${res.role.label} created`, 'success');
  injectCustomRolesIntoLogin();
  renderAccessControlTab('roles');
}

function openEditRoleModal(roleKey) {
  const r = getCustomRoles().find(x => x.key === roleKey);
  if (!r) return;
  openModal('Edit Role', `
    <div class="form-group"><label class="form-label">Display Name</label><input class="form-input" id="editRoleLabel" value="${r.label}"></div>
    <div class="form-group"><label class="form-label">Description</label><textarea class="form-input" id="editRoleDesc" rows="2">${r.description || ''}</textarea></div>
    <div class="form-group"><label class="form-label">Hierarchy</label><input class="form-input" id="editRoleHierarchy" type="number" value="${r.hierarchy || 0}"></div>
  `, `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
    <button class="btn btn-primary" onclick="submitEditRole('${roleKey}')">Save</button>`);
}

function submitEditRole(roleKey) {
  updateCustomRole(roleKey, {
    label: document.getElementById('editRoleLabel')?.value,
    description: document.getElementById('editRoleDesc')?.value,
    hierarchy: Number(document.getElementById('editRoleHierarchy')?.value),
  });
  closeModal();
  toast('Role updated', 'success');
  renderAccessControlTab('roles');
}

function confirmDeleteRole(roleKey) {
  if (!confirm(`Delete role ${roleKey}? This cannot be undone.`)) return;
  const res = deleteCustomRole(roleKey);
  if (res.ok) { toast('Role deleted', 'success'); injectCustomRolesIntoLogin(); renderAccessControlTab('roles'); }
  else toast(res.error, 'error');
}

function openRolePermissionEditor(roleKey) {
  state.rbacMatrixRole = roleKey;
  renderAccessControlTab('matrix');
  showPage('access_control');
}

function cloneRbacRole(roleKey) {
  openModal('Clone Role', `
    <div class="form-group"><label class="form-label">New Role Key</label><input class="form-input" id="cloneRoleKey" placeholder="COPY_OF_${roleKey}"></div>
    <div class="form-group"><label class="form-label">Display Name</label><input class="form-input" id="cloneRoleLabel" value="Copy of ${getRoleDefinition(roleKey)?.label || roleKey}"></div>
  `, `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
    <button class="btn btn-primary" onclick="submitCloneRole('${roleKey}')">Clone</button>`);
}

function submitCloneRole(sourceKey) {
  const perms = JSON.parse(JSON.stringify(getStoredRolePermissions(sourceKey)));
  const res = createCustomRole({
    key: document.getElementById('cloneRoleKey')?.value,
    label: document.getElementById('cloneRoleLabel')?.value,
    permissions: perms,
    parentRole: sourceKey,
  });
  if (res.ok) { closeModal(); toast('Role cloned', 'success'); renderAccessControlTab('roles'); }
  else toast(res.error, 'error');
}

function openInviteUserModal() {
  openModal('Add User', `
    <div class="form-row">
      <div class="form-group"><label class="form-label">Full Name *</label><input class="form-input" id="invUserName"></div>
      <div class="form-group"><label class="form-label">Email *</label><input class="form-input" id="invUserEmail" type="email"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Role *</label>
        <select class="form-select" id="invUserRole">
          ${[...RBAC_BUILTIN_ROLES, ...getCustomRoles().map(r => r.key)].map(r => `<option value="${r}">${r}</option>`).join('')}
        </select></div>
      <div class="form-group"><label class="form-label">Branch</label>
        <select class="form-select" id="invUserBranch"><option>HQ</option><option>Bishoftu</option><option>Dessie</option></select></div>
    </div>
  `, `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
    <button class="btn btn-primary" onclick="submitInviteUser()">Add User</button>`);
}

function submitInviteUser() {
  if (!validateRequired(['invUserName', 'invUserEmail'])) return;
  const users = getUserDirectory();
  users.push({
    id: 'u' + Date.now(),
    name: document.getElementById('invUserName').value,
    email: document.getElementById('invUserEmail').value,
    roleKey: document.getElementById('invUserRole').value,
    branch: document.getElementById('invUserBranch').value,
    status: 'ACTIVE',
  });
  LS.set('equb_user_directory', users);
  emitRbacChange('user_added', users[users.length - 1].id);
  closeModal();
  toast('User added', 'success');
  renderAccessControlTab('users');
}

function openUserAccessDrawer(userId) {
  const u = getUserDirectory().find(x => x.id === userId);
  if (!u) return;
  const pages = Object.keys(PAGE_PERMISSIONS).filter(p => roleCanAccessPage(u.roleKey, p));
  openDrawer(`${u.name} — Access Summary`, `
    <p class="text-sm mb-12"><strong>Role:</strong> ${getRoleDefinition(u.roleKey)?.label || u.roleKey}</p>
    <p class="text-sm text-sub mb-16">${pages.length} accessible pages</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px">
      ${pages.map(p => `<span class="badge badge-navy">${PAGE_TITLES[p] || p}</span>`).join('')}
    </div>
  `);
}

function ensureRoleRegistered(roleKey) {
  const def = getRoleDefinition(roleKey);
  if (!def || ROLES[roleKey]) return;
  ROLES[roleKey] = {
    label: def.label,
    avatar: (def.label || roleKey).slice(0, 2).toUpperCase(),
    user: def.label,
    emoji: '🎭',
    color: '#7C3AED',
  };
}

function injectCustomRolesIntoLogin() {
  const custom = getCustomRoles();
  custom.forEach(r => ensureRoleRegistered(r.key));
  const html = custom.length ? `
    <div class="demo-lbl" style="margin-top:14px">Custom roles</div>
    <div class="demo-grid" style="margin-top:8px">
      ${custom.map(r => `
        <button type="button" class="rpill custom-role-pill" data-role="${r.key}" title="${r.description || r.label}">
          <span class="rp-ic">🎭</span>
          <span><span class="rp-name">${r.label}</span><span class="rp-desc">${r.key}</span></span>
        </button>
      `).join('')}
    </div>
  ` : '';
  const el = document.getElementById('customRolesLogin');
  if (el) el.innerHTML = html;
  document.querySelectorAll('.custom-role-pill[data-role]').forEach(btn => {
    btn.onclick = () => {
      if (typeof startLogin === 'function') {
        window._pendingCustomRole = btn.dataset.role;
      }
      const role = btn.dataset.role;
      ensureRoleRegistered(role);
      if (window.Site && typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem('equb_role', role);
          Site.enterApp(role);
        } catch (e) { toast('Storage blocked', 'error'); }
      }
    };
  });
}

function bindAccessControlPage() {
  injectCustomRolesIntoLogin();
  if (typeof applyResponsiveTableCards === 'function') applyResponsiveTableCards();
}

// Register page + extend ROLES for custom roles on login
function registerRbacAdminPages() {
  if (typeof pageRenderers === 'undefined') return;
  pageRenderers.access_control = renderAccessControlPage;
  pageRenderers.users_roles = () => {
    state.accessControlTab = 'users';
    return renderAccessControlPage();
  };
  getCustomRoles().forEach(r => {
    if (!ROLES[r.key]) {
      ROLES[r.key] = {
        label: r.label,
        avatar: r.key.slice(0, 2),
        user: r.label,
        emoji: '🎭',
        color: '#7C3AED',
      };
    }
  });
}

registerRbacAdminPages();
