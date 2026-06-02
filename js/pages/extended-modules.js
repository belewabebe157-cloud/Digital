/**
 * Source-of-truth modules: System_Specifications_and_Role-Based_Directory.md
 * Pages not covered in registry.js — merged into pageRenderers at load.
 */
(function () {
  const readOnly = () => state.role === 'AUDITOR' || (typeof isReadOnlyRole === 'function' && isReadOnlyRole());
  const canWrite = () => !readOnly();

  function extHeader(pageId, actions = '') {
    return typeof i18nPageHeader === 'function' ? i18nPageHeader(pageId, actions) : '';
  }

  function getGatewaysSettings() {
    let settings = LS.get('equb_gateways_settings');
    if (!settings) {
      settings = [
        { id: 'boa', name: 'Bank of Abyssinia API', status: 'CONNECTED', icon: '🏦', env: 'Production', active: true, clientId: 'lv_boa_prod_99', clientSecret: 'boa_secret_••••••••••••', webhookUrl: '/api/v1/webhooks/boa' },
        { id: 'telebirr', name: 'Telebirr', status: 'CONNECTED', icon: '📱', env: 'Production', active: true, clientId: 'lv_telebirr_prod_88', clientSecret: 'telebirr_secret_••••••••', webhookUrl: '/api/v1/webhooks/telebirr' },
        { id: 'cbebirr', name: 'CBE Birr', status: 'CONNECTED', icon: '📱', env: 'Production', active: true, clientId: 'lv_cbe_prod_77', clientSecret: 'cbe_secret_••••••••••••', webhookUrl: '/api/v1/webhooks/cbebirr' },
        { id: 'chapa', name: 'Chapa', status: 'PENDING', icon: '💳', env: 'Sandbox', active: false, clientId: 'chapa_sec_key_44', clientSecret: 'chapa_secret_••••••••••••', webhookUrl: '/api/v1/webhooks/chapa' },
        { id: 'santimpay', name: 'SantimPay', status: 'PENDING', icon: '💳', env: 'Sandbox', active: false, clientId: 'santim_sec_key_33', clientSecret: 'santim_secret_••••••••••••', webhookUrl: '/api/v1/webhooks/santimpay' },
        { id: 'arifpay', name: 'ArifPay', status: 'PENDING', icon: '💳', env: 'Sandbox', active: false, clientId: 'arif_sec_key_22', clientSecret: 'arif_secret_••••••••••••', webhookUrl: '/api/v1/webhooks/arifpay' },
      ];
      LS.set('equb_gateways_settings', settings);
    }
    return settings;
  }
  window.getGatewaysSettings = getGatewaysSettings;

  window.toggleGatewayActive = function(id, checked) {
    const settings = window.getGatewaysSettings();
    const g = settings.find(x => x.id === id);
    if (g) {
      g.active = checked;
      LS.set('equb_gateways_settings', settings);
      if (typeof addAudit === 'function') {
        addAudit(state.role, 'GATEWAY_TOGGLED', 'Payment', `Toggled gateway ${g.name} to ${checked ? 'ACTIVE' : 'INACTIVE'}`);
      }
      toast(`${g.name} gateway is now ${checked ? 'active' : 'disabled'}`, 'success');
      showPage(state.currentPage);
    }
  };

  window.testGatewayConnection = function(id) {
    const btn = document.getElementById(`ping-btn-${id}`);
    const badge = document.getElementById(`status-badge-${id}`);
    if (!btn) return;
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-loader"></span> Testing...`;
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
      if (badge) {
        badge.textContent = 'CONNECTED';
        badge.className = 'badge badge-green';
      }
      if (typeof addAudit === 'function') {
        addAudit(state.role, 'GATEWAY_TESTED', 'Payment', `Successfully verified ping handshake for ${id}`);
      }
      toast(`Handshake verified for ${id.toUpperCase()} — Connection stable (HTTP 200 OK)`, 'success');
    }, 1800);
  };

  window.openGatewayConfigModal = function(id) {
    const settings = window.getGatewaysSettings();
    const g = settings.find(x => x.id === id);
    if (!g) return;
    openModal(`Configure ${g.name}`, `
      <div class="info-box info mb-16">
        <div class="info-box-title">🔑 Configure API Credentials</div>
        <div class="info-box-text">Securely update integration tokens for environment <strong>${g.env}</strong>.</div>
      </div>
      <div class="form-group mb-12">
        <label class="form-label">Client ID / Merchant Reference *</label>
        <input class="form-input" id="cfgClientId" value="${g.clientId}">
      </div>
      <div class="form-group mb-12">
        <label class="form-label">Client Secret / Private Access Key *</label>
        <div style="position: relative; display: flex; align-items: center;">
          <input class="form-input" id="cfgClientSecret" type="password" value="${g.clientSecret}" style="padding-right: 70px;">
          <button class="btn btn-sm btn-outline" type="button" onclick="window.toggleSecretMask()" style="position: absolute; right: 6px; height: calc(100% - 12px); font-size: 11px;">Show</button>
        </div>
      </div>
      <div class="form-group mb-12">
        <label class="form-label">Webhook Callback URL</label>
        <input class="form-input" id="cfgWebhookUrl" value="${g.webhookUrl}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Environment Mode</label>
          <select class="form-select" id="cfgEnv">
            <option value="Sandbox" ${g.env === 'Sandbox' ? 'selected' : ''}>Sandbox</option>
            <option value="Production" ${g.env === 'Production' ? 'selected' : ''}>Production</option>
          </select>
        </div>
      </div>
    `, `
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="window.saveGatewayCredentials('${id}')">Save Changes</button>
    `);

    window.toggleSecretMask = () => {
      const input = document.getElementById('cfgClientSecret');
      const btn = event.currentTarget;
      if (input) {
        if (input.type === 'password') {
          input.type = 'text';
          btn.textContent = 'Hide';
        } else {
          input.type = 'password';
          btn.textContent = 'Show';
        }
      }
    };

    window.saveGatewayCredentials = (gatewayId) => {
      const cId = document.getElementById('cfgClientId')?.value || '';
      const cSec = document.getElementById('cfgClientSecret')?.value || '';
      const wUrl = document.getElementById('cfgWebhookUrl')?.value || '';
      const env = document.getElementById('cfgEnv')?.value || 'Sandbox';
      if (!cId || !cSec) {
        toast('Client ID and Client Secret are required.', 'error');
        return;
      }
      const setts = window.getGatewaysSettings();
      const target = setts.find(x => x.id === gatewayId);
      if (target) {
        target.clientId = cId;
        target.clientSecret = cSec;
        target.webhookUrl = wUrl;
        target.env = env;
        if (env === 'Production') {
          target.status = 'CONNECTED';
        }
        LS.set('equb_gateways_settings', setts);
        if (typeof addAudit === 'function') {
          addAudit(state.role, 'GATEWAY_CONFIGURED', 'Payment', `Updated credentials for ${target.name}`);
        }
        closeModal();
        toast(`Configuration updated for ${target.name}`, 'success');
        showPage(state.currentPage);
      }
    };
  };

  window.triggerSimulatedWebhook = function() {
    const txs = LS.get('equb_transactions') || [];
    const members = LS.get('equb_members') || [];
    const targetMember = members.find(m => m.status === 'ACTIVE') || { name_en: 'Bekele Tadesse', code: 'LV-2024-00003' };
    const gateways = window.getGatewaysSettings();
    const activeGateways = gateways.filter(g => g.active);
    const selectedGateway = activeGateways.length ? activeGateways[Math.floor(Math.random() * activeGateways.length)] : gateways[0];
    const amount = 2000;
    const webhookEvent = `${selectedGateway.id}.payment.settled`;
    
    const mockTx = {
      id: 'tx_wh_' + Date.now(),
      member: targetMember.name_en,
      equb: 'Bishoftu Premium Weekly',
      amount: amount,
      type: 'CONTRIBUTION',
      status: 'COMPLETED',
      date: new Date().toISOString().split('T')[0],
      channel: selectedGateway.name,
      ref: selectedGateway.id.toUpperCase() + '-WH-' + Math.floor(100000 + Math.random() * 900000),
      cycle: 8
    };
    txs.unshift(mockTx);
    LS.set('equb_transactions', txs);
    if (typeof addAudit === 'function') {
      addAudit('SYSTEM', 'WEBHOOK_RECEIVED', 'Payment', `Simulated webhook callback event '${webhookEvent}' completed contribution`);
    }
    const notifs = LS.get('equb_notifications') || [];
    notifs.unshift({
      id: 'n_wh_' + Date.now(),
      type: 'payment',
      title: 'Incoming Webhook Succeeded',
      text: `Callback '${webhookEvent}' verified. Settled ETB ${amount.toLocaleString()} for ${targetMember.name_en}`,
      time: 'Just now',
      read: false,
      icon: '✅'
    });
    LS.set('equb_notifications', notifs);
    toast(`Incoming Webhook payload settled: ${webhookEvent} (HTTP 200 OK)`, 'success');
    showPage(state.currentPage);
  };

  window.showWalletCheckoutSim = function() {
    const member = typeof getCurrentMemberRecord === 'function' ? getCurrentMemberRecord() : null;
    const mCode = member ? member.code : 'LV-2024-00001';
    const mName = member ? member.name_en : 'Abebe Girma';
    const mPhone = member ? member.phone : '+251911234567';
    const amountInput = document.getElementById('qrAmountInput');
    const amountVal = amountInput ? parseInt(amountInput.value) : 2000;
    const channelSelect = document.getElementById('qrChannelSelect');
    const channelVal = channelSelect ? channelSelect.options[channelSelect.selectedIndex].text : 'Bank of Abyssinia';
    let step = 1;
    function renderStep() {
      if (step === 1) {
        openModal('Simulate Mobile Wallet Payment', `
          <div class="info-box info mb-16">
            <div class="info-box-title">📱 Mobile Checkout Simulator</div>
            <div class="info-box-text">Confirm payment of <strong>ETB ${amountVal.toLocaleString()}</strong> using <strong>${channelVal}</strong>.</div>
          </div>
          <div class="form-group mb-12">
            <label class="form-label">Phone Number / Account Reference</label>
            <input class="form-input" id="simPhoneInput" value="${mPhone}">
          </div>
          <div class="form-group mb-12">
            <label class="form-label">Payer Name</label>
            <input class="form-input" id="simNameInput" value="${mName}" readonly>
          </div>
        `, `
          <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
          <button class="btn btn-teal" onclick="window.processSimStep2()">Continue to OTP</button>
        `);
      } else if (step === 2) {
        openModal('Simulate OTP Verification', `
          <div class="info-box warn mb-16">
            <div class="info-box-title">🔑 OTP Code Required</div>
            <div class="info-box-text">A 6-digit verification code has been sent to your device. Please enter <strong>123456</strong>.</div>
          </div>
          <div class="form-group mb-12">
            <label class="form-label">6-Digit Verification Code</label>
            <input class="form-input font-bold" id="simOtpInput" placeholder="000000" inputmode="numeric" maxlength="6" style="text-align: center; letter-spacing: 4px; font-size: 18px;">
          </div>
        `, `
          <button class="btn btn-outline" onclick="window.processSimStep1()">Back</button>
          <button class="btn btn-primary" onclick="window.verifySimOtp()">Verify & Pay</button>
        `);
      }
    }
    window.processSimStep1 = () => { step = 1; renderStep(); };
    window.processSimStep2 = () => {
      const ph = document.getElementById('simPhoneInput')?.value || '';
      if (!ph) { toast('Phone number is required', 'error'); return; }
      step = 2;
      renderStep();
    };
    window.verifySimOtp = () => {
      const otp = document.getElementById('simOtpInput')?.value || '';
      if (otp !== '123456') { toast('Invalid verification code. Enter 123456.', 'error'); return; }
      const txs = LS.get('equb_transactions') || [];
      const newTx = {
        id: 'tx_sim_' + Date.now(),
        member: mName,
        equb: 'Bishoftu Premium Weekly',
        amount: amountVal,
        type: 'CONTRIBUTION',
        status: 'COMPLETED',
        date: new Date().toISOString().split('T')[0],
        channel: channelVal,
        ref: 'BOA-TX-' + Math.floor(100000 + Math.random() * 900000),
        cycle: 8
      };
      txs.unshift(newTx);
      LS.set('equb_transactions', txs);
      const members = LS.get('equb_members') || [];
      const me = members.find(m => m.id === (member ? member.id : 'm1'));
      if (me) {
        me.contributions_paid += 1;
        me.credit_score = Math.min(100, me.credit_score + 2.0);
        LS.set('equb_members', members);
      }
      if (typeof addAudit === 'function') {
        addAudit('MEMBER', 'PAYMENT_INITIATED', 'Payment', `Paid ETB ${amountVal} via ${channelVal}`);
      }
      const notifs = LS.get('equb_notifications') || [];
      notifs.unshift({
        id: 'n_sim_' + Date.now(),
        type: 'payment',
        title: 'Contribution Received',
        text: `${mName} paid ETB ${amountVal.toLocaleString()} via ${channelVal} (Simulated)`,
        time: 'Just now',
        read: false,
        icon: '💳'
      });
      LS.set('equb_notifications', notifs);
      closeModal();
      toast('Payment of ETB ' + amountVal.toLocaleString() + ' processed successfully!', 'success');
      delete window.processSimStep1;
      delete window.processSimStep2;
      delete window.verifySimOtp;
      showPage(state.currentPage);
    };
    renderStep();
  };

  function integrationCards() {
    const gateways = getGatewaysSettings();
    return gateways.map(p => `
      <div class="card mb-8">
        <div class="card-body flex justify-between items-center flex-wrap gap-8">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:22px">${p.icon}</span>
            <div><div class="font-bold">${p.name}</div><div class="text-xs text-sub">${p.env} · ${p.active ? 'Active' : 'Inactive'}</div></div>
          </div>
          <span class="badge ${p.active && p.status === 'CONNECTED' ? 'badge-green' : 'badge-amber'}">${p.active ? p.status : 'INACTIVE'}</span>
        </div>
      </div>`).join('');
  }

  const ExtendedPageRenderers = {
    integrations: () => extHeader('integrations', canWrite() ? `<button class="btn btn-primary" onclick="toast(t('settings.savedToast'),'success')">${t('common.save')}</button>` : '') + `
      <div class="info-box info mb-16"><div class="info-box-title">Integration Health</div><div class="info-box-text">Live status from Bank of Abyssinia and mobile wallet connectors (§3 Payment Integration).</div></div>
      ${integrationCards()}
      <div class="card mb-16"><div class="card-header"><div class="card-title">Webhook Management</div></div>
        <div class="card-body table-wrap"><table id="webhooksTable"><thead><tr><th>Endpoint</th><th>Events</th><th>Status</th><th>Last Delivery</th></tr></thead>
        <tbody><tr><td class="text-sub">/api/v1/webhooks/boa</td><td>PAYMENT.SETTLED</td><td><span class="badge badge-green">ACTIVE</span></td><td>2 min ago</td></tr>
        <tr><td class="text-sub">/api/v1/webhooks/telebirr</td><td>PAYMENT.*</td><td><span class="badge badge-green">ACTIVE</span></td><td>5 min ago</td></tr></tbody></table></div></div>
      <div class="card"><div class="card-header"><div class="card-title">API Key Management</div></div>
        <div class="card-body"><div class="form-group"><label class="form-label">BoA Client ID</label><input class="form-input" value="lv_boa_••••••••" readonly></div>
        ${canWrite() ? '<button class="btn btn-outline btn-sm" onclick="toast(\'Key rotation queued\',\'info\')">Rotate Keys</button>' : ''}</div></div>`,

    infra_health: () => extHeader('infra_health') + `
      <div class="stats-grid">
        <div class="stat-card green"><div class="stat-icon green">✓</div><div class="stat-val">99.97%</div><div class="stat-label">Platform Uptime</div></div>
        <div class="stat-card teal"><div class="stat-icon teal">⚡</div><div class="stat-val">142ms</div><div class="stat-label">API P95</div></div>
        <div class="stat-card navy"><div class="stat-icon navy">🗄</div><div class="stat-val">OK</div><div class="stat-label">PostgreSQL</div></div>
        <div class="stat-card gold"><div class="stat-icon gold">📦</div><div class="stat-val">OK</div><div class="stat-label">Redis Cache</div></div>
      </div>
      <div class="grid-2">
        <div class="card"><div class="card-header"><div class="card-title">Service Health</div></div>
          <div class="card-body">${['API Gateway','NestJS Core','WebSocket','Media SFU','BullMQ Workers'].map(s => `
            <div class="flex justify-between mb-12"><span class="text-sm">${s}</span><span class="badge badge-green">HEALTHY</span></div>`).join('')}</div></div>
        <div class="card"><div class="card-header"><div class="card-title">Integration Status</div></div>
          <div class="card-body">${integrationCards()}</div></div>
      </div>`,

    database_backup: () => extHeader('database_backup', canWrite() ? `<button class="btn btn-teal" onclick="toast(t('backup.queuedToast'),'success');addAudit(state.role,'BACKUP_TRIGGERED','System','Manual backup')">${t('actions.triggerBackup')}</button>` : '') + `
      <div class="grid-2">
        <div class="card"><div class="card-header"><div class="card-title">Backup Schedule</div></div>
          <div class="card-body">
            <div class="form-group"><label class="form-label">Daily Full Backup</label><input class="form-input" value="02:00 EAT" ${readOnly() ? 'readonly' : ''}></div>
            <div class="form-group"><label class="form-label">Retention (days)</label><input class="form-input" type="number" value="90" ${readOnly() ? 'readonly' : ''}></div>
            <div class="info-box success"><div class="info-box-text">Last successful backup: Today 02:04 EAT · 4.2 GB encrypted</div></div>
          </div></div>
        <div class="card"><div class="card-header"><div class="card-title">Restore Operations</div></div>
          <div class="card-body">
            <p class="text-sm text-sub mb-16">Point-in-time recovery requires dual System Admin authorization.</p>
            ${canWrite() ? '<button class="btn btn-outline" onclick="toast(\'Restore wizard requires approval chain\',\'warning\')">Initiate Restore</button>' : emptyState('🔒', 'Read-only', 'Restore operations restricted.')}
          </div></div>
      </div>
      <div class="card mt-16"><div class="card-header"><div class="card-title">Database Performance</div></div>
        <div class="card-body"><div class="chart-bar" id="dbPerfChart"></div></div></div>`,

    security_settings: () => extHeader('security_settings', canWrite() ? `<button class="btn btn-primary" onclick="toast(t('security.savedToast'),'success')">${t('actions.savePolicies')}</button>` : '') + `
      <div class="grid-2">
        <div class="card"><div class="card-header"><div class="card-title">SSL/TLS Certificates</div></div>
          <div class="card-body"><div class="flex justify-between mb-8"><span>lakeviewequb.com</span><span class="badge badge-green">Valid · 89 days</span></div>
          <div class="flex justify-between"><span>api.lakeviewequb.com</span><span class="badge badge-green">Valid · 89 days</span></div></div></div>
        <div class="card"><div class="card-header"><div class="card-title">Security Policies</div></div>
          <div class="card-body">
            ${[{l:'Password min length',v:'10'},{l:'MFA enforcement (privileged)',v:'Required'},{l:'Session timeout',v:'15 min'},{l:'Account lockout',v:'5 attempts'}].map(r => `
              <div class="flex justify-between mb-12"><span class="text-sm">${r.l}</span><span class="font-bold text-sm">${r.v}</span></div>`).join('')}
          </div></div>
      </div>`,

    users_roles: () => {
      const staff = [
        { name: 'Dawit Bekele', role: 'SUPER_ADMIN', status: 'ACTIVE', branch: 'HQ' },
        { name: 'System Admin', role: 'SYSTEM_ADMIN', status: 'ACTIVE', branch: 'HQ' },
        { name: 'Lemlem Tadesse', role: 'EQUB_MANAGER', status: 'ACTIVE', branch: 'Bishoftu' },
        { name: 'Mulugeta Haile', role: 'ACCOUNTANT', status: 'ACTIVE', branch: 'HQ' },
        { name: 'Sara Mekonnen', role: 'COMPLIANCE_OFFICER', status: 'ACTIVE', branch: 'HQ' },
      ];
      return extHeader('users_roles', canWrite() ? `<button class="btn btn-primary" onclick="toast(t('users.inviteToast'),'info')">+ ${t('actions.inviteUser')}</button>` : '') + `
        <div class="card"><div class="table-wrap"><table id="usersRolesTable"><thead><tr><th>User</th><th>Role</th><th>Branch</th><th>Status</th>${canWrite() ? '<th>Actions</th>' : ''}</tr></thead>
        <tbody>${staff.map(u => `<tr><td class="td-bold">${u.name}</td><td><span class="badge badge-navy">${u.role}</span></td><td>${u.branch}</td><td><span class="badge badge-green">${u.status}</span></td>
        ${canWrite() ? `<td><button class="btn btn-sm btn-outline" onclick="toast('Edit ${u.name}','info')">Edit</button></td>` : ''}</tr>`).join('')}</tbody></table></div></div>`;
    },

    active_sessions: () => extHeader('active_sessions') + `
      <div class="card"><div class="table-wrap"><table id="sessionsTable"><thead><tr><th>User</th><th>Device</th><th>IP</th><th>Started</th><th>Status</th>${canWrite() ? '<th></th>' : ''}</tr></thead>
      <tbody>
        <tr><td>Dawit Bekele</td><td>Chrome · Windows</td><td class="text-sub">196.189.*.*</td><td>10 min ago</td><td><span class="badge badge-green">ACTIVE</span></td>
        ${canWrite() ? '<td><button class="btn btn-sm btn-red" onclick="toast(\'Session terminated\',\'success\')">Terminate</button></td>' : '<td></td>'}</tr>
        <tr><td>Abebe Girma</td><td>Safari · iPhone</td><td class="text-sub">10.0.*.*</td><td>2 hr ago</td><td><span class="badge badge-green">ACTIVE</span></td>
        ${canWrite() ? '<td><button class="btn btn-sm btn-red" onclick="toast(\'Session terminated\',\'success\')">Terminate</button></td>' : '<td></td>'}</tr>
      </tbody></table></div></div>`,

    mfa_policy: () => extHeader('mfa_policy', canWrite() ? `<button class="btn btn-primary" onclick="toast(t('mfa.savedToast'),'success')">${t('common.save')}</button>` : '') + `
      <div class="grid-2">
        <div class="card"><div class="card-header"><div class="card-title">Enforcement Rules</div></div>
          <div class="card-body">
            ${['SUPER_ADMIN','SYSTEM_ADMIN','ACCOUNTANT','COMPLIANCE_OFFICER'].map(r => `
              <div class="flex justify-between mb-12"><span class="text-sm">${r}</span><span class="badge badge-green">MFA Required</span></div>`).join('')}
            <div class="flex justify-between"><span class="text-sm">MEMBER (high-value tx)</span><span class="badge badge-amber">SMS OTP</span></div>
          </div></div>
        <div class="card"><div class="card-header"><div class="card-title">TOTP Configuration</div></div>
          <div class="card-body">
            <div class="info-box info"><div class="info-box-text">RFC 6238 · 30-second window · Google Authenticator compatible</div></div>
            ${state.role === 'MEMBER' || state.role === 'GUEST' ? '<button class="btn btn-teal btn-sm mt-8" onclick="toast(\'Scan QR in mobile app\',\'info\')">Configure Authenticator</button>' : ''}
          </div></div>
      </div>`,

    payment_gateways: () => {
      const role = state.role;
      if (role === 'MEMBER') {
        const member = typeof getCurrentMemberRecord === 'function' ? getCurrentMemberRecord() : null;
        const mCode = member ? member.code : 'LV-2024-00001';
        return extHeader('payment_gateways') + `
        <div class="card mt-16"><div class="card-header"><div class="card-title">QR Code Generation</div></div>
          <div class="card-body grid-2">
            <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
              <div class="text-sm font-bold mb-8">HMAC-Signed Pay QR</div>
              <canvas id="memberPayQrCanvas" width="160" height="160" style="width:160px;height:160px;background:#ffffff;border-radius:12px;border:1px solid var(--border)"></canvas>
              <div id="qrDataString" class="text-xs text-sub font-mono mt-8" style="max-width:240px;word-break:break-all;background:var(--slate);padding:4px 8px;border-radius:6px">LAKEVIEWEQUB:PAY:BOA:LV-2024-00001:2000</div>
            </div>
            <div>
              <div class="form-group mb-12">
                <label class="form-label">Payment Channel</label>
                <select class="form-select" id="qrChannelSelect" onchange="window.updateDynamicQrCode()">
                  <option value="BOA">Bank of Abyssinia (REST/API)</option>
                  <option value="TELEBIRR">Telebirr (Ethio Telecom API)</option>
                  <option value="CBEBIRR">CBE Birr (Commercial Bank of Ethiopia)</option>
                </select>
              </div>
              <div class="form-group mb-12">
                <label class="form-label">Contribution Amount (ETB)</label>
                <input class="form-input" type="number" id="qrAmountInput" value="2000" oninput="window.updateDynamicQrCode()">
              </div>
              <div class="form-group mb-12">
                <label class="form-label">Member Code Reference</label>
                <input class="form-input" id="qrMemberCodeInput" value="${mCode}" readonly>
              </div>
              <button class="btn btn-teal btn-sm w-full" onclick="window.showWalletCheckoutSim()">Simulate Checkout Flow</button>
            </div>
          </div></div>`;
      } else if (role === 'SUPER_ADMIN' || role === 'SYSTEM_ADMIN') {
        const gateways = getGatewaysSettings();
        const gatewayRows = gateways.map(g => `
          <div class="card mb-12" style="border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
            <div class="card-body flex justify-between items-center flex-wrap gap-8" style="padding: 16px;">
              <div style="display:flex;align-items:center;gap:12px">
                <span style="font-size:24px">${g.icon}</span>
                <div>
                  <div class="font-bold text-base flex items-center gap-6" style="gap:6px">
                    ${g.name}
                    <span class="badge ${g.env === 'Production' ? 'badge-green' : 'badge-amber'}" style="font-size:10px">${g.env}</span>
                  </div>
                  <div class="text-xs text-sub mt-4" style="font-family: monospace; word-break: break-all;">
                    Webhook: ${g.webhookUrl}
                  </div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:16px" class="flex-wrap">
                <div style="display:flex;align-items:center;gap:6px">
                  <label class="switch">
                    <input type="checkbox" ${g.active ? 'checked' : ''} onchange="window.toggleGatewayActive('${g.id}', this.checked)">
                    <span class="slider round"></span>
                  </label>
                  <span class="text-xs font-bold" style="min-width: 50px;">${g.active ? 'Active' : 'Disabled'}</span>
                </div>
                <span class="badge ${g.active && g.status === 'CONNECTED' ? 'badge-green' : 'badge-amber'}" id="status-badge-${g.id}">
                  ${g.active ? g.status : 'DISABLED'}
                </span>
                <div class="flex gap-6">
                  <button type="button" class="btn btn-sm btn-outline" onclick="window.openGatewayConfigModal('${g.id}')">Configure</button>
                  <button type="button" class="btn btn-sm btn-teal" id="ping-btn-${g.id}" onclick="window.testGatewayConnection('${g.id}')">Test Ping</button>
                </div>
              </div>
            </div>
          </div>
        `).join('');

        return extHeader('payment_gateways') + `
          <style>
            .switch { position: relative; display: inline-block; width: 36px; height: 20px; }
            .switch input { opacity: 0; width: 0; height: 0; }
            .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--border); transition: .3s; border-radius: 20px; }
            .slider:before { position: absolute; content: ""; height: 14px; width: 14px; left: 3px; bottom: 3px; background-color: white; transition: .3s; border-radius: 50%; }
            input:checked + .slider { background-color: var(--teal); }
            input:checked + .slider:before { transform: translateX(16px); }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .spinner-loader { display: inline-block; border: 2px solid rgba(255, 255, 255, 0.3); border-radius: 50%; border-top: 2px solid white; width: 12px; height: 12px; animation: spin 1s linear infinite; margin-right: 6px; vertical-align: middle; }
          </style>

          <div class="info-box info mb-16">
            <div class="info-box-title">🔐 Payment Integration & Gateway Orchestration</div>
            <div class="info-box-text">
              Configure API endpoints, manage credentials, and toggle system environments for national payment channels.
              <strong>Security Rule:</strong> Changes here are recorded to the immutable Audit Trail (§10.5).
            </div>
          </div>
          
          <div class="mb-16">
            ${gatewayRows}
          </div>

          <div class="grid-2 mt-16">
            <div class="card">
              <div class="card-header"><div class="card-title">Webhook Management</div></div>
              <div class="card-body">
                <p class="text-xs text-sub mb-12">Monitor real-time incoming delivery events from integrated systems.</p>
                <div class="table-wrap">
                  <table id="adminWebhooksTable" style="width: 100%;">
                    <thead>
                      <tr><th>Payer / Action</th><th>Event</th><th>Status</th><th>Response</th></tr>
                    </thead>
                    <tbody id="webhookLogBody">
                      <tr>
                        <td class="td-bold">Dessie Hub</td>
                        <td><span class="badge badge-navy">PAYMENT.SETTLED</span></td>
                        <td><span class="badge badge-green">200 OK</span></td>
                        <td class="text-xs text-sub">1 min ago</td>
                      </tr>
                      <tr>
                        <td class="td-bold">Bishoftu Premium</td>
                        <td><span class="badge badge-navy">PAYMENT.SETTLED</span></td>
                        <td><span class="badge badge-green">200 OK</span></td>
                        <td class="text-xs text-sub">4 min ago</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="mt-12 flex gap-8">
                  <button type="button" class="btn btn-sm btn-outline" onclick="window.triggerSimulatedWebhook()">Trigger Mock Webhook Event</button>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header"><div class="card-title">Gateway API Credentials Summary</div></div>
              <div class="card-body">
                <p class="text-xs text-sub mb-12">Decrypted credentials overview for auditing compliance (§10.6).</p>
                <div class="form-group mb-8">
                  <label class="form-label text-xs">Custodial Bank Endpoint (Custodian API)</label>
                  <input class="form-input text-xs" value="https://api.abyssinia.com/v1/payments" readonly>
                </div>
                <div class="form-group mb-8">
                  <label class="form-label text-xs">Encryption Standard</label>
                  <input class="form-input text-xs" value="AES-256-GCM / SHA-256 HMAC Signatures" readonly>
                </div>
              </div>
            </div>
          </div>
        `;
      } else {
        return extHeader('payment_gateways') + emptyState('🔒', 'Access Denied', 'You do not have the required permissions to view this configuration.');
      }
    },

    aml_monitoring: () => extHeader('aml_monitoring') + `
      <div class="stats-grid">
        <div class="stat-card red"><div class="stat-icon red">⚠</div><div class="stat-val">2</div><div class="stat-label">Open Alerts</div></div>
        <div class="stat-card amber"><div class="stat-icon gold">📊</div><div class="stat-val">14</div><div class="stat-label">Reviewed (MTD)</div></div>
        <div class="stat-card green"><div class="stat-icon green">✓</div><div class="stat-val">0</div><div class="stat-label">SAR Filed</div></div>
      </div>
      <div class="card"><div class="card-header"><div class="card-title">Suspicious Activity Queue</div></div>
        <div class="card-body">
          <div class="card mb-8" style="padding:12px;border:1px solid var(--border)">
            <div class="font-bold">Unusual velocity — LV-2024-00012</div>
            <div class="text-xs text-sub">3 large transfers in 24h · ETB 45,000</div>
            ${canWrite() ? `<div class="flex gap-8 mt-8"><button class="btn btn-sm btn-teal" onclick="toast('Cleared','success')">Clear</button><button class="btn btn-sm btn-red" onclick="toast('SAR draft created','warning')">File SAR</button></div>` : ''}
          </div>
        </div></div>`,

    credit_score: () => {
      const members = (typeof filterByBranchScope === 'function' ? filterByBranchScope(state.data.members()) : state.data.members()).slice(0, 8);
      return extHeader('credit_score', `<button class="btn btn-outline" onclick="exportTableCSV('creditTable','credit_scores.csv')">${t('common.export')}</button>`) + `
        <div class="stats-grid">
          <div class="stat-card navy"><div class="stat-val">78.4</div><div class="stat-label">Platform Avg Score</div></div>
          <div class="stat-card green"><div class="stat-val">62%</div><div class="stat-label">Good Standing (70+)</div></div>
        </div>
        <div class="card"><div class="table-wrap"><table id="creditTable"><thead><tr><th>Member</th><th>Score</th><th>On-Time %</th><th>Endorsements</th><th>Trend</th></tr></thead>
        <tbody>${members.map(m => `<tr><td class="td-bold">${m.name_en}</td><td><span class="badge ${m.credit_score >= 70 ? 'badge-green' : 'badge-amber'}">${m.credit_score}</span></td><td>${Math.min(100, m.credit_score + 10)}%</td><td>${Math.floor(m.credit_score / 15)}</td><td class="text-green">↑</td></tr>`).join('')}</tbody></table></div></div>`;
    },

    branches: () => extHeader('branches', canWrite() ? `<button class="btn btn-primary" onclick="toast(t('branches.savedToast'),'success')">${t('common.save')}</button>` : '') + `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px">
        ${[{name:'Bishoftu HQ',members:28,equbs:3,manager:'Lemlem Tadesse'},{name:'Dessie Hub',members:22,equbs:2,manager:'Hanna Bekele'}].map(b => `
          <div class="card"><div class="card-header"><div class="card-title">${b.name}</div></div>
            <div class="card-body">
              <div class="ec-stats"><div class="ec-stat"><div class="ec-stat-val">${b.members}</div><div class="ec-stat-label">Members</div></div>
              <div class="ec-stat"><div class="ec-stat-val">${b.equbs}</div><div class="ec-stat-label">Equbs</div></div></div>
              <div class="text-xs text-sub mt-8">Manager: ${b.manager}</div>
            </div></div>`).join('')}
      </div>`,

    announcements: () => extHeader('announcements', canWrite() ? `<button class="btn btn-primary" onclick="toast(t('announcements.publishedToast'),'success')">${t('actions.publish')}</button>` : '') + `
      <div class="card mb-16"><div class="card-body">
        ${canWrite() ? `<div class="form-group"><label class="form-label">New Announcement</label><textarea class="form-input" rows="3" placeholder="Message to members…"></textarea></div>` : ''}
        <div class="timeline">
          <div class="timeline-item"><div class="timeline-dot teal"></div><div class="timeline-time">Mar 1, 2026</div><div class="timeline-text"><strong>March draw schedule published</strong> — All active equbs</div></div>
          <div class="timeline-item"><div class="timeline-dot navy"></div><div class="timeline-time">Feb 15, 2026</div><div class="timeline-text"><strong>Telebirr maintenance window</strong> — Feb 16 02:00–04:00 EAT</div></div>
        </div>
      </div></div>`,

    bulk_operations: () => extHeader('bulk_operations') + `
      <div class="grid-2">
        <div class="card"><div class="card-header"><div class="card-title">Equb Enrollment Import</div></div>
          <div class="card-body">
            <div class="kyc-doc-preview" onclick="toast('CSV template downloaded','success')" style="cursor:pointer">📥 Download CSV Template · Upload enrollments (§13.2)</div>
            ${canWrite() ? '<button class="btn btn-teal btn-sm mt-8" onclick="toast(\'Import validated — 12 rows\',\'success\')">Upload CSV</button>' : ''}
          </div></div>
        <div class="card"><div class="card-header"><div class="card-title">Bulk Notifications</div></div>
          <div class="card-body">
            <select class="form-select mb-8"><option>All Active Members</option><option>Branch: Bishoftu</option><option>Overdue Contributors</option></select>
            ${canWrite() ? '<button class="btn btn-outline btn-sm" onclick="toast(\'Bulk SMS queued\',\'info\')">Send Batch</button>' : ''}
          </div></div>
      </div>`,

    penalties: () => extHeader('penalties') + `
      <div class="card"><div class="table-wrap"><table id="penaltiesTable"><thead><tr><th>Member</th><th>Equb</th><th>Cycle</th><th>Days Late</th><th>Penalty (ETB)</th><th>Status</th></tr></thead>
      <tbody><tr><td>Abebe Girma</td><td>Bishoftu Weekly</td><td>8</td><td>3</td><td class="font-bold">60</td><td><span class="badge badge-amber">PENDING</span></td></tr></tbody></table></div></div>`,

    disbursements: () => extHeader('disbursements') + `
      <div class="info-box warn mb-16"><div class="info-box-title">Separation of Duties</div><div class="info-box-text">CEO + CFO signatures required before payout (§13.5). Accountants cannot modify equb configuration.</div></div>
      ${typeof renderDisbursementQueue === 'function' ? renderDisbursementQueue() : emptyState('💰', 'No pending disbursements', 'Queue is empty.')}`,

    referrals: () => extHeader('referrals') + `
      <div class="stats-grid">
        <div class="stat-card teal"><div class="stat-val">24</div><div class="stat-label">Referrals (MTD)</div></div>
        <div class="stat-card green"><div class="stat-val">18</div><div class="stat-label">Converted</div></div>
      </div>
      <div class="card"><div class="table-wrap"><table id="referralsTable"><thead><tr><th>Referrer</th><th>Code</th><th>Referred</th><th>Status</th><th>Reward</th></tr></thead>
      <tbody><tr><td>Abebe Girma</td><td>REF-AB12</td><td>Tigist Haile</td><td><span class="badge badge-green">ACTIVE</span></td><td>ETB 200</td></tr></tbody></table></div></div>`,

    executive_analytics: () => extHeader('executive_analytics', `<button class="btn btn-outline" onclick="exportReportPDF()">${t('common.export')} PDF</button>`) + `
      <div class="stats-grid">
        <div class="stat-card navy"><div class="stat-val">+12%</div><div class="stat-label">Member Acquisition (MoM)</div></div>
        <div class="stat-card teal"><div class="stat-val">94%</div><div class="stat-label">Retention Rate</div></div>
        <div class="stat-card green"><div class="stat-val">+8.2%</div><div class="stat-label">Revenue Growth</div></div>
        <div class="stat-card gold"><div class="stat-val">87</div><div class="stat-label">Engagement Score</div></div>
      </div>
      <div class="card"><div class="card-body"><div class="chart-bar" id="execChart"></div></div></div>`,

  };

  Object.assign(pageRenderers, ExtendedPageRenderers);
})();

