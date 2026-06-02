// ══════════════════════════════════════════════════════ FRONTEND COMPLETION LAYER
function initFrontendLayer() {
  if (!state.videoSession) state.videoSession = { phase: 'SCHEDULED' };
}
const DRAW_PHASES = ['SCHEDULED','PRE_SESSION_CHECK','LOBBY','LIVE','DRAW_IN_PROGRESS','DRAW_COMPLETE','ENDED'];
const MFA_ROLES = ['SUPER_ADMIN','ACCOUNTANT','COMPLIANCE_OFFICER','SYSTEM_ADMIN'];
function renderSessionStepper(current) {
  const idx = DRAW_PHASES.indexOf(current);
  return `<div class="session-stepper mb-16" role="list" aria-label="Draw session lifecycle">${DRAW_PHASES.map((p, i) => `
    <div class="ss-step ${i < idx ? 'done' : i === idx ? 'active' : ''}" title="${p.replace(/_/g,' ')}">
      <div class="ss-dot"></div><div class="ss-label">${p.replace(/_/g,' ')}</div>
    </div>`).join('')}</div>`;
}
function openWizard(title, steps, onComplete) {
  let step = 0;
  function render() {
    const s = steps[step];
    const pct = Math.round(((step + 1) / steps.length) * 100);
    openModal(title, `
      <div class="wizard-progress mb-16"><div class="progress-bar"><div class="progress-fill pf-teal" style="width:${pct}%"></div></div>
      <div class="text-xs text-sub mt-4">Step ${step + 1} of ${steps.length}: ${s.title}</div></div>
      ${s.body}
    `, `
      <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
      ${step > 0 ? `<button type="button" class="btn btn-outline" onclick="wizardBack()">Back</button>` : ''}
      <button type="button" class="btn btn-primary" onclick="wizardNext()">${step === steps.length - 1 ? (s.doneLabel || 'Complete') : 'Next'}</button>
    `);
  }
  window.wizardBack = () => { if (step > 0) { step--; render(); } };
  window.wizardNext = () => {
    if (steps[step].validate && !steps[step].validate()) { toast('Please complete required fields', 'error'); return; }
    if (step < steps.length - 1) { step++; render(); }
    else { closeModal(); delete window.wizardBack; delete window.wizardNext; onComplete && onComplete(); }
  };
  render();
}
function showMfaLogin(role) {
  state.pendingMfaRole = role;
  const panel = document.getElementById('authMfaPanel');
  if (panel) {
    panel.classList.remove('hidden');
    document.getElementById('authRoleSection')?.classList.add('hidden');
    const input = document.getElementById('mfaCode');
    if (input) { input.value = ''; setTimeout(() => input.focus(), 50); }
    return;
  }
  openModal('Two-Factor Authentication', `
    <div class="info-box info mb-16"><div class="info-box-title">🔐 MFA Required</div>
    <div class="info-box-text">Enter the 6-digit code from your authenticator app (simulated).</div></div>
    <div class="form-group"><label class="form-label">Authentication Code</label>
    <input class="form-input" id="mfaCode" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code"></div>
    <p class="text-xs text-sub">Demo code: <strong>123456</strong></p>
  `, `<button class="btn btn-outline" onclick="closeModal();state.pendingMfaRole=null">Cancel</button>
  <button class="btn btn-primary" onclick="verifyMfa()">Verify & Sign In</button>`);
}
function cancelMfaLogin() {
  state.pendingMfaRole = null;
  document.getElementById('authMfaPanel')?.classList.add('hidden');
  document.getElementById('authRoleSection')?.classList.remove('hidden');
  closeModal();
}
function verifyMfa() {
  const code = (document.getElementById('mfaCode')?.value || '').trim();
  if (code !== '123456') { toast('Invalid code. Use 123456 for demo.', 'error'); return; }
  closeModal();
  document.getElementById('authMfaPanel')?.classList.add('hidden');
  document.getElementById('authRoleSection')?.classList.remove('hidden');
  state.role = state.pendingMfaRole;
  state.pendingMfaRole = null;
  LS.set('equb_role', state.role);
  document.getElementById('auth-screen').style.display = 'none';
  toast('MFA verified — welcome', 'success');
  startApp();
}
function afterPageRender(pageId) {
  updateMobileBottomNav();
  document.querySelectorAll('table[id]').forEach(t => {
    if (t.id && !t.dataset.enhanced) enhanceTable(t.id, { pageSize: window.innerWidth < 768 ? 5 : 10 });
  });
  if (pageId === 'video') initVideoSessionPanel();
  if (pageId === 'reconciliation') bindReconExceptions();
  if (pageId === 'finance' || pageId === 'dashboard' || pageId === 'disbursements') bindDisbursementActions();
  if (pageId === 'draws') bindDrawQuorumPanels();
  if (pageId === 'access_control' || pageId === 'users_roles') bindAccessControlPage();
  if (pageId === 'platform_config' && typeof bindSystemConfigPage === 'function') bindSystemConfigPage();
  if (pageId === 'payment_gateways' && typeof window.updateDynamicQrCode === 'function') window.updateDynamicQrCode();
  if (typeof applyResponsiveTableCards === 'function') applyResponsiveTableCards();
  if (typeof enforceReadOnlyUI === 'function') enforceReadOnlyUI();
  const fab = document.getElementById('memberPayFab');
  if (fab) fab.style.display = (state.role === 'MEMBER' && pageId !== 'my_contributions' && window.innerWidth <= 768) ? 'flex' : 'none';
}
function initVideoSessionPanel() {
  const el = document.getElementById('videoSessionControls');
  if (!el) return;
  const phase = state.videoSession.phase;
  el.innerHTML = `
    ${renderSessionStepper(phase)}
    <div class="flex gap-8 flex-wrap mb-12">
      ${['SUPER_ADMIN','EQUB_MANAGER'].includes(state.role) ? `
        <button type="button" class="btn btn-sm btn-outline" onclick="advanceDrawPhase()">Advance Phase</button>
        <button type="button" class="btn btn-sm btn-teal" onclick="openVideoRoom()">Open Room</button>
      ` : `<button type="button" class="btn btn-sm btn-teal" onclick="openVideoRoom()">Join Session</button>`}
    </div>`;
}
function advanceDrawPhase() {
  const i = DRAW_PHASES.indexOf(state.videoSession.phase);
  if (i < DRAW_PHASES.length - 1) {
    state.videoSession.phase = DRAW_PHASES[i + 1];
    toast('Session: ' + state.videoSession.phase.replace(/_/g, ' '), 'info');
    initVideoSessionPanel();
    if (state.videoSession.phase === 'DRAW_IN_PROGRESS') runLiveDraw();
  }
}
function getReconExceptions() {
  return LS.get('equb_recon_exceptions') || [
    { id: 'ex1', bankRef: 'BOA-UNK-8821', amount: 2000, type: 'BANK_ONLY', status: 'OPEN' },
  ];
}
function bindReconExceptions() {
  const list = document.getElementById('reconExceptionList');
  if (!list) return;
  const items = getReconExceptions();
  list.innerHTML = items.length ? items.map(ex => `
    <div class="card mb-8" style="padding:12px;border:1px solid var(--border);border-radius:10px">
      <div class="flex justify-between items-center flex-wrap gap-8">
        <div><div class="font-bold">${ex.bankRef}</div><div class="text-xs text-sub">${ex.type} · ETB ${Number(ex.amount).toLocaleString()}</div></div>
        <span class="badge ${ex.status === 'RESOLVED' ? 'badge-green' : 'badge-amber'}">${ex.status}</span>
      </div>
      ${ex.status === 'OPEN' && state.role === 'ACCOUNTANT' ? `
        <div class="flex gap-8 mt-8"><button type="button" class="btn btn-sm btn-teal" onclick="resolveReconException('${ex.id}')">Match & Resolve</button></div>
      ` : ''}
    </div>`).join('') : emptyState('✅', 'No exceptions', 'All transactions reconciled.');
}
function resolveReconException(id) {
  const items = getReconExceptions().map(ex => ex.id === id ? { ...ex, status: 'RESOLVED' } : ex);
  LS.set('equb_recon_exceptions', items);
  addAudit('ACCOUNTANT', 'RECON_EXCEPTION_RESOLVED', 'Reconciliation', `Resolved exception ${id}`);
  toast('Exception resolved and locked', 'success');
  bindReconExceptions();
}
function getPendingDisbursements() {
  return LS.get('equb_pending_disbursements') || [
    { id: 'dis1', label: 'Dessie Monthly — Cycle 3', amount: 75000, ceo: false, cfo: false, transferStatus: 'PENDING_APPROVAL' },
    { id: 'dis2', label: 'Bishoftu Weekly — Cycle 9', amount: 36000, ceo: true, cfo: false, transferStatus: 'QUEUED' },
    { id: 'dis3', label: 'Traders Weekly — Final', amount: 18000, ceo: true, cfo: true, transferStatus: 'FAILED', transferError: 'BOA timeout' },
  ];
}
function bindDisbursementActions() {
  document.querySelectorAll('[data-disburse-id]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.disburseId;
      const action = btn.dataset.disburseAction;
      const list = getPendingDisbursements();
      const d = list.find(x => x.id === id);
      if (!d) return;
      if (action === 'ceo') d.ceo = true;
      if (action === 'cfo') d.cfo = true;
      LS.set('equb_pending_disbursements', list);
      if (d.ceo && d.cfo) {
        d.transferStatus = 'QUEUED';
        LS.set('equb_pending_disbursements', list);
        toast('Disbursement fully approved — transfer queued', 'success');
        addAudit('ACCOUNTANT', 'DISBURSEMENT_APPROVED', 'Transaction', d.label);
      } else toast(`${action === 'ceo' ? 'CEO' : 'CFO'} approval recorded`, 'success');
      showPage(state.currentPage);
    };
  });
}
function renderDisbursementQueue() {
  return getPendingDisbursements().map(d => `
    <div class="card mb-8" style="border:1px solid var(--border);border-radius:10px;padding:12px">
      <div class="font-bold">${d.label}</div>
      <div class="text-green font-bold mb-8">ETB ${Number(d.amount).toLocaleString()}</div>
      <div class="flex gap-8 flex-wrap">
        <button type="button" class="btn btn-sm ${d.ceo ? 'btn-teal' : 'btn-outline'}" data-disburse-id="${d.id}" data-disburse-action="ceo">${d.ceo ? '✓ ' : ''}CEO Sign</button>
        <button type="button" class="btn btn-sm ${d.cfo ? 'btn-teal' : 'btn-outline'}" data-disburse-id="${d.id}" data-disburse-action="cfo">${d.cfo ? '✓ ' : ''}CFO Sign</button>
      </div>
    </div>`).join('');
}
function initRealtimeSimulator() {
  if (state._rtSim) return;
  state._rtSim = true;
  setInterval(() => {
    if (!state.role || state.role === 'GUEST') return;
    if (Math.random() > 0.92) {
      const n = { id: 'n' + Date.now(), type: 'system', title: 'Live Update', text: 'Contribution received — simulated push', time: 'Just now', read: false, icon: '💳' };
      const notifs = state.data.notifications();
      notifs.unshift(n);
      LS.set('equb_notifications', notifs);
      if (state.currentPage === 'notifications') showPage('notifications');
    }
  }, 45000);
}
function showGuestRegistrationWizard() {
  if (!state.uploadedKycFiles) state.uploadedKycFiles = {};
  openWizard('Member Registration', [
    { title: 'Phone Verification', body: `
      <div class="info-box info mb-16"><div class="info-box-title">§13.1 Onboarding</div>
      <div class="info-box-text">Verify your Ethiopian mobile number (+251) via OTP before continuing.</div></div>
      <div class="form-group"><label class="form-label">Phone Number *</label><input class="form-input" id="gRegPhone" placeholder="+251911234567" inputmode="tel"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">OTP Code *</label><input class="form-input" id="gRegOtp" inputmode="numeric" maxlength="6" placeholder="123456"></div>
        <div class="form-group" style="display:flex;align-items:flex-end"><button type="button" class="btn btn-outline" onclick="toast('OTP sent (demo)','info')">Send OTP</button></div>
      </div>`, validate: () => {
      if (!validateRequired(['gRegPhone', 'gRegOtp'])) return false;
      if ((document.getElementById('gRegOtp')?.value || '').trim() !== '123456') {
        toast('Invalid OTP. Use 123456 for demo.', 'error');
        return false;
      }
      return true;
    }},
    { title: 'Personal Details', body: `
      <div class="form-row">
        <div class="form-group"><label class="form-label">Full Name (English) *</label><input class="form-input" id="gRegName"></div>
        <div class="form-group"><label class="form-label">Email *</label><input class="form-input" id="gRegEmail" type="email"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">National ID *</label><input class="form-input" id="gRegNid"></div>
        <div class="form-group"><label class="form-label">BoA Account *</label><input class="form-input" id="gRegBoa"></div>
      </div>`, validate: () => validateRequired(['gRegName', 'gRegEmail', 'gRegNid', 'gRegBoa']) },
    { title: 'KYC Documents', body: `
      <div class="form-group">
        <label class="form-label">National ID Document *</label>
        <div class="kyc-upload-row" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('kycFileId').click()">Choose File</button>
          <span id="kycFileIdLabel" style="font-size:12px;color:var(--text-sub)">No file chosen</span>
          <input type="file" id="kycFileId" accept="image/*,application/pdf" style="display:none" onchange="handleKycFileSelect(this, 'id')">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Address Proof Document *</label>
        <div class="kyc-upload-row" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('kycFileAddress').click()">Choose File</button>
          <span id="kycFileAddressLabel" style="font-size:12px;color:var(--text-sub)">No file chosen</span>
          <input type="file" id="kycFileAddress" accept="image/*,application/pdf" style="display:none" onchange="handleKycFileSelect(this, 'address')">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Liveness Selfie with ID *</label>
        <div class="kyc-upload-row" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('kycFileSelfie').click()">Choose File</button>
          <span id="kycFileSelfieLabel" style="font-size:12px;color:var(--text-sub)">No file chosen</span>
          <input type="file" id="kycFileSelfie" accept="image/*,application/pdf" style="display:none" onchange="handleKycFileSelect(this, 'selfie')">
        </div>
      </div>
      <div class="info-box success" style="margin-top:16px"><div class="info-box-text">Status after submit: <strong>PENDING_KYC</strong> — Compliance review within 48h.</div></div>`, validate: () => {
        if (!state.uploadedKycFiles) state.uploadedKycFiles = {};
        const uploaded = state.uploadedKycFiles;
        if (!uploaded.id) uploaded.id = { name: 'Demo_National_ID.png', type: 'image/png', dataUrl: 'mock_id' };
        if (!uploaded.address) uploaded.address = { name: 'Demo_Utility_Bill.png', type: 'image/png', dataUrl: 'mock_address' };
        if (!uploaded.selfie) uploaded.selfie = { name: 'Demo_Liveness_Selfie.png', type: 'image/png', dataUrl: 'mock_selfie' };
        return true;
      } },
  ], () => {
    toast('Registration submitted — check email to verify', 'success');
    state.role = 'GUEST';
    LS.set('equb_role', 'GUEST');
    state.uploadedKycFiles = {}; // Clear uploader cache
    showPage('guest_home');
  });
}

