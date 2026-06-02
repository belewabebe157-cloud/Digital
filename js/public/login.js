/**
 * Public sign-in — sets equb_role and shows app view (single index.html).
 */
(function () {
  const MFA_ROLES = ['SUPER_ADMIN', 'ACCOUNTANT', 'COMPLIANCE_OFFICER', 'SYSTEM_ADMIN'];
  let pendingRole = null;

  function toast(msg, isErr) {
    const ct = document.getElementById('toast-ct');
    if (!ct) return;
    const el = document.createElement('div');
    el.className = 'toast-msg' + (isErr ? ' err' : '');
    el.textContent = msg;
    ct.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function enterApp(role) {
    try {
      localStorage.setItem('equb_role', role);
    } catch (e) {
      toast('Storage blocked — serve over http://localhost (see README)', true);
      return;
    }
    if (window.Site) Site.enterApp(role);
  }

  window.resetLoginLockout = function() {
    localStorage.removeItem('equb_login_failures');
    localStorage.removeItem('equb_login_lockout');
    const err = document.getElementById('loginError');
    if (err) {
      err.classList.remove('show');
      err.textContent = 'Please enter email and password.';
    }
    toast('Login attempts reset. Account unlocked.', 'success');
  };

  function startLogin(role) {
    const err = document.getElementById('loginError');
    if (localStorage.getItem('equb_login_lockout') === 'true') {
      if (err) {
        err.innerHTML = 'Account locked due to 5 failed attempts. <a href="#" onclick="resetLoginLockout();event.preventDefault()" style="color:var(--gold);text-decoration:underline">Click here to unlock demo</a>';
        err.classList.add('show');
      }
      toast('Account locked. Too many failed attempts.', true);
      return;
    }

    if (err) err.classList.remove('show');

    let targetRole = role;

    if (role === 'SIGN_IN_BTN') {
      const emailEl = document.getElementById('lemail');
      const passEl = document.getElementById('lpass');
      if (!emailEl || !passEl) return;
      const email = (emailEl.value || '').trim();
      const pass = passEl.value || '';
      if (!email || !pass) {
        if (err) {
          err.textContent = 'Please enter email and password.';
          err.classList.add('show');
        }
        return;
      }
      const users = typeof getUserDirectory === 'function' ? getUserDirectory() : [];
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user || pass !== 'demo1234') {
        let failures = Number(localStorage.getItem('equb_login_failures') || 0) + 1;
        localStorage.setItem('equb_login_failures', failures);
        if (failures >= 5) {
          localStorage.setItem('equb_login_lockout', 'true');
          if (err) {
            err.innerHTML = 'Account locked due to 5 failed attempts. <a href="#" onclick="resetLoginLockout();event.preventDefault()" style="color:var(--gold);text-decoration:underline">Click here to unlock demo</a>';
            err.classList.add('show');
          }
          toast('Account locked. Too many failed attempts.', true);
        } else {
          if (err) {
            err.textContent = `Invalid email or password. Attempt ${failures}/5 before lockout.`;
            err.classList.add('show');
          }
          toast(`Invalid credentials. Attempt ${failures}/5.`, true);
        }
        return;
      }
      localStorage.removeItem('equb_login_failures');
      targetRole = user.roleKey;
    }

    pendingRole = targetRole;
    if (MFA_ROLES.includes(targetRole)) {
      document.getElementById('loginForm').classList.add('hidden');
      document.getElementById('mfaPanel').classList.remove('hidden');
      document.getElementById('mfaCode').value = '';
      document.getElementById('mfaError').classList.remove('show');
      document.getElementById('mfaCode').focus();
      return;
    }
    toast('Signing in…');
    enterApp(targetRole);
  }

  function bindLogin() {
    const btnSignIn = document.getElementById('btnSignIn');
    const btnGuest = document.getElementById('btnGuest');
    if (!btnSignIn) return;

    btnSignIn.onclick = () => startLogin('SIGN_IN_BTN');
    btnGuest.onclick = () => {
      pendingRole = 'GUEST';
      enterApp('GUEST');
    };
    document.querySelectorAll('.rpill[data-role]').forEach(btn => {
      btn.onclick = () => startLogin(btn.dataset.role);
    });
    document.getElementById('mfaBack').onclick = () => {
      pendingRole = null;
      document.getElementById('mfaPanel').classList.add('hidden');
      document.getElementById('loginForm').classList.remove('hidden');
    };
    document.getElementById('mfaVerify').onclick = () => {
      const code = (document.getElementById('mfaCode').value || '').trim();
      if (code !== '123456') {
        document.getElementById('mfaError').classList.add('show');
        return;
      }
      document.getElementById('mfaError').classList.remove('show');
      enterApp(pendingRole || 'SUPER_ADMIN');
    };
    document.getElementById('mfaCode').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('mfaVerify').click();
    });

    const back = document.querySelector('.login-top-link');
    if (back) {
      back.addEventListener('click', e => {
        e.preventDefault();
        Site.showLanding();
      });
    }

    if (localStorage.getItem('equb_role') && new URLSearchParams(location.search).get('logout') !== '1') {
      const hint = document.createElement('p');
      hint.className = 'mfa-hint';
      hint.style.marginTop = '12px';
      hint.innerHTML = 'Already signed in? <a href="#app" data-goto="app">Continue to dashboard</a>';
      const footer = document.querySelector('.login-footer');
      if (footer) footer.before(hint);
    }
  }

  window.forgotPassword = function (e) {
    if (e) e.preventDefault();
    const emailEl = document.getElementById('lemail');
    const email = (emailEl?.value || '').trim();
    if (!email) {
      toast('Please enter your email address first.', true);
      return;
    }
    toast('Simulating password reset link delivery to ' + email + '…');
    setTimeout(() => toast('✅ Reset link sent successfully!', 'success'), 1200);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bindLogin();
      if (typeof injectCustomRolesIntoLogin === 'function') injectCustomRolesIntoLogin();
    });
  } else {
    bindLogin();
    if (typeof injectCustomRolesIntoLogin === 'function') injectCustomRolesIntoLogin();
  }
})();
