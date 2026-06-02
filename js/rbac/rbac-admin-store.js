// ══════════════════════════════════════════════════════ RBAC ADMIN STORE (localStorage + dynamic access)

function initRbacStore() {
  if (!LS.get('equb_module_registry')) {
    const registry = {};
    RBAC_SYSTEM_MODULES.forEach(m => {
      registry[m.id] = { active: true, name: m.name, updatedAt: new Date().toISOString() };
    });
    LS.set('equb_module_registry', registry);
  }
  if (!LS.get('equb_custom_roles')) LS.set('equb_custom_roles', []);
  if (!LS.get('equb_user_directory')) {
    LS.set('equb_user_directory', [
      { id: 'u1', name: 'Dawit Bekele', email: 'dawit@lakeviewequb.com', roleKey: 'SUPER_ADMIN', branch: 'HQ', status: 'ACTIVE' },
      { id: 'u2', name: 'System Admin', email: 'sysadmin@lakeviewequb.com', roleKey: 'SYSTEM_ADMIN', branch: 'HQ', status: 'ACTIVE' },
      { id: 'u3', name: 'Lemlem Tadesse', email: 'lemlem@lakeviewequb.com', roleKey: 'EQUB_MANAGER', branch: 'Bishoftu', status: 'ACTIVE' },
      { id: 'u4', name: 'Hanna Bekele', email: 'hanna@lakeviewequb.com', roleKey: 'BRANCH_ADMIN', branch: 'Bishoftu', status: 'ACTIVE' },
      { id: 'u5', name: 'Mulugeta Haile', email: 'mulugeta@lakeviewequb.com', roleKey: 'ACCOUNTANT', branch: 'HQ', status: 'ACTIVE' },
      { id: 'u6', name: 'Sara Mekonnen', email: 'sara@lakeviewequb.com', roleKey: 'COMPLIANCE_OFFICER', branch: 'HQ', status: 'ACTIVE' },
      { id: 'u7', name: 'Rahel Girma', email: 'rahel@lakeviewequb.com', roleKey: 'CSO', branch: 'HQ', status: 'ACTIVE' },
      { id: 'u8', name: 'Abebe Girma', email: 'abebe@email.com', roleKey: 'MEMBER', branch: 'Bishoftu', status: 'ACTIVE' },
    ]);
  }
  if (!LS.get('equb_role_permissions')) {
    LS.set('equb_role_permissions', buildBuiltinRolePermissionOverrides());
  }
}

function buildBuiltinRolePermissionOverrides() {
  const overrides = {};
  RBAC_BUILTIN_ROLES.forEach(r => { overrides[r] = null; });
  return overrides;
}

function getModuleRegistry() {
  return LS.get('equb_module_registry') || {};
}

function isModuleActive(moduleId) {
  const reg = getModuleRegistry();
  return reg[moduleId]?.active !== false;
}

function setModuleActive(moduleId, active) {
  const reg = getModuleRegistry();
  if (!reg[moduleId]) return false;
  reg[moduleId] = { ...reg[moduleId], active: !!active, updatedAt: new Date().toISOString() };
  LS.set('equb_module_registry', reg);
  emitRbacChange('module', moduleId);
  return true;
}

function getCustomRoles() {
  return LS.get('equb_custom_roles') || [];
}

function getUserDirectory() {
  return LS.get('equb_user_directory') || [];
}

function getRoleDefinition(roleKey) {
  const customOnly = getCustomRoles().find(r => r.key === roleKey);
  if (customOnly && !RBAC_BUILTIN_ROLES.includes(roleKey)) return customOnly;
  if (RBAC_BUILTIN_ROLES.includes(roleKey)) {
    return {
      key: roleKey,
      label: ROLES[roleKey]?.label || roleKey,
      builtin: true,
      hierarchy: roleHierarchyLevel(roleKey),
      tier: builtinTier(roleKey),
      parentRole: null,
      permissions: getStoredRolePermissions(roleKey),
    };
  }
  return getCustomRoles().find(r => r.key === roleKey) || null;
}

function builtinTier(roleKey) {
  const map = {
    SYSTEM_ADMIN: 'admin', SUPER_ADMIN: 'executive', BRANCH_ADMIN: 'manager',
    EQUB_MANAGER: 'manager', ACCOUNTANT: 'staff', COMPLIANCE_OFFICER: 'staff',
    AUDITOR: 'staff', CSO: 'staff', MEMBER: 'user', GUEST: 'user',
  };
  return map[roleKey] || 'custom';
}