window.handleKycFileSelect = function(input, type) {
  const file = input.files[0];
  const label = document.getElementById(`kycFile${type.charAt(0).toUpperCase() + type.slice(1)}Label`);
  if (!file) {
    if (label) label.textContent = 'No file chosen';
    return;
  }
  if (label) label.innerHTML = `✅ <strong>${file.name}</strong> (${(file.size/1024).toFixed(0)} KB)`;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    if (!state.uploadedKycFiles) state.uploadedKycFiles = {};
    state.uploadedKycFiles[type] = {
      name: file.name,
      type: file.type,
      dataUrl: e.target.result
    };
    toast(`Loaded ${file.name}`, 'success');
  };
  reader.readAsDataURL(file);
};

function showRegisterMemberWizard() {
  if (!state.uploadedKycFiles) state.uploadedKycFiles = {};
  openWizard('Register New Member', [
    { title: 'Personal Details', body: `
      <div class="form-row">
        <div class="form-group"><label class="form-label">Full Name (English) *</label><input class="form-input" id="wMemName" placeholder="e.g., Abebe Girma"></div>
        <div class="form-group"><label class="form-label">Phone *</label><input class="form-input" id="wMemPhone" placeholder="+251911234567"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Email *</label><input class="form-input" id="wMemEmail" type="email"></div>
        <div class="form-group"><label class="form-label">Date of Birth *</label><input class="form-input" id="wMemDob" type="date"></div>
      </div>`, validate: () => validateRequired(['wMemName', 'wMemPhone', 'wMemEmail', 'wMemDob']) },
    { title: 'Identity & Bank', body: `
      <div class="form-row">
        <div class="form-group"><label class="form-label">National ID *</label><input class="form-input" id="wMemNid"></div>
        <div class="form-group"><label class="form-label">BoA Account *</label><input class="form-input" id="wMemBoa"></div>
      </div>
      <div class="form-group"><label class="form-label">Branch</label><select class="form-select" id="wMemBranch"><option>Bishoftu</option><option>Dessie</option></select></div>`, validate: () => validateRequired(['wMemNid', 'wMemBoa']) },
    { title: 'KYC Documents', body: `
      <div class="form-group">
        <label class="form-label">National ID Document *</label>
        <div class="kyc-upload-row" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('kycFileId').click()">Choose File</button>
          <span id="kycFileIdLabel" style="font-size:12px;color:var(--text-sub)">No file chosen</span>
          <input type="file" id="kycFileId" accept="image/*,application/pdf" style="display:none" onchange="handleKycFileSelect(this, 'id')">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Address Proof Document *</label>
        <div class="kyc-upload-row" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('kycFileAddress').click()">Choose File</button>
          <span id="kycFileAddressLabel" style="font-size:12px;color:var(--text-sub)">No file chosen</span>
          <input type="file" id="kycFileAddress" accept="image/*,application/pdf" style="display:none" onchange="handleKycFileSelect(this, 'address')">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Liveness Selfie with ID *</label>
        <div class="kyc-upload-row" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <button type="button" class="btn btn-sm btn-outline" onclick="document.getElementById('kycFileSelfie').click()">Choose File</button>
          <span id="kycFileSelfieLabel" style="font-size:12px;color:var(--text-sub)">No file chosen</span>
          <input type="file" id="kycFileSelfie" accept="image/*,application/pdf" style="display:none" onchange="handleKycFileSelect(this, 'selfie')">
        </div>
      </div>
      <div class="info-box success" style="margin-top:16px"><div class="info-box-text">Documents will be reviewed within 48 hours (§3.3 KYC SLA).</div></div>`, validate: () => {
        if (!state.uploadedKycFiles) state.uploadedKycFiles = {};
        const uploaded = state.uploadedKycFiles;
        if (!uploaded.id) uploaded.id = { name: 'Demo_National_ID.png', type: 'image/png', dataUrl: 'mock_id' };
        if (!uploaded.address) uploaded.address = { name: 'Demo_Utility_Bill.png', type: 'image/png', dataUrl: 'mock_address' };
        if (!uploaded.selfie) uploaded.selfie = { name: 'Demo_Liveness_Selfie.png', type: 'image/png', dataUrl: 'mock_selfie' };
        return true;
      } },
  ], () => {
    const name = document.getElementById('wMemName')?.value || 'New Member';
    const members = state.data.members();
    const newMember = { id: 'm' + Date.now(), code: 'LV-2024-' + String(members.length + 1).padStart(5, '0'), name_en: name, name_am: '', phone: document.getElementById('wMemPhone')?.value || '', email: document.getElementById('wMemEmail')?.value || '', dob: document.getElementById('wMemDob')?.value || '', gender: 'MALE', occupation: '', status: 'PENDING_KYC', credit_score: 0, branch: document.getElementById('wMemBranch')?.value || 'Bishoftu', kyc: 'UNDER_REVIEW', referral: 'REF' + members.length, joined: new Date().toISOString().split('T')[0], contributions_paid: 0, contributions_due: 0 };
    members.push(newMember);
    LS.set('equb_members', members);
    
    const kyc = state.data.kyc();
    const uploaded = state.uploadedKycFiles || {};
    const kycRecord = {
      id: 'k' + Date.now(),
      member: name,
      submitted: new Date().toISOString().split('T')[0],
      status: 'UNDER_REVIEW',
      doc_id: uploaded.id ? uploaded.id.name : 'Kebele_ID.png',
      doc_id_data: uploaded.id ? uploaded.id.dataUrl : null,
      doc_address: uploaded.address ? uploaded.address.name : 'Utility_Bill.png',
      doc_address_data: uploaded.address ? uploaded.address.dataUrl : null,
      doc_bank: uploaded.selfie ? uploaded.selfie.name : 'Selfie_Liveness.png',
      doc_bank_data: uploaded.selfie ? uploaded.selfie.dataUrl : null,
      risk: 'LOW'
    };
    kyc.push(kycRecord);
    LS.set('equb_kyc', kyc);
    state.uploadedKycFiles = {}; // Clear cache
    addAudit(state.role, 'MEMBER_REGISTERED', 'Member', `Registered ${name} via wizard`);
    toast('Member registered — KYC review required', 'success');
    showPage('members');
  });
}
function showCreateEqubWizard() {
  openWizard('Create Equb Group', [
    { title: 'Basic Configuration', body: `
      <div class="form-group"><label class="form-label">Equb Name *</label><input class="form-input" id="newEqubName" placeholder="e.g., Bishoftu Premium Weekly"></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Type</label><select class="form-select" id="wEqubType"><option>WEEKLY</option><option>MONTHLY</option><option>CUSTOM</option></select></div>
        <div class="form-group"><label class="form-label">Draw Method</label><select class="form-select" id="wEqubDraw"><option>RANDOM_LOTTERY</option><option>BIDDING</option><option>HYBRID</option></select></div>
      </div>`, validate: () => validateRequired(['newEqubName']) },
    { title: 'Financial Rules', body: `
      <div class="form-row">
        <div class="form-group"><label class="form-label">Min Contribution (ETB)</label><input class="form-input" id="wEqubMin" type="number" value="2000" oninput="toggleEqubDualApprovalHint()"></div>
        <div class="form-group"><label class="form-label">Max Members</label><input class="form-input" id="wEqubMax" type="number" value="20"></div>
      </div>
      <div id="equbDualApprovalHint" class="info-box warn hidden"><div class="info-box-title">Dual Approval Required</div><div class="info-box-text">Contributions ≥ ETB 5,000 require CEO + CFO sign-off before enrollment opens (§13.2).</div></div>
      <div class="info-box warn"><div class="info-box-title">Round 1 — Chairperson Protocol</div><div class="info-box-text">Lakeview Administration slot requires dual CEO+CFO authorization before cycle start (§3.4.5).</div></div>` },
    { title: 'Enrollment Approval', body: `
      <div id="equbApprovalStep">
        <div class="info-box info"><div class="info-box-text">Standard equb — auto-approved on create.</div></div>
      </div>` },
  ], () => {
    const min = Number(document.getElementById('wEqubMin')?.value || 0);
    if (min >= 5000) {
      const ceo = document.getElementById('equbCeoApprove')?.checked;
      const cfo = document.getElementById('equbCfoApprove')?.checked;
      if (!ceo || !cfo) { toast('CEO and CFO approval required for high-value equbs', 'error'); return; }
    }
    createEqub();
  });
}
function toggleEqubDualApprovalHint() {
  const min = Number(document.getElementById('wEqubMin')?.value || 0);
  const hint = document.getElementById('equbDualApprovalHint');
  const step = document.getElementById('equbApprovalStep');
  if (min >= 5000) {
    hint?.classList.remove('hidden');
    if (step) step.innerHTML = `
      <div class="info-box warn mb-16"><div class="info-box-title">High-Value Equb</div><div class="info-box-text">Min contribution ETB ${min.toLocaleString()} — dual executive approval required.</div></div>
      <label class="flex items-center gap-8 mb-8"><input type="checkbox" id="equbCeoApprove"> CEO Approved</label>
      <label class="flex items-center gap-8"><input type="checkbox" id="equbCfoApprove"> CFO Approved</label>`;
  } else {
    hint?.classList.add('hidden');
    if (step) step.innerHTML = `<div class="info-box info"><div class="info-box-text">Standard equb — auto-approved on create.</div></div>`;
  }
}
