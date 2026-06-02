// ══════════════════════════════════════════════════════ RBAC CATALOG (Source of Truth modules)
const RBAC_ACTIONS = ['read', 'write', 'delete', 'manage'];

const RBAC_HIERARCHY = [
  { level: 100, tier: 'admin', label: 'Administrator' },
  { level: 75, tier: 'executive', label: 'Executive' },
  { level: 50, tier: 'manager', label: 'Manager' },
  { level: 25, tier: 'staff', label: 'Staff' },
  { level: 10, tier: 'user', label: 'User' },
  { level: 0, tier: 'custom', label: 'Custom' },
];

const RBAC_BUILTIN_ROLES = [
  'SYSTEM_ADMIN', 'SUPER_ADMIN', 'BRANCH_ADMIN', 'EQUB_MANAGER', 'ACCOUNTANT',
  'AUDITOR', 'CSO', 'COMPLIANCE_OFFICER', 'MEMBER', 'GUEST',
];

/** System modules — link pages, features, and activation */
const RBAC_SYSTEM_MODULES = [
  { id: 'overview', name: 'Overview', icon: '📊', pages: ['dashboard'], features: ['dashboard'] },
  { id: 'infrastructure', name: 'Infrastructure', icon: '⚙️', pages: ['platform_config', 'settings', 'integrations', 'infra_health', 'database_backup', 'security_settings'], features: ['platform_config', 'integrations', 'infra_health', 'database_backup', 'security'] },
  { id: 'identity_access', name: 'Identity & Access', icon: '🔐', pages: ['users_roles', 'access_control', 'active_sessions', 'mfa_policy'], features: ['users', 'roles', 'sessions', 'mfa'] },
  { id: 'member_management', name: 'Member Management', icon: '👥', pages: ['members', 'kyc', 'referrals'], features: ['members', 'kyc', 'referrals', 'suspension'] },
  { id: 'equb_management', name: 'Equb Management', icon: '⚡', pages: ['equbs', 'draws', 'bidding'], features: ['equbs', 'cycles', 'enrollment', 'draws', 'bidding'] },
  { id: 'financial', name: 'Financial Management', icon: '💰', pages: ['finance', 'transactions', 'reconciliation', 'penalties', 'disbursements'], features: ['ledger', 'payments', 'reconciliation', 'penalties', 'disbursements'] },
  { id: 'payment_integration', name: 'Payment Integration', icon: '🏦', pages: ['payment_gateways', 'integrations'], features: ['gateways', 'qr', 'webhooks'] },
  { id: 'video', name: 'Video Conferencing', icon: '📹', pages: ['video'], features: ['sessions', 'streaming', 'recordings'] },
  { id: 'notifications', name: 'Notifications', icon: '🔔', pages: ['notifications'], features: ['inbox', 'templates', 'channels'] },
  { id: 'audit_compliance', name: 'Audit & Compliance', icon: '📋', pages: ['audit', 'aml_monitoring'], features: ['audit_logs', 'aml', 'risk'] },
  { id: 'reporting', name: 'Reporting & Analytics', icon: '📈', pages: ['reports', 'executive_analytics'], features: ['operational', 'financial', 'executive'] },
  { id: 'admin_ops', name: 'Admin & Operations', icon: '🏢', pages: ['branches', 'announcements', 'bulk_operations'], features: ['branches', 'announcements', 'bulk'] },
  { id: 'credit_score', name: 'Credit Score', icon: '⭐', pages: ['credit_score', 'my_credit'], features: ['scoring', 'analytics'] },
  { id: 'member_portal', name: 'Member Portal', icon: '🙋', pages: ['my_equbs', 'my_contributions', 'my_credit', 'guest_home'], features: ['my_equbs', 'contributions', 'credit'] },
  { id: 'support', name: 'Customer Support', icon: '🎧', pages: ['support'], features: ['tickets'] },
];

const RBAC_PAGE_TO_MODULE = {};
RBAC_SYSTEM_MODULES.forEach(mod => {
  mod.pages.forEach(p => { RBAC_PAGE_TO_MODULE[p] = mod.id; });
});

function rbacAllFeatureKeys() {
  const keys = [];
  RBAC_SYSTEM_MODULES.forEach(mod => mod.features.forEach(f => keys.push(`${mod.id}.${f}`)));
  return keys;
}

function rbacEmptyPermissions() {
  const perms = {};
  rbacAllFeatureKeys().forEach(k => {
    perms[k] = { read: false, write: false, delete: false, manage: false };
  });
  return perms;
}

function rbacFullReadPermissions() {
  const perms = rbacEmptyPermissions();
  Object.keys(perms).forEach(k => { perms[k].read = true; });
  return perms;
}
