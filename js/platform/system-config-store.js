// ══════════════════════════════════════════════════════ SYSTEM CONFIGURATION STORE
const SYSTEM_CONFIG_KEY = 'equb_system_config';
const FEATURE_REGISTRY_KEY = 'equb_feature_registry';

const SYSTEM_CONFIG_DEFAULTS = {
  platform: {
    name: 'Lakeview Digital Equb',
    registrationFee: 500,
    serviceChargePct: 2,
    penaltyRatePct: 1,
    contributionDeadlineHour: 18,
    maintenanceMode: false,
    demoMode: true,
  },
  languages: {
    defaultLocale: 'en',
    locales: {
      en: { enabled: true, required: true },
      am: { enabled: true, required: false },
      om: { enabled: true, required: false },
      ti: { enabled: true, required: false },
    },
  },
  notifications: {
    sms: true,
    email: true,
    push: true,
    whatsapp: false,
    drawReminders: true,
    paymentReceipts: true,
    kycUpdates: true,
    securityAlerts: true,
    announcementBroadcasts: true,
  },
  permissions: {
    strictRbac: true,
    auditorReadOnly: true,
    dualApprovalDisbursement: true,
    branchAbac: true,
    sessionTimeoutMinutes: 15,
  },
  security: {
    mfaPrivileged: true,
    passwordMinLength: 10,
    lockoutAttempts: 5,
    apiRateLimitPerMin: 120,
  },
  updatedAt: null,
};

function initSystemConfigStore() {
  if (!LS.get(SYSTEM_CONFIG_KEY)) {
    const cfg = JSON.parse(JSON.stringify(SYSTEM_CONFIG_DEFAULTS));
    cfg.updatedAt = new Date().toISOString();
    LS.set(SYSTEM_CONFIG_KEY, cfg);
  }
  initFeatureRegistry();
  syncEnabledLocalesFromConfig();
}

function getSystemConfig() {
  const raw = LS.get(SYSTEM_CONFIG_KEY);
  if (!raw) return JSON.parse(JSON.stringify(SYSTEM_CONFIG_DEFAULTS));
  return deepMergeConfig(SYSTEM_CONFIG_DEFAULTS, raw);
}

function deepMergeConfig(base, override) {
  const out = Array.isArray(base) ? [...base] : { ...base };
  Object.keys(override || {}).forEach(k => {
    const bv = base?.[k];
    const ov = override[k];
    if (ov && typeof ov === 'object' && !Array.isArray(ov) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
      out[k] = deepMergeConfig(bv, ov);
    } else {
      out[k] = ov;
    }
  });
  return out;
}

function saveSystemConfig(partial) {
  const cfg = getSystemConfig();
  const next = deepMergeConfig(cfg, partial);
  next.updatedAt = new Date().toISOString();
  LS.set(SYSTEM_CONFIG_KEY, next);
  if (partial.languages) syncEnabledLocalesFromConfig();
  emitSystemConfigChange('config');
  return next;
}

function initFeatureRegistry() {
  if (LS.get(FEATURE_REGISTRY_KEY)) return;
  const flags = {};
  RBAC_SYSTEM_MODULES.forEach(mod => {
    mod.features.forEach(f => { flags[`${mod.id}.${f}`] = true; });
  });
  LS.set(FEATURE_REGISTRY_KEY, flags);
}

function getFeatureRegistry() {
  initFeatureRegistry();
  return LS.get(FEATURE_REGISTRY_KEY) || {};
}

function isFeatureEnabled(modId, featureId) {
  if (typeof isModuleActive === 'function' && !isModuleActive(modId)) return false;
  const flags = getFeatureRegistry();
  const key = `${modId}.${featureId}`;
  if (flags[key] === false) return false;
  return true;
}

function setFeatureEnabled(modId, featureId, enabled) {
  const flags = getFeatureRegistry();
  const key = `${modId}.${featureId}`;
  flags[key] = !!enabled;
  LS.set(FEATURE_REGISTRY_KEY, flags);
  emitSystemConfigChange('feature', key);
  return true;
}

function setLanguageEnabled(code, enabled) {
  const cfg = getSystemConfig();
  if (!cfg.languages.locales[code]) return { ok: false, error: 'Unknown language' };
  if (cfg.languages.locales[code].required && !enabled) {
    return { ok: false, error: 'English cannot be disabled' };
  }
  if (!enabled) {
    const remaining = Object.keys(cfg.languages.locales).filter(
      c => c !== code && cfg.languages.locales[c]?.enabled !== false
    );
    if (!remaining.length) {
      return { ok: false, error: 'At least one language must remain enabled' };
    }
  }
  cfg.languages.locales[code].enabled = !!enabled;
  saveSystemConfig({ languages: cfg.languages });
  return { ok: true };
}

function setDefaultLocale(code) {
  const cfg = getSystemConfig();
  if (!cfg.languages.locales[code]?.enabled) return { ok: false, error: 'Enable language first' };
  cfg.languages.defaultLocale = code;
  saveSystemConfig({ languages: cfg.languages });
  return { ok: true };
}

function getSystemEnabledLocales() {
  const cfg = getSystemConfig();
  const supported = I18n?.SUPPORTED || ['en', 'am', 'om', 'ti'];
  return supported.filter(code => cfg.languages.locales[code]?.enabled !== false);
}

function syncEnabledLocalesFromConfig() {
  const list = getSystemEnabledLocales();
  if (list.length) LS.set('equb_enabled_locales', list);
  if (typeof I18n !== 'undefined' && list.length && !list.includes(I18n.getLocale())) {
    const fallback = list.includes('en') ? 'en' : list[0];
    I18n.setLocale(fallback, { silent: true });
  }
}

function getPlatformSetting(key) {
  return getSystemConfig().platform?.[key];
}

function isNotificationChannelEnabled(channel) {
  return getSystemConfig().notifications?.[channel] !== false;
}

function canManageSystemConfig() {
  return ['SUPER_ADMIN', 'SYSTEM_ADMIN'].includes(state.role) && canWritePage('platform_config');
}

function emitSystemConfigChange(type, id) {
  window.dispatchEvent(new CustomEvent('equb-system-config-change', { detail: { type, id, at: Date.now() } }));
  if (typeof addAudit === 'function') {
    addAudit(state.role || 'SYSTEM', 'SYSTEM_CONFIG_UPDATED', 'PlatformConfig', `${type}${id ? ': ' + id : ''}`);
  }
}

function initSystemConfigListeners() {
  if (state._sysConfigListeners) return;
  state._sysConfigListeners = true;
  window.addEventListener('equb-system-config-change', () => {
    if (typeof buildNav === 'function' && state.role) buildNav();
    if (state.currentPage === 'platform_config' && typeof renderSystemConfigTab === 'function') {
      renderSystemConfigTab(state.systemConfigTab || 'general');
    }
    if (typeof mountLanguageSwitcher === 'function') mountLanguageSwitcher();
    if (typeof mountPublicLanguageSwitcher === 'function') {
      mountPublicLanguageSwitcher('langSwitcherLanding');
      mountPublicLanguageSwitcher('langSwitcherLogin');
    }
  });
  window.addEventListener('equb-rbac-change', () => {
    if (state.currentPage === 'platform_config' && typeof renderSystemConfigTab === 'function') {
      renderSystemConfigTab(state.systemConfigTab || 'modules');
    }
  });
}