function roleHierarchyLevel(roleKey) {
  const def = getCustomRoles().find(r => r.key === roleKey);
  if (def?.hierarchy != null) return def.hierarchy;
  const tier = builtinTier(roleKey);
  const h = RBAC_HIERARCHY.find(x => x.tier === tier);
  return h?.level ?? 10;
}

function getStoredRolePermissions(roleKey) {
  const store = LS.get('equb_role_permissions') || {};
  if (store[roleKey]) return store[roleKey];
  if (RBAC_BUILTIN_ROLES.includes(roleKey)) return inferBuiltinPermissions(roleKey);
  return rbacEmptyPermissions();
}

function inferBuiltinPermissions(roleKey) {
  const perms = rbacEmptyPermissions();
  Object.keys(PAGE_PERMISSIONS || {}).forEach(pageId => {
    if (PAGE_PERMISSIONS[pageId]?.includes(roleKey)) {
      const mod = RBAC_PAGE_TO_MODULE[pageId];
      if (!mod) return;
      const mdef = RBAC_SYSTEM_MODULES.find(x => x.id === mod);
      mdef?.features.forEach(f => {
        const k = `${mod}.${f}`;
        if (!perms[k]) perms[k] = { read: false, write: false, delete: false, manage: false };
        perms[k].read = true;
        if (roleKey !== 'AUDITOR' && !['GUEST'].includes(roleKey)) perms[k].write = true;
        if (['SUPER_ADMIN', 'SYSTEM_ADMIN'].includes(roleKey)) {
          perms[k].delete = true;
          perms[k].manage = true;
        }
      });
    }
  });
  if (roleKey === 'AUDITOR') {
    Object.keys(perms).forEach(k => { perms[k] = { read: true, write: false, delete: false, manage: false }; });
  }
  return perms;
}

function saveRolePermissions(roleKey, permissions) {
  const store = LS.get('equb_role_permissions') || {};
  store[roleKey] = permissions;
  LS.set('equb_role_permissions', store);
  emitRbacChange('permissions', roleKey);
}

function createCustomRole(payload) {
  const roles = getCustomRoles();
  const key = (payload.key || '').trim().toUpperCase().replace(/\s+/g, '_');
  if (!key || key.length < 3) return { ok: false, error: 'Role key must be at least 3 characters' };
  if (RBAC_BUILTIN_ROLES.includes(key) || roles.some(r => r.key === key)) {
    return { ok: false, error: 'Role key already exists' };
  }
  const role = {
    key,
    label: payload.label || key,
    description: payload.description || '',
    builtin: false,
    hierarchy: Number(payload.hierarchy) || 0,
    tier: payload.tier || 'custom',
    parentRole: payload.parentRole || null,
    permissions: payload.permissions || rbacEmptyPermissions(),
    createdAt: new Date().toISOString(),
  };
  roles.push(role);
  LS.set('equb_custom_roles', roles);
  saveRolePermissions(key, role.permissions);
  emitRbacChange('role_created', key);
  return { ok: true, role };
}

function updateCustomRole(roleKey, updates) {
  const roles = getCustomRoles();
  const idx = roles.findIndex(r => r.key === roleKey);
  if (idx < 0) return { ok: false, error: 'Custom role not found' };
  roles[idx] = { ...roles[idx], ...updates, key: roleKey };
  LS.set('equb_custom_roles', roles);
  if (updates.permissions) saveRolePermissions(roleKey, updates.permissions);
  emitRbacChange('role_updated', roleKey);
  return { ok: true, role: roles[idx] };
}

function deleteCustomRole(roleKey) {
  if (RBAC_BUILTIN_ROLES.includes(roleKey)) return { ok: false, error: 'Cannot delete built-in roles' };
  const users = getUserDirectory().filter(u => u.roleKey === roleKey);
  if (users.length) return { ok: false, error: `Role assigned to ${users.length} user(s)` };
  LS.set('equb_custom_roles', getCustomRoles().filter(r => r.key !== roleKey));
  const store = LS.get('equb_role_permissions') || {};
  delete store[roleKey];
  LS.set('equb_role_permissions', store);
  emitRbacChange('role_deleted', roleKey);
  return { ok: true };
}

