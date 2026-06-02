// ══════════════════════════════════════════════════════ ADMIN SYSTEM CONFIGURATION UI

const SYSCONFIG_TABS = ['general', 'languages', 'modules', 'features', 'notifications', 'permissions', 'security'];

function renderSystemConfigPage() {
  const tab = state.systemConfigTab || 'general';
  const cfg = getSystemConfig();
  const canEdit = canManageSystemConfig();
  return `
    ${i18nPageHeader('platform_config', canEdit ? `
      <div class="flex gap-8 flex-wrap items-center">
        <span class="rbac-live-badge"><span class="rbac-live-dot"></span> ${t('sysconfig.liveSync')}</span>
        <button type="button" class="btn btn-outline" onclick="showPage('access_control')">${t('sysconfig.openRbac')}</button>
        <button type="button" class="btn btn-primary" onclick="saveSystemConfigFromForm()">${t('sysconfig.saveAll')}</button>
      </div>` : '')}
    <div class="info-box info mb-16">
      <div class="info-box-title">${t('sysconfig.infoTitle')}</div>
      <div class="info-box-text">${t('sysconfig.infoText')}</div>
    </div>
    <div class="sysconfig-meta text-xs text-sub mb-16">
      ${t('sysconfig.lastUpdated')}: ${cfg.updatedAt ? new Date(cfg.updatedAt).toLocaleString() : '—'}
    </div>
    <div class="rbac-tabs sysconfig-tabs" role="tablist">
      ${SYSCONFIG_TABS.map(id => `
        <button type="button" class="rbac-tab ${tab === id ? 'active' : ''}" role="tab"
          onclick="renderSystemConfigTab('${id}')">${t(`sysconfig.tabs.${id}`)}</button>
      `).join('')}
    </div>
    <div id="systemConfigPanel">${renderSystemConfigTabContent(tab)}</div>
  `;
}

function renderSystemConfigTab(tab) {
  state.systemConfigTab = tab;
  const panel = document.getElementById('systemConfigPanel');
  if (panel) panel.innerHTML = renderSystemConfigTabContent(tab);
  document.querySelectorAll('.sysconfig-tabs .rbac-tab').forEach((btn, i) => {
    btn.classList.toggle('active', SYSCONFIG_TABS[i] === tab);
  });
}

function renderSystemConfigTabContent(tab) {
  if (tab === 'languages') return renderSysconfigLanguagesTab();
  if (tab === 'modules') return renderSysconfigModulesTab();
  if (tab === 'features') return renderSysconfigFeaturesTab();
  if (tab === 'notifications') return renderSysconfigNotificationsTab();
  if (tab === 'permissions') return renderSysconfigPermissionsTab();
  if (tab === 'security') return renderSysconfigSecurityTab();
  return renderSysconfigGeneralTab();
}

