// ══════════════════════════════════════════════════════ STATE
let state = {
  role: null,
  currentPage: 'dashboard',
  notifFilter: 'all',
  drawRunning: false,
  videoActive: false,
  videoSession: { phase: 'SCHEDULED' },
  pendingMfaRole: null,
  data: {},
};

// ══════════════════════════════════════════════════════ INIT
function initData() {
  if (!LS.get('equb_members')) LS.set('equb_members', SEED.members);
  if (!LS.get('equb_equbs')) LS.set('equb_equbs', SEED.equbs);
  if (!LS.get('equb_transactions')) LS.set('equb_transactions', SEED.transactions);
  if (!LS.get('equb_draws')) LS.set('equb_draws', SEED.draws);
  if (!LS.get('equb_bids')) LS.set('equb_bids', SEED.bids);
  if (!LS.get('equb_kyc')) LS.set('equb_kyc', SEED.kyc_queue);
  if (!LS.get('equb_notifications')) LS.set('equb_notifications', SEED.notifications);
  if (!LS.get('equb_audit')) LS.set('equb_audit', SEED.audit_logs);
  if (!LS.get('equb_support')) LS.set('equb_support', SEED.support_tickets);
  state.data = {
    members: () => LS.get('equb_members') || [],
    equbs: () => LS.get('equb_equbs') || [],
    transactions: () => LS.get('equb_transactions') || [],
    draws: () => LS.get('equb_draws') || [],
    bids: () => LS.get('equb_bids') || [],
    kyc: () => LS.get('equb_kyc') || [],
    notifications: () => LS.get('equb_notifications') || [],
    audit: () => LS.get('equb_audit') || [],
    support: () => LS.get('equb_support') || [],
  };
  initOrientationHandler();
  if (typeof initRbacStore === 'function') initRbacStore();
  if (typeof initSystemConfigStore === 'function') initSystemConfigStore();
  if (typeof initRbacListeners === 'function') initRbacListeners();
  if (typeof initSystemConfigListeners === 'function') initSystemConfigListeners();
  if (typeof I18n !== 'undefined' && !state._i18nInit) {
    I18n.init();
    state._i18nInit = true;
  }
}

function initOrientationHandler() {
  if (state._orientationBound) return;
  state._orientationBound = true;
  const onOrient = () => {
    updateMobileBottomNav();
    const fab = document.getElementById('memberPayFab');
    if (fab && state.role === 'MEMBER') {
      fab.style.display = (state.currentPage !== 'my_contributions' && window.innerWidth <= 768) ? 'flex' : 'none';
    }
    if (state.currentPage) afterPageRender(state.currentPage);
  };
  window.addEventListener('orientationchange', onOrient);
  window.addEventListener('resize', onOrient);
}
