/**
 * Single index.html — hash routes (#login, #app) avoid serve ?query quirks.
 */
window.Site = (function () {
  const VIEWS = { landing: 'site-landing', login: 'site-login', app: 'site-app' };

  function currentHash() {
    return (location.hash || '').replace(/^#/, '').toLowerCase();
  }

  function setHash(name) {
    const next = name && name !== 'landing' ? '#' + name : '#';
    if (location.hash !== next) location.hash = next;
  }

  function show(view) {
    Object.keys(VIEWS).forEach((key) => {
      const el = document.getElementById(VIEWS[key]);
      if (el) el.classList.toggle('active', key === view);
    });
    document.body.dataset.siteView = view;
    if (view === 'landing' && typeof window.initLandingPage === 'function') {
      window.initLandingPage();
    }
  }

  function showLanding() {
    setHash('landing');
    show('landing');
    if (typeof mountPublicLanguageSwitcher === 'function') mountPublicLanguageSwitcher('langSwitcherLanding');
    if (typeof applyLandingI18n === 'function') applyLandingI18n();
  }

  function showLogin() {
    setHash('login');
    show('login');
    if (typeof mountPublicLanguageSwitcher === 'function') mountPublicLanguageSwitcher('langSwitcherLogin');
    if (typeof I18n !== 'undefined') I18n.applyDomTranslations();
    document.getElementById('lemail')?.focus();
  }

  function enterApp(role) {
    if (role) {
      state.role = role;
      LS.set('equb_role', role);
    } else {
      role = LS.get('equb_role');
      state.role = role;
    }
    if (!role) {
      showLogin();
      return;
    }
    if (!currentHash().startsWith('app')) setHash('app');
    show('app');
    const splash = document.getElementById('splash');
    const run = () => {
      if (splash) splash.classList.add('hide');
      try {
        startApp();
      } catch (err) {
        console.error(err);
        LS.remove('equb_role');
        state.role = null;
        showLogin();
      }
    };
    if (splash && !splash.classList.contains('hide')) {
      setTimeout(run, 600);
    } else {
      run();
    }
  }

  function bootstrap() {
    if (typeof initData === 'function') initData();
    if (location.protocol === 'file:') {
      const hint = document.getElementById('fileProtocolHint');
      if (hint) hint.style.display = 'block';
    }
    if (LS.get('equb_dark')) document.body.classList.add('dark-mode');

    const hash = currentHash();
    const params = new URLSearchParams(location.search);
    if (params.get('logout') === '1' || hash === 'logout') {
      LS.remove('equb_role');
      state.role = null;
      showLogin();
      return;
    }

    const role = LS.get('equb_role');
    if (hash === 'app' || hash.startsWith('app/')) {
      if (role) {
        enterApp(role);
        if (hash.startsWith('app/') && typeof navigateFromHash === 'function') {
          setTimeout(navigateFromHash, 300);
        }
      } else showLogin();
      return;
    }
    if (hash === 'login') {
      showLogin();
      return;
    }
    showLanding();
  }

  window.addEventListener('hashchange', () => {
    bootstrap();
    if (typeof navigateFromHash === 'function' && currentHash().startsWith('app/')) {
      setTimeout(navigateFromHash, 100);
    }
  });

  return { show, showLanding, showLogin, enterApp, bootstrap };
})();

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-goto]');
  if (!el) return;
  e.preventDefault();
  const target = el.getAttribute('data-goto');
  if (target === 'login') Site.showLogin();
  else if (target === 'landing') Site.showLanding();
  else if (target === 'app') Site.enterApp();
});

window.addEventListener('load', () => Site.bootstrap());