function renderSysconfigGeneralTab() {
  const p = getSystemConfig().platform;
  const ro = !canManageSystemConfig();
  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">${t('sysconfig.general.platform')}</div></div>
        <div class="card-body" id="sysconfigGeneralForm">
          <div class="form-group">
            <label class="form-label">${t('sysconfig.general.platformName')}</label>
            <input class="form-input" id="scPlatformName" value="${p.name}" ${ro ? 'readonly' : ''}>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('sysconfig.general.registrationFee')}</label>
              <input class="form-input" type="number" id="scRegFee" value="${p.registrationFee}" ${ro ? 'readonly' : ''}>
            </div>
            <div class="form-group">
              <label class="form-label">${t('sysconfig.general.serviceCharge')}</label>
              <input class="form-input" type="number" step="0.1" id="scServicePct" value="${p.serviceChargePct}" ${ro ? 'readonly' : ''}>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('sysconfig.general.penaltyRate')}</label>
              <input class="form-input" type="number" step="0.1" id="scPenaltyPct" value="${p.penaltyRatePct}" ${ro ? 'readonly' : ''}>
            </div>
            <div class="form-group">
              <label class="form-label">${t('sysconfig.general.deadlineHour')}</label>
              <input class="form-input" type="number" min="0" max="23" id="scDeadlineHour" value="${p.contributionDeadlineHour}" ${ro ? 'readonly' : ''}>
            </div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">${t('sysconfig.general.runtime')}</div></div>
        <div class="card-body">
          ${sysconfigToggleRow('maintenanceMode', t('sysconfig.general.maintenance'), p.maintenanceMode, ro, 'platform')}
          ${sysconfigToggleRow('demoMode', t('sysconfig.general.demoMode'), p.demoMode, ro, 'platform')}
          <div class="info-box warn mt-16">
            <div class="info-box-text">${t('sysconfig.general.maintenanceHint')}</div>
          </div>
        </div>
      </div>
    </div>`;
}

function renderSysconfigLanguagesTab() {
  const cfg = getSystemConfig().languages;
  const ro = !canManageSystemConfig();
  const codes = I18n?.SUPPORTED || ['en', 'am', 'om', 'ti'];
  return `
    <div class="stats-grid mb-16">
      <div class="stat-card teal"><div class="stat-val">${getSystemEnabledLocales().length}</div><div class="stat-label">${t('sysconfig.lang.enabledCount')}</div></div>
      <div class="stat-card navy"><div class="stat-val">${t(`lang.code.${cfg.defaultLocale}`)}</div><div class="stat-label">${t('sysconfig.lang.default')}</div></div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">${t('sysconfig.lang.title')}</div></div>
      <div class="card-body">
        ${codes.map(code => {
          const loc = cfg.locales[code] || { enabled: true };
          const on = loc.enabled !== false;
          return `
            <div class="sysconfig-lang-row">
              <div>
                <div class="font-bold">${t(`lang.name.${code}`)} <span class="text-sub text-xs">(${t(`lang.code.${code}`)})</span></div>
                ${loc.required ? `<div class="text-xs text-sub">${t('sysconfig.lang.required')}</div>` : ''}
              </div>
              <div class="flex items-center gap-12 flex-wrap">
                ${!loc.required && canManageSystemConfig() ? `
                  <button type="button" class="btn btn-sm btn-outline" onclick="setDefaultLocaleAdmin('${code}')"
                    ${cfg.defaultLocale === code ? 'disabled' : ''}>${t('sysconfig.lang.setDefault')}</button>
                ` : ''}
                ${cfg.defaultLocale === code ? `<span class="badge badge-teal">${t('sysconfig.lang.default')}</span>` : ''}
                ${loc.required ? `<span class="badge badge-navy">${t('sysconfig.lang.alwaysOn')}</span>` : (
                  canManageSystemConfig() ? sysconfigSwitchHtml(`lang-${code}`, on, `toggleLanguageAdmin('${code}')`) : (
                    `<span class="badge ${on ? 'badge-green' : 'badge-gray'}">${on ? t('common.yes') : t('common.no')}</span>`
                  )
                )}
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

function renderSysconfigModulesTab() {
  const registry = getModuleRegistry();
  const ro = !canManageSystemConfig();
  return `
    <div class="stats-grid mb-16">
      <div class="stat-card green"><div class="stat-val">${Object.values(registry).filter(m => m.active !== false).length}</div><div class="stat-label">${t('sysconfig.modules.active')}</div></div>
      <div class="stat-card amber"><div class="stat-val">${Object.values(registry).filter(m => m.active === false).length}</div><div class="stat-label">${t('sysconfig.modules.inactive')}</div></div>
      <div class="stat-card navy"><div class="stat-val">${RBAC_SYSTEM_MODULES.length}</div><div class="stat-label">${t('sysconfig.modules.total')}</div></div>
    </div>
    ${RBAC_SYSTEM_MODULES.map(mod => {
      const reg = registry[mod.id] || { active: true };
      const active = reg.active !== false;
      return `
        <div class="rbac-module-card ${active ? '' : 'inactive'}">
          <div class="flex justify-between items-start flex-wrap gap-12">
            <div>
              <div class="font-bold" style="font-size:16px">${mod.icon} ${mod.name}</div>
              <div class="text-xs text-sub mt-4">${mod.id} · ${mod.pages.length} ${t('sysconfig.modules.pages')} · ${mod.features.length} ${t('sysconfig.modules.features')}</div>
            </div>
            <div class="flex items-center gap-12">
              <span class="badge ${active ? 'badge-green' : 'badge-gray'}">${active ? t('sysconfig.modules.activeLabel') : t('sysconfig.modules.inactiveLabel')}</span>
              ${!ro ? sysconfigSwitchHtml(`mod-${mod.id}`, active, `toggleModuleFromSysconfig('${mod.id}')`) : ''}
            </div>
          </div>
        </div>`;
    }).join('')}`;
}

function renderSysconfigFeaturesTab() {
  const flags = getFeatureRegistry();
  const ro = !canManageSystemConfig();
  return RBAC_SYSTEM_MODULES.map(mod => {
    const modActive = isModuleActive(mod.id);
    return `
      <div class="card mb-16 ${modActive ? '' : 'opacity-60'}">
        <div class="card-header">
          <div class="card-title">${mod.icon} ${mod.name}</div>
          <span class="badge ${modActive ? 'badge-green' : 'badge-gray'}">${modActive ? t('sysconfig.modules.activeLabel') : t('sysconfig.modules.inactiveLabel')}</span>
        </div>
        <div class="card-body">
          ${mod.features.map(f => {
            const key = `${mod.id}.${f}`;
            const on = flags[key] !== false && modActive;
            return `
              <div class="sysconfig-feature-row">
                <div>
                  <div class="text-sm font-bold">${f.replace(/_/g, ' ')}</div>
                  <div class="text-xs text-sub">${key}</div>
                </div>
                ${!ro && modActive ? sysconfigSwitchHtml(`feat-${key.replace('.', '-')}`, on, `toggleFeatureAdmin('${mod.id}','${f}')`) : (
                  `<span class="badge ${on ? 'badge-green' : 'badge-gray'}">${on ? 'ON' : 'OFF'}</span>`
                )}
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');
}

function renderSysconfigNotificationsTab() {
  const n = getSystemConfig().notifications;
  const ro = !canManageSystemConfig();
  const channels = [
    { key: 'sms', label: t('sysconfig.notif.sms') },
    { key: 'email', label: t('sysconfig.notif.email') },
    { key: 'push', label: t('sysconfig.notif.push') },
    { key: 'whatsapp', label: t('sysconfig.notif.whatsapp') },
  ];
  const events = [
    { key: 'drawReminders', label: t('sysconfig.notif.drawReminders') },
    { key: 'paymentReceipts', label: t('sysconfig.notif.paymentReceipts') },
    { key: 'kycUpdates', label: t('sysconfig.notif.kycUpdates') },
    { key: 'securityAlerts', label: t('sysconfig.notif.securityAlerts') },
    { key: 'announcementBroadcasts', label: t('sysconfig.notif.announcements') },
  ];
  
  const templates = LS.get('equb_notif_templates') || [
    { id: 't1', key: 'DRAW_REMINDER', label: 'Draw Scheduled Reminder', subject: 'Equb Draw Scheduled', body_en: 'Dear {{member}}, your Equb group {{equb}} draw is scheduled for {{date}}.', body_am: 'ውድ {{member}}፣ የእርስዎ የዕቁብ ቡድን {{equb}} ዕጣ ለ {{date}} ተይዟል።' },
    { id: 't2', key: 'PAYMENT_RECEIPT', label: 'Contribution Receipt Alert', subject: 'Payment Received', body_en: 'Payment Received: ETB {{amount}} from {{member}}.', body_am: 'ክፍያ ደርሷል፦ ብር {{amount}} ከ {{member}}።' },
    { id: 't3', key: 'KYC_UPDATE', label: 'KYC Status Update', subject: 'KYC Verification Update', body_en: 'KYC status updated to {{status}} for {{member}}.', body_am: 'የእርስዎ የKYC ሁኔታ ወደ {{status}} ተቀይሯል ለ {{member}}።' },
    { id: 't4', key: 'LATE_PENALTY', label: 'Late Payment Penalty Notice', subject: 'Penalty Charge Applied', body_en: 'Late payment fee applied to {{member}} for {{equb}}.', body_am: 'የክፍያ መዘግየት ቅጣት በ {{member}} ላይ ለ {{equb}} ተተግብሯል።' }
  ];
  if (!LS.get('equb_notif_templates')) LS.set('equb_notif_templates', templates);
  const activeT = templates[0];

  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">${t('sysconfig.notif.channels')}</div></div>
        <div class="card-body">
          ${channels.map(c => sysconfigToggleRow(c.key, c.label, n[c.key], ro, 'notifications')).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">${t('sysconfig.notif.events')}</div></div>
        <div class="card-body">
          ${events.map(c => sysconfigToggleRow(c.key, c.label, n[c.key], ro, 'notifications')).join('')}
        </div>
      </div>
    </div>
    <div class="card mt-16">
      <div class="card-header"><div class="card-title">Notification Templates Manager</div></div>
      <div class="card-body">
        <div class="form-group mb-12">
          <label class="form-label">Select Template to Edit</label>
          <select class="form-select" id="selectedNotifTemplate" onchange="window.selectAdminNotifTemplate(this.value)">
            ${templates.map(t => `<option value="${t.id}">${t.label} (${t.key})</option>`).join('')}
          </select>
        </div>
        <div class="form-group mb-12">
          <label class="form-label">Subject Header Template</label>
          <input class="form-input" id="scNotifSubject" value="${activeT.subject}" ${ro ? 'readonly' : ''}>
        </div>
        <div class="grid-2 mb-12">
          <div class="form-group">
            <label class="form-label">Body Template (English)</label>
            <textarea class="form-input" id="scNotifBodyEn" rows="3" style="font-family:monospace" ${ro ? 'readonly' : ''}>${activeT.body_en}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Body Template (Amharic)</label>
            <textarea class="form-input" id="scNotifBodyAm" rows="3" style="font-family:monospace" ${ro ? 'readonly' : ''}>${activeT.body_am}</textarea>
          </div>
        </div>
        <div class="flex justify-between items-center flex-wrap gap-12 mt-12">
          <span style="font-size:11px;color:var(--text-sub)">Available Tokens: <code>{{member}}</code>, <code>{{equb}}</code>, <code>{{date}}</code>, <code>{{amount}}</code>, <code>{{status}}</code></span>
          <button type="button" class="btn btn-teal btn-sm" onclick="window.saveAdminNotifTemplate()" ${ro ? 'disabled' : ''}>Save Template Changes</button>
        </div>
      </div>
    </div>`;
}

function renderSysconfigPermissionsTab() {
  const perm = getSystemConfig().permissions;
  const ro = !canManageSystemConfig();
  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">${t('sysconfig.perm.policies')}</div></div>
        <div class="card-body">
          ${sysconfigToggleRow('strictRbac', t('sysconfig.perm.strictRbac'), perm.strictRbac, ro, 'permissions')}
          ${sysconfigToggleRow('auditorReadOnly', t('sysconfig.perm.auditorReadOnly'), perm.auditorReadOnly, ro, 'permissions')}
          ${sysconfigToggleRow('dualApprovalDisbursement', t('sysconfig.perm.dualApproval'), perm.dualApprovalDisbursement, ro, 'permissions')}
          ${sysconfigToggleRow('branchAbac', t('sysconfig.perm.branchAbac'), perm.branchAbac, ro, 'permissions')}
          <div class="form-group mt-16">
            <label class="form-label">${t('sysconfig.perm.sessionTimeout')}</label>
            <input class="form-input" type="number" id="scSessionTimeout" value="${perm.sessionTimeoutMinutes}" min="5" max="120" ${ro ? 'readonly' : ''}
              onchange="patchSystemConfigField('permissions','sessionTimeoutMinutes', Number(this.value))">
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">${t('sysconfig.perm.matrix')}</div></div>
        <div class="card-body">
          <p class="text-sm text-sub mb-16">${t('sysconfig.perm.matrixHint')}</p>
          <button type="button" class="btn btn-teal" onclick="showPage('access_control')">${t('sysconfig.openRbac')}</button>
        </div>
      </div>
    </div>`;
}

function renderSysconfigSecurityTab() {
  const s = getSystemConfig().security;
  const ro = !canManageSystemConfig();
  return `
    <div class="card">
      <div class="card-header"><div class="card-title">${t('sysconfig.security.title')}</div></div>
      <div class="card-body">
        ${sysconfigToggleRow('mfaPrivileged', t('sysconfig.security.mfaPrivileged'), s.mfaPrivileged, ro, 'security')}
        <div class="form-row mt-16">
          <div class="form-group">
            <label class="form-label">${t('sysconfig.security.passwordMin')}</label>
            <input class="form-input" type="number" id="scPwdMin" value="${s.passwordMinLength}" min="8" max="32" ${ro ? 'readonly' : ''}
              onchange="patchSystemConfigField('security','passwordMinLength', Number(this.value))">
          </div>
          <div class="form-group">
            <label class="form-label">${t('sysconfig.security.lockout')}</label>
            <input class="form-input" type="number" id="scLockout" value="${s.lockoutAttempts}" min="3" max="20" ${ro ? 'readonly' : ''}
              onchange="patchSystemConfigField('security','lockoutAttempts', Number(this.value))">
          </div>
          <div class="form-group">
            <label class="form-label">${t('sysconfig.security.rateLimit')}</label>
            <input class="form-input" type="number" id="scRateLimit" value="${s.apiRateLimitPerMin}" min="10" max="1000" ${ro ? 'readonly' : ''}
              onchange="patchSystemConfigField('security','apiRateLimitPerMin', Number(this.value))">
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm mt-8" onclick="showPage('security_settings')">${t('sysconfig.security.advanced')}</button>
      </div>
    </div>`;
}

function sysconfigToggleRow(field, label, value, readOnly, section) {
  return `
    <div class="sysconfig-toggle-row">
      <span class="text-sm">${label}</span>
      ${readOnly ? `<span class="badge ${value ? 'badge-green' : 'badge-gray'}">${value ? t('common.yes') : t('common.no')}</span>` : (
        sysconfigSwitchHtml(`tog-${section}-${field}`, !!value, `patchSystemConfigToggle('${section}','${field}')`)
      )}
    </div>`;
}

function sysconfigSwitchHtml(id, on, onclick) {
  return `
    <div class="sysconfig-switch ${on ? 'on' : ''}" role="switch" aria-checked="${on}"
      onclick="${onclick}" id="${id}">
      <div class="sysconfig-switch-knob"></div>
    </div>`;
}

// ── Actions
function patchSystemConfigToggle(section, field) {
  if (!canManageSystemConfig()) return;
  const cfg = getSystemConfig();
  const cur = cfg[section]?.[field];
  patchSystemConfigField(section, field, !cur);
}

function patchSystemConfigField(section, field, value) {
  if (!canManageSystemConfig()) return;
  const cfg = getSystemConfig();
  if (!cfg[section]) cfg[section] = {};
  cfg[section][field] = value;
  saveSystemConfig({ [section]: cfg[section] });
  toast(t('sysconfig.saved'), 'success');
  renderSystemConfigTab(state.systemConfigTab || 'general');
}

function saveSystemConfigFromForm() {
  if (!canManageSystemConfig()) return;
  const platform = {
    name: document.getElementById('scPlatformName')?.value?.trim() || getSystemConfig().platform.name,
    registrationFee: Number(document.getElementById('scRegFee')?.value) || 500,
    serviceChargePct: Number(document.getElementById('scServicePct')?.value) || 2,
    penaltyRatePct: Number(document.getElementById('scPenaltyPct')?.value) || 1,
    contributionDeadlineHour: Number(document.getElementById('scDeadlineHour')?.value) || 18,
    maintenanceMode: getSystemConfig().platform.maintenanceMode,
    demoMode: getSystemConfig().platform.demoMode,
  };
  const permissions = { ...getSystemConfig().permissions };
  const st = document.getElementById('scSessionTimeout');
  if (st) permissions.sessionTimeoutMinutes = Number(st.value) || 15;
  const security = { ...getSystemConfig().security };
  const pwd = document.getElementById('scPwdMin');
  if (pwd) security.passwordMinLength = Number(pwd.value) || 10;
  saveSystemConfig({ platform, permissions, security });
  toast(t('sysconfig.savedAll'), 'success');
  renderSystemConfigTab(state.systemConfigTab || 'general');
}

function toggleLanguageAdmin(code) {
  if (!canManageSystemConfig()) return;
  const cfg = getSystemConfig();
  const next = !(cfg.languages.locales[code]?.enabled !== false);
  const res = setLanguageEnabled(code, next);
  if (!res.ok) toast(res.error, 'error');
  else toast(t('sysconfig.lang.updated', { lang: t(`lang.name.${code}`) }), 'success');
  renderSystemConfigTab('languages');
}

function setDefaultLocaleAdmin(code) {
  const res = setDefaultLocale(code);
  if (!res.ok) toast(res.error, 'error');
  else {
    toast(t('sysconfig.lang.defaultSet', { lang: t(`lang.name.${code}`) }), 'success');
    renderSystemConfigTab('languages');
  }
}

function toggleModuleFromSysconfig(moduleId) {
  if (!canManageSystemConfig()) return;
  const reg = getModuleRegistry();
  const next = !(reg[moduleId]?.active !== false);
  setModuleActive(moduleId, next);
  toast(t('sysconfig.modules.toggled', { id: moduleId, state: next ? 'on' : 'off' }), next ? 'success' : 'warning');
  renderSystemConfigTab('modules');
}

function toggleFeatureAdmin(modId, featureId) {
  if (!canManageSystemConfig()) return;
  const flags = getFeatureRegistry();
  const key = `${modId}.${featureId}`;
  const next = flags[key] === false;
  setFeatureEnabled(modId, featureId, next);
  toast(t('sysconfig.features.toggled', { key: `${modId}.${featureId}` }), 'info');
  renderSystemConfigTab('features');
}

function bindSystemConfigPage() {
  initSystemConfigListeners();
  state.systemConfigTab = state.systemConfigTab || 'general';
}

(function registerSystemConfigPage() {
  if (typeof pageRenderers === 'undefined') return;
  pageRenderers.platform_config = renderSystemConfigPage;
})();

window.selectAdminNotifTemplate = function(id) {
  const templates = LS.get('equb_notif_templates') || [
    { id: 't1', key: 'DRAW_REMINDER', label: 'Draw Scheduled Reminder', subject: 'Equb Draw Scheduled', body_en: 'Dear {{member}}, your Equb group {{equb}} draw is scheduled for {{date}}.', body_am: 'ውድ {{member}}፣ የእርስዎ የዕቁብ ቡድን {{equb}} ዕጣ ለ {{date}} ተይዟል።' },
    { id: 't2', key: 'PAYMENT_RECEIPT', label: 'Contribution Receipt Alert', subject: 'Payment Received', body_en: 'Payment Received: ETB {{amount}} from {{member}}.', body_am: 'ክፍያ ደርሷል፦ ብር {{amount}} ከ {{member}}።' },
    { id: 't3', key: 'KYC_UPDATE', label: 'KYC Status Update', subject: 'KYC Verification Update', body_en: 'KYC status updated to {{status}} for {{member}}.', body_am: 'የእርስዎ የKYC ሁኔታ ወደ {{status}} ተቀይሯል ለ {{member}}።' },
    { id: 't4', key: 'LATE_PENALTY', label: 'Late Payment Penalty Notice', subject: 'Penalty Charge Applied', body_en: 'Late payment fee applied to {{member}} for {{equb}}.', body_am: 'የክፍያ መዘግየት ቅጣት በ {{member}} ላይ ለ {{equb}} ተተግብሯል።' }
  ];
  const t = templates.find(x => x.id === id);
  if (!t) return;
  
  const subj = document.getElementById('scNotifSubject');
  const bodyEn = document.getElementById('scNotifBodyEn');
  const bodyAm = document.getElementById('scNotifBodyAm');
  if (subj) subj.value = t.subject;
  if (bodyEn) bodyEn.value = t.body_en;
  if (bodyAm) bodyAm.value = t.body_am;
};

window.saveAdminNotifTemplate = function() {
  if (!canManageSystemConfig()) {
    toast('Permission denied', 'error');
    return;
  }
  const id = document.getElementById('selectedNotifTemplate')?.value;
  const subj = document.getElementById('scNotifSubject')?.value?.trim();
  const bodyEn = document.getElementById('scNotifBodyEn')?.value?.trim();
  const bodyAm = document.getElementById('scNotifBodyAm')?.value?.trim();
  
  if (!id || !subj || !bodyEn || !bodyAm) {
    toast('All template fields are required', 'error');
    return;
  }
  
  const templates = LS.get('equb_notif_templates') || [
    { id: 't1', key: 'DRAW_REMINDER', label: 'Draw Scheduled Reminder', subject: 'Equb Draw Scheduled', body_en: 'Dear {{member}}, your Equb group {{equb}} draw is scheduled for {{date}}.', body_am: 'ውድ {{member}}፣ የእርስዎ የዕቁብ ቡድን {{equb}} ዕጣ ለ {{date}} ተይዟል።' },
    { id: 't2', key: 'PAYMENT_RECEIPT', label: 'Contribution Receipt Alert', subject: 'Payment Received', body_en: 'Payment Received: ETB {{amount}} from {{member}}.', body_am: 'ክፍያ ደርሷል፦ ብር {{amount}} ከ {{member}}።' },
    { id: 't3', key: 'KYC_UPDATE', label: 'KYC Status Update', subject: 'KYC Verification Update', body_en: 'KYC status updated to {{status}} for {{member}}.', body_am: 'የእርስዎ የKYC ሁኔታ ወደ {{status}} ተቀይሯል ለ {{member}}።' },
    { id: 't4', key: 'LATE_PENALTY', label: 'Late Payment Penalty Notice', subject: 'Penalty Charge Applied', body_en: 'Late payment fee applied to {{member}} for {{equb}}.', body_am: 'የክፍያ መዘግየት ቅጣት በ {{member}} ላይ ለ {{equb}} ተተግብሯል።' }
  ];
  
  const match = templates.find(x => x.id === id);
  if (match) {
    match.subject = subj;
    match.body_en = bodyEn;
    match.body_am = bodyAm;
    LS.set('equb_notif_templates', templates);
    addAudit(state.role, 'NOTIF_TEMPLATE_UPDATED', 'System', `Updated notification template ${match.key}`);
    toast('Notification template saved successfully!', 'success');
  }
};
