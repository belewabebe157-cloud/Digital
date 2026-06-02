// ══════════════════════════════════════════════════════ i18n UI — switcher & refresh

function applyLandingI18n() {
  if (typeof I18n === 'undefined') return;
  const map = {
    'live-ledger-badge': 'landing.platformReady',
    'load-status': 'landing.initializing',
  };
  Object.entries(map).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-landing]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n-landing'));
  });
  document.querySelectorAll('a[data-goto="login"]').forEach(a => {
    if (a.classList.contains('no-underline') && a.textContent.trim() === 'Sign In') {
      a.textContent = t('landing.signIn');
    }
  });
}

function refreshLocaleUI() {
  if (typeof I18n === 'undefined') return;
  I18n.applyDomTranslations();
  applyLandingI18n();
  if (typeof buildNav === 'function' && state?.role) buildNav();
  const titleEl = document.getElementById('topbarTitle');
  if (titleEl && state?.currentPage) {
    titleEl.textContent = I18n.getPageTitle(state.currentPage);
  }
  if (state?.role && typeof showPage === 'function' && state.currentPage) {
    const page = state.currentPage;
    showPage(page);
  }
  if (typeof updateMobileBottomNav === 'function') updateMobileBottomNav();
  if (typeof injectCustomRolesIntoLogin === 'function') injectCustomRolesIntoLogin();
}

function renderLanguageSwitcher() {
  const loc = I18n.getLocale();
  const enabled = I18n.getEnabledLocales();
  return `
    <div class="lang-switcher">
      <button type="button" class="lang-switcher-btn" aria-haspopup="listbox" aria-expanded="false"
        onclick="toggleLangMenu(event)" title="${t('i18n.select')}">
        <span class="lang-code">${t(`lang.code.${loc}`)}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      <div class="lang-menu hidden" role="listbox">
        ${enabled.map(code => `
          <button type="button" role="option" class="lang-option ${code === loc ? 'active' : ''}"
            onclick="selectLocale('${code}')">
            <span class="lang-option-code">${t(`lang.code.${code}`)}</span>
            <span class="lang-option-name">${t(`lang.name.${code}`)}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function mountLanguageSwitcher() {
  const host = document.getElementById('langSwitcherHost');
  if (!host) return;
  host.innerHTML = renderLanguageSwitcher();
}

function toggleLangMenu(ev) {
  ev?.stopPropagation();
  const sw = ev?.currentTarget?.closest?.('.lang-switcher');
  if (!sw) return;
  const menu = sw.querySelector('.lang-menu');
  const btn = sw.querySelector('.lang-switcher-btn');
  if (!menu) return;
  document.querySelectorAll('.lang-menu').forEach(m => { if (m !== menu) m.classList.add('hidden'); });
  const open = menu.classList.toggle('hidden');
  if (btn) btn.setAttribute('aria-expanded', open ? 'false' : 'true');
}

function selectLocale(code) {
  I18n.setLocale(code);
  document.querySelectorAll('.lang-menu').forEach(m => m.classList.add('hidden'));
  mountLanguageSwitcher();
  mountPublicLanguageSwitcher();
  refreshLocaleUI();
}

function closeLangMenuOnClickOutside(ev) {
  if (!ev.target.closest('.lang-switcher')) {
    document.querySelectorAll('.lang-menu').forEach(m => m.classList.add('hidden'));
  }
}

function mountPublicLanguageSwitcher(hostId = 'langSwitcherLanding') {
  const host = document.getElementById(hostId);
  if (!host) return;
  host.innerHTML = renderLanguageSwitcher();
}

function initI18nUI() {
  if (typeof I18n === 'undefined') return;
  I18n.init();
  mountLanguageSwitcher();
  mountPublicLanguageSwitcher();
  applyLandingI18n();
  I18n.onChange(() => {
    mountLanguageSwitcher();
    mountPublicLanguageSwitcher();
    refreshLocaleUI();
  });
  document.addEventListener('click', closeLangMenuOnClickOutside);
}

/** Page header helper for JS renderers */
function i18nPageHeader(pageId, actionsHtml = '', params = {}) {
  const p = { ...params };
  if (p.count == null && pageId === 'members' && typeof state?.data?.members === 'function') {
    p.count = state.data.members().length;
  }
  return `<div class="page-header">
    <div>
      <div class="page-title">${t(`pages.${pageId}.title`, PAGE_TITLES?.[pageId] || pageId)}</div>
      <div class="page-sub">${t(`pages.${pageId}.subtitle`, '', p)}</div>
    </div>
    ${actionsHtml}
  </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof I18n !== 'undefined') {
    initI18nUI();
  }
});