window.generateQrCodeCanvas = function(canvas, text) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  
  let seed = 0;
  for (let i = 0; i < text.length; i++) {
    seed = (seed + text.charCodeAt(i) * (i + 1)) % 1000000;
  }
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  const grid = 21;
  const cellSize = size / grid;

  ctx.fillStyle = '#000000';

  const drawFinder = (x, y) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(x * cellSize, y * cellSize, 7 * cellSize, 7 * cellSize);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect((x + 1) * cellSize, (y + 1) * cellSize, 5 * cellSize, 5 * cellSize);
    ctx.fillStyle = '#000000';
    ctx.fillRect((x + 2) * cellSize, (y + 2) * cellSize, 3 * cellSize, 3 * cellSize);
  };

  drawFinder(0, 0);
  drawFinder(14, 0);
  drawFinder(0, 14);

  // Timing patterns
  ctx.fillStyle = '#000000';
  for (let i = 8; i < 13; i++) {
    if (i % 2 === 0) {
      ctx.fillRect(i * cellSize, 6 * cellSize, cellSize, cellSize);
      ctx.fillRect(6 * cellSize, i * cellSize, cellSize, cellSize);
    }
  }

  // Random modules
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if ((r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8)) continue;
      if (r === 6 || c === 6) continue;
      if (random() > 0.45) {
        ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
      }
    }
  }
};

window.updateDynamicQrCode = function() {
  const canvas = document.getElementById('memberPayQrCanvas');
  const channel = document.getElementById('qrChannelSelect')?.value || 'BOA';
  const amount = document.getElementById('qrAmountInput')?.value || '2000';
  const code = document.getElementById('qrMemberCodeInput')?.value || 'LV-2024-00001';
  
  const text = `LAKEVIEWEQUB:PAY:${channel}:${code}:${amount}`;
  
  const debugText = document.getElementById('qrDataString');
  if (debugText) debugText.textContent = text;
  
  if (canvas) {
    window.generateQrCodeCanvas(canvas, text);
  }
};
