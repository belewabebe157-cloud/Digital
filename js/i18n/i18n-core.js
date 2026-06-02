// ══════════════════════════════════════════════════════ LAKEVIEW i18n CORE
window.I18n = (function () {
  const SUPPORTED = ['en', 'am', 'om', 'ti'];
  const DEFAULT_LOCALE = 'en';
  const STORAGE_KEY = 'equb_locale';
  const ENABLED_KEY = 'equb_enabled_locales';

  let locale = DEFAULT_LOCALE;
  let dictionaries = {};
  const listeners = new Set();

  function getEnabledLocales() {
    if (typeof getSystemEnabledLocales === 'function') {
      const fromConfig = getSystemEnabledLocales();
      if (fromConfig?.length) return fromConfig.filter(l => SUPPORTED.includes(l));
    }
    const stored = LS.get(ENABLED_KEY);
    if (Array.isArray(stored) && stored.length) return stored.filter(l => SUPPORTED.includes(l));
    return ['en', 'am', 'om', 'ti'];
  }

  function deepMerge(base, override) {
    if (!override || typeof override !== 'object') return base;
    const out = Array.isArray(base) ? [...base] : { ...base };
    Object.keys(override).forEach(k => {
      const bv = base?.[k];
      const ov = override[k];
      if (ov && typeof ov === 'object' && !Array.isArray(ov) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
        out[k] = deepMerge(bv, ov);
      } else {
        out[k] = ov;
      }
    });
    return out;
  }

  function loadDictionaries() {
    const en = window.I18N_EN || {};
    dictionaries = {
      en,
      am: window.I18N_AM || {},
      om: deepMerge(en, window.I18N_OM || {}),
      ti: deepMerge(en, window.I18N_TI || {}),
    };
  }

  function getNested(obj, path) {
    return path.split('.').reduce((o, k) => (o && o[k] != null ? o[k] : undefined), obj);
  }

  function interpolate(str, params) {
    if (!params || typeof str !== 'string') return str;
    return str.replace(/\{\{(\w+)\}\}/g, (_, k) => (params[k] != null ? String(params[k]) : ''));
  }

  /**
   * t('nav.dashboard') | t('pages.members.subtitle', { count: 5 }) | t('key', 'Fallback text')
   */
  function t(key, paramsOrFallback, maybeFallback) {
    let params = null;
    let fallback = '';
    if (paramsOrFallback != null && typeof paramsOrFallback === 'object') {
      params = paramsOrFallback;
      fallback = maybeFallback || '';
    } else if (typeof paramsOrFallback === 'string') {
      fallback = paramsOrFallback;
    }
    const chain = [locale, DEFAULT_LOCALE];
    for (const loc of chain) {
      const val = getNested(dictionaries[loc], key);
      if (val != null && val !== '') return interpolate(String(val), params);
    }
    return fallback || key;
  }

  function getLocale() { return locale; }

  function setLocale(next, options = {}) {
    if (!SUPPORTED.includes(next)) next = DEFAULT_LOCALE;
    if (next === locale && !options.force) return;
    locale = next;
    LS.set(STORAGE_KEY, locale);
    applyDocumentLanguage();
    listeners.forEach(fn => { try { fn(locale); } catch (e) { console.error(e); } });
    if (!options.silent && typeof toast === 'function') {
      toast(t('i18n.switched', { lang: t(`lang.name.${locale}`) }), 'info');
    }
  }

  function applyDocumentLanguage() {
    const root = document.documentElement;
    root.setAttribute('lang', locale);
    root.setAttribute('dir', 'ltr');
    root.dataset.locale = locale;
    if (locale === 'am' || locale === 'ti') {
      root.classList.add('locale-ethiopic');
    } else {
      root.classList.remove('locale-ethiopic');
    }
    applyDomTranslations();
  }

  function applyDomTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const attr = el.getAttribute('data-i18n-attr');
      const val = t(key);
      if (attr) el.setAttribute(attr, val);
      else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if (el.getAttribute('placeholder') != null || el.hasAttribute('data-i18n-placeholder')) {
          el.placeholder = val;
        } else {
          el.value = val;
        }
      } else {
        el.textContent = val;
      }
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    const search = document.getElementById('searchInput');
    if (search) search.placeholder = t('common.searchPlaceholder');
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function init() {
    loadDictionaries();
    const saved = LS.get(STORAGE_KEY);
    locale = SUPPORTED.includes(saved) ? saved : DEFAULT_LOCALE;
    if (!LS.get(ENABLED_KEY)) LS.set(ENABLED_KEY, ['en', 'am', 'om', 'ti']);
    applyDocumentLanguage();
  }

  function getPageTitle(pageId) {
    return t(`pages.${pageId}.title`, PAGE_TITLES?.[pageId] || pageId);
  }

  function getNavSectionLabel(section) {
    const map = {
      'Overview': 'nav.section.overview',
      'Platform Management': 'nav.section.platform',
      'Financial': 'nav.section.financial',
      'Operations': 'nav.section.operations',
      'Payments': 'nav.section.payments',
      'Identity & Access': 'nav.section.identity',
      'Governance': 'nav.section.governance',
      'Admin & Operations': 'nav.section.admin',
      'Account': 'nav.section.account',
      'Infrastructure': 'nav.section.infrastructure',
      'Branch Operations': 'nav.section.branch',
      'Compliance': 'nav.section.compliance',
      'Monitoring': 'nav.section.monitoring',
      'Read-Only Access': 'nav.section.readonly',
      'Member Services': 'nav.section.memberServices',
      'Communications': 'nav.section.communications',
      'My Account': 'nav.section.myAccount',
      'Participation': 'nav.section.participation',
      'Public': 'nav.section.public',
      'Admin': 'nav.section.admin',
    };
    return t(map[section] || 'nav.section.other', section);
  }

  function getNavItemLabel(pageId, fallback) {
    return t(`nav.${pageId}`, fallback);
  }

  return {
    t, getLocale, setLocale, init, onChange, applyDomTranslations, applyDocumentLanguage,
    getEnabledLocales, SUPPORTED, DEFAULT_LOCALE, getPageTitle, getNavSectionLabel, getNavItemLabel,
  };
})();

function t(key, a, b) { return I18n.t(key, a, b); }
