// ══════════════════════════════════════════════════════ AUTH
let selectedRole = 'SUPER_ADMIN';
function selectRole(el) {
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  selectedRole = el.dataset.role;
}
function login() {
  if (MFA_ROLES.includes(selectedRole)) {
    showMfaLogin(selectedRole);
    return;
  }
  state.role = selectedRole;
  LS.set('equb_role', state.role);
  document.getElementById('auth-screen').style.display = 'none';
  startApp();
}
function loginAsGuest() {
  state.role = 'GUEST';
  LS.set('equb_role', 'GUEST');
  document.getElementById('auth-screen').style.display = 'none';
  startApp();
  showPage('guest_home');
}
function logout() {
  LS.remove('equb_role');
  LS.remove('equb_session_role_override');
  state.role = null;
  document.getElementById('app')?.classList.remove('visible');
  if (window.Site) {
    location.hash = 'logout';
    Site.showLogin();
  }
}

function startApp() {
  if (typeof I18n !== 'undefined') I18n.init();
  if (typeof mountLanguageSwitcher === 'function') mountLanguageSwitcher();
  if (typeof I18n !== 'undefined') I18n.applyDomTranslations();
  initFrontendLayer();
  initRealtimeSimulator();
  if (typeof ensureRoleRegistered === 'function') ensureRoleRegistered(state.role);
  const r = ROLES[state.role] || { avatar: '??', user: state.role, label: state.role };
  const roleLabel = typeof t === 'function' ? t(`roles.${state.role}`, r.label) : r.label;
  document.getElementById('app').classList.add('visible');
  document.getElementById('sidebarAvatar').textContent = r.avatar;
  document.getElementById('sidebarUserName').textContent = r.user;
  document.getElementById('sidebarRoleLabel').textContent = roleLabel.toUpperCase();
  document.getElementById('topbarAvatar').textContent = r.avatar;
  document.getElementById('topbarUserName').textContent = r.user.split(' ')[0];
  buildNav();
  const route = typeof parseAppRoute === 'function' ? parseAppRoute(location.hash) : null;
  const page = route?.pageId && canAccessPage(route.pageId) ? route.pageId : (state.role === 'GUEST' ? 'guest_home' : 'dashboard');
  showPage(page);
  if (route?.entityId) setTimeout(() => openDeepLinkEntity(route.pageId, route.entityId), 250);
  updateMobileBottomNav();
}