function assignUserRole(userId, roleKey) {
  const users = getUserDirectory();
  const u = users.find(x => x.id === userId);
  if (!u) return { ok: false, error: 'User not found' };
  if (!getRoleDefinition(roleKey) && !RBAC_BUILTIN_ROLES.includes(roleKey)) {
    return { ok: false, error: 'Invalid role' };
  }
  u.roleKey = roleKey;
  u.updatedAt = new Date().toISOString();
  LS.set('equb_user_directory', users);
  emitRbacChange('user_assigned', userId);
  addAudit(state.role || 'SYSTEM', 'ROLE_ASSIGNED', 'User', `${u.name} → ${roleKey}`);
  return { ok: true, user: u };
}

function getEffectiveRoleKey() {
  return LS.get('equb_session_role_override') || state.role;
}

function setSessionRoleOverride(roleKey) {
  if (!roleKey) {
    LS.remove('equb_session_role_override');
    toast('Restored your original role', 'info');
    return;
  }
  LS.set('equb_session_role_override', roleKey);
  state.role = roleKey;
  toast(`Previewing as ${getRoleDefinition(roleKey)?.label || roleKey}`, 'success');
  buildNav();
  showPage('dashboard');
}

function roleCanAccessPage(roleKey, pageId) {
  const modId = RBAC_PAGE_TO_MODULE[pageId];
  if (modId && !isModuleActive(modId)) return false;

  if (RBAC_BUILTIN_ROLES.includes(roleKey)) {
    const customPerms = getStoredRolePermissions(roleKey);
    const hasCustomMatrix = LS.get('equb_role_permissions')?.[roleKey];
    if (hasCustomMatrix) {
      return pageAllowedByPermissions(roleKey, pageId, customPerms);
    }
    const allowed = PAGE_PERMISSIONS[pageId];
    return !allowed || allowed.includes(roleKey);
  }
  const role = getRoleDefinition(roleKey);
  if (!role) return false;
  return pageAllowedByPermissions(roleKey, pageId, role.permissions);
}

function pageAllowedByPermissions(roleKey, pageId, permissions) {
  const modId = RBAC_PAGE_TO_MODULE[pageId];
  if (!modId) return PAGE_PERMISSIONS[pageId]?.includes(roleKey) ?? false;
  const mdef = RBAC_SYSTEM_MODULES.find(m => m.id === modId);
  if (!mdef) return false;
  return mdef.features.some(f => {
    if (typeof isFeatureEnabled === 'function' && !isFeatureEnabled(modId, f)) return false;
    return permissions[`${modId}.${f}`]?.read;
  });
}

function roleCanPerform(pageId, action) {
  const roleKey = getEffectiveRoleKey();
  if (!roleKey) return false;
  if (RBAC_BUILTIN_ROLES.includes(roleKey) && roleKey === 'AUDITOR' && action !== 'read') return false;
  const modId = RBAC_PAGE_TO_MODULE[pageId];
  if (!modId || !isModuleActive(modId)) return false;
  const perms = getStoredRolePermissions(roleKey);
  const mdef = RBAC_SYSTEM_MODULES.find(m => m.id === modId);
  if (!mdef) return canWritePage(pageId);
  return mdef.features.some(f => {
    if (typeof isFeatureEnabled === 'function' && !isFeatureEnabled(modId, f)) return false;
    return perms[`${modId}.${f}`]?.[action];
  });
}

function dynamicCanAccessPage(pageId) {
  const roleKey = getEffectiveRoleKey();
  if (!roleKey) return null;
  const store = LS.get('equb_role_permissions') || {};
  const isCustom = getCustomRoles().some(r => r.key === roleKey);
  if (!isCustom && RBAC_BUILTIN_ROLES.includes(roleKey) && store[roleKey] == null) return null;
  return roleCanAccessPage(roleKey, pageId);
}

function emitRbacChange(type, id) {
  window.dispatchEvent(new CustomEvent('equb-rbac-change', { detail: { type, id, at: Date.now() } }));
  if (typeof addAudit === 'function') {
    addAudit(state.role || 'SYSTEM', 'RBAC_UPDATED', 'AccessControl', `${type}: ${id}`);
  }
}

function initRbacListeners() {
  if (state._rbacListeners) return;
  state._rbacListeners = true;
  window.addEventListener('equb-rbac-change', () => {
    if (state.role && typeof buildNav === 'function') buildNav();
    if (state.currentPage === 'access_control' && typeof renderAccessControlTab === 'function') {
      renderAccessControlTab(state.accessControlTab || 'roles');
    }
    toast('Permissions updated — navigation refreshed', 'info');
  });
}
