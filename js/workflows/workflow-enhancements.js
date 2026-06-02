// ══════════════════════════════════════════════════════ WORKFLOW ENHANCEMENTS (Gap closure §13)

// ── ABAC: Equb manager + member scoping
function getAssignedEqubIds() {
  if (state.role !== 'EQUB_MANAGER') return null;
  return ROLES.EQUB_MANAGER?.assignedEqubIds || ['e1', 'e3', 'e4'];
}

function equbNameToId(name) {
  const e = (state.data.equbs() || []).find(x => x.name === name);
  return e?.id || null;
}

function filterByEqubScope(items, resolveEqubId) {
  if (!items?.length) return items || [];
  const ids = getAssignedEqubIds();
  if (!ids) return items;
  return items.filter(item => {
    const eid = typeof resolveEqubId === 'function' ? resolveEqubId(item) : item.equb_id || item.id;
    return ids.includes(eid);
  });
}

function getCurrentMemberRecord() {
  if (state.role !== 'MEMBER') return null;
  const mid = ROLES.MEMBER?.memberId || 'm1';
  return (state.data.members() || []).find(m => m.id === mid) || null;
}

function filterByMemberScope(items, getMemberKey) {
  if (state.role !== 'MEMBER') return items;
  const me = getCurrentMemberRecord();
  if (!me) return items;
  return (items || []).filter(item => getMemberKey(item) === me.name_en || getMemberKey(item) === me.id);
}

function scopeEqubs(list) {
  return filterByBranchScope(filterByEqubScope(list, e => e.id));
}

function scopeDraws(list) {
  return filterByEqubScope(list, d => equbNameToId(d.equb));
}

function scopeMembers(list) {
  let out = filterByBranchScope(list);
  if (state.role === 'EQUB_MANAGER') {
    const branch = ROLES.EQUB_MANAGER?.branch;
    if (branch) out = out.filter(m => m.branch === branch);
  }
  return out;
}

function scopeTransactions(list) {
  let out = filterByBranchScope(list);
  const equbIds = getAssignedEqubIds();
  if (equbIds) {
    const names = (state.data.equbs() || []).filter(e => equbIds.includes(e.id)).map(e => e.name);
    out = out.filter(t => !t.equb || names.includes(t.equb));
  }
  if (state.role === 'MEMBER') {
    const me = getCurrentMemberRecord();
    out = out.filter(t => t.member === me?.name_en);
  }
  return out;
}

// ── Deep links: #app/draws, #app/members/m1
function parseAppRoute(hash) {
  const raw = (hash || '').replace(/^#/, '');
  if (!raw.startsWith('app')) return null;
  const parts = raw.split('/').filter(Boolean);
  if (parts[0] !== 'app') return null;
  return { pageId: parts[1] || 'dashboard', entityId: parts[2] || null };
}

function syncAppRoute(pageId, entityId) {
  if (document.body.dataset.siteView !== 'app' && !document.getElementById('app')?.contains(document.getElementById('mainContent'))) return;
  const next = entityId ? `app/${pageId}/${entityId}` : (pageId && pageId !== 'dashboard' ? `app/${pageId}` : 'app');
  const target = '#' + next;
  if (location.hash !== target) history.replaceState(null, '', target);
}

function navigateFromHash() {
  const route = parseAppRoute(location.hash);
  if (!route || !state.role) return;
  if (!canAccessPage(route.pageId)) return;
  showPage(route.pageId);
  if (route.entityId) {
    setTimeout(() => openDeepLinkEntity(route.pageId, route.entityId), 200);
  }
}

function openDeepLinkEntity(pageId, entityId) {
  if (pageId === 'members') showMemberDetail(entityId);
  else if (pageId === 'equbs') showEqubDetail(entityId);
  else if (pageId === 'draws') openDrawQuorumDrawer(entityId);
  else toast(`Opened ${pageId} / ${entityId}`, 'info');
}

// ── Draw quorum & cryptographic proof (§13.4)
function getDrawQuorumState(drawId) {
  const draw = (state.data.draws() || []).find(d => d.id === drawId);
  const equb = (state.data.equbs() || []).find(e => e.name === draw?.equb);
  const enrolled = equb?.members_enrolled || 15;
  const required = Math.ceil(enrolled * 0.5);
  const present = LS.get(`equb_draw_quorum_${drawId}`) ?? Math.min(enrolled, required + 2);
  const met = present >= required;
  const compliancePresent = LS.get(`equb_draw_compliance_${drawId}`) ?? (draw?.status === 'COMPLETED' || state.role === 'COMPLIANCE_OFFICER');
  return { draw, enrolled, required, present, met, equb, compliancePresent };
}

function renderDrawQuorumPanel(drawId) {
  const q = getDrawQuorumState(drawId || 'd2');
  const proof = q.draw?.seed || LS.get(`equb_draw_proof_${drawId}`) || null;
  const pct = Math.min(100, Math.round((q.present / q.enrolled) * 100));
  const showCheckbox = ['SUPER_ADMIN', 'EQUB_MANAGER', 'COMPLIANCE_OFFICER', 'AUDITOR'].includes(state.role);
  return `
    <div class="card mb-16" id="drawQuorumPanel">
      <div class="card-header"><div class="card-title">Quorum & Draw Integrity</div>
        <span class="badge ${q.met ? 'badge-green' : 'badge-amber'}">${q.met ? 'QUORUM MET' : 'BELOW QUORUM'}</span></div>
      <div class="card-body">
        <div class="mb-12">
          <div class="flex justify-between text-sm mb-4"><span>Attendance</span><span class="font-bold">${q.present} / ${q.enrolled} (${q.required} required)</span></div>
          <div class="progress-bar"><div class="progress-fill ${q.met ? 'pf-green' : 'pf-gold'}" style="width:${pct}%"></div></div>
        </div>
        <div class="mb-12 p-8 rounded border ${q.compliancePresent ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-amber-950/20 border-amber-500/30'}" style="background-color: ${q.compliancePresent ? 'rgba(16,185,129,0.05)' : 'rgba(245,158,11,0.05)'}">
          <div class="flex items-center justify-between" style="display:flex; justify-content:space-between; align-items:center">
            <span class="text-xs font-semibold ${q.compliancePresent ? 'text-emerald-400' : 'text-amber-400'}" style="font-size:12px; font-weight:600; color: ${q.compliancePresent ? '#10B981' : '#F59E0B'}">
              ${q.compliancePresent ? '🛡️ Compliance Witness Verified' : '⚠️ Missing Compliance Witness'}
            </span>
            ${showCheckbox ? `
              <label class="flex items-center gap-4 text-xs cursor-pointer" style="display:inline-flex; align-items:center; gap:4px; font-size:11px; cursor:pointer; color:var(--text)">
                <input type="checkbox" id="complianceCheck" ${q.compliancePresent ? 'checked' : ''} onchange="toggleComplianceWitness('${drawId || 'd2'}', this.checked)">
                <span>Present</span>
              </label>
            ` : ''}
          </div>
          <div class="text-[10px] text-sub mt-4" style="font-size:10px; color:var(--sub); margin-top:4px">SOT-2 §4.9: Minimum of 1 Compliance Officer or Auditor required to authorize draw.</div>
        </div>
        ${proof ? `
          <div class="info-box success mb-8">
            <div class="info-box-title">🔐 Draw Proof Hash (SHA-256)</div>
            <div class="info-box-text" style="font-family:var(--font-mono);font-size:11px;word-break:break-all">${proof}</div>
            <button type="button" class="btn btn-sm btn-outline mt-8" onclick="navigator.clipboard?.writeText('${proof}');toast('Proof copied','success')">Copy Proof</button>
          </div>
        ` : `<div class="info-box info"><div class="info-box-text">Proof hash generated when draw executes (crypto.randomInt + signed seed).</div></div>`}
        ${['SUPER_ADMIN','EQUB_MANAGER'].includes(state.role) ? `
          <button type="button" class="btn btn-sm btn-teal" onclick="simulateQuorumCheckin('${drawId || 'd2'}')">+ Simulate Check-in</button>
        ` : ''}
      </div>
    </div>`;
}

function toggleComplianceWitness(drawId, isChecked) {
  LS.set(`equb_draw_compliance_${drawId}`, isChecked);
  if (typeof toast === 'function') {
    toast(isChecked ? 'Compliance witness registered' : 'Compliance witness removed', isChecked ? 'success' : 'warning');
  }
  bindDrawQuorumPanels();
  const drawerPanel = document.getElementById('drawQuorumPanel');
  if (drawerPanel && drawerPanel.parentElement) {
    drawerPanel.parentElement.innerHTML = renderDrawQuorumPanel(drawId);
  }
}

function bindDrawQuorumPanels() {
  const el = document.getElementById('drawQuorumSlot');
  if (!el) return;
  const active = scopeDraws(state.data.draws()).find(d => d.status === 'SCHEDULED' || d.status === 'UPCOMING') || state.data.draws()[0];
  if (active) el.innerHTML = renderDrawQuorumPanel(active.id);
}

function simulateQuorumCheckin(drawId) {
  const key = `equb_draw_quorum_${drawId}`;
  const cur = LS.get(key) ?? getDrawQuorumState(drawId).present;
  LS.set(key, cur + 1);
  toast('Witness checked in (+1)', 'success');
  bindDrawQuorumPanels();
  const drawerPanel = document.getElementById('drawQuorumPanel');
  if (drawerPanel && drawerPanel.parentElement) {
    drawerPanel.parentElement.innerHTML = renderDrawQuorumPanel(drawId);
  }
}

function openDrawQuorumDrawer(drawId) {
  const q = getDrawQuorumState(drawId);
  openDrawer(`Draw — ${q.draw?.equb || drawId}`, renderDrawQuorumPanel(drawId) + `
    <div class="mt-16">${q.draw ? `<p class="text-sm"><strong>Cycle ${q.draw.cycle}</strong> · ${q.draw.status} · ${formatETB(q.draw.amount)}</p>` : ''}</div>
  `);
}

function publishDrawProof(drawId, winner) {
  const seed = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0')).join('');
  const proof = `sha256:${seed}`;
  LS.set(`equb_draw_proof_${drawId}`, proof);
  const draws = state.data.draws().map(d => d.id === drawId ? { ...d, seed: proof, winner, status: 'COMPLETED', witnesses: getDrawQuorumState(drawId).present } : d);
  LS.set('equb_draws', draws);
  return proof;
}

// ── Payment checkout stepper (§13.3)
function showPaymentCheckoutStepper() {
  const me = getCurrentMemberRecord();
  const equbs = scopeEqubs(state.data.equbs()).filter(e => e.status === 'ACTIVE').slice(0, 3);
  const defaultEqub = equbs[0];
  openWizard('Pay Contribution', [
    { title: 'Contribution Details', body: `
      <div class="form-group"><label class="form-label">Equb Group *</label>
        <select class="form-select" id="payEqub">${equbs.map(e => `<option value="${e.id}" data-amount="${e.min_contribution}">${e.name} — Cycle ${e.current_cycle + 1}</option>`).join('')}</select></div>
      <div class="form-group"><label class="form-label">Amount (ETB)</label>
        <input class="form-input" id="payAmount" type="number" value="${defaultEqub?.min_contribution || 2000}" readonly></div>
      <div class="info-box warn"><div class="info-box-text">Late payments incur 1% daily penalty after deadline (18:00 EAT).</div></div>`,
      validate: () => validateRequired(['payEqub']) },
    { title: 'Payment Channel', body: `
      <div class="form-group"><label class="form-label">Select Channel *</label>
        <select class="form-select" id="payChannel">
          <option value="BOA">Bank of Abyssinia — redirect to secure checkout</option>
          <option value="TELEBIRR">Telebirr — mobile wallet</option>
          <option value="CBE">CBE Birr</option>
        </select></div>
      <div id="payQrPreview" class="kyc-doc-preview mb-8">QR will display after channel confirm</div>` },
    { title: 'Authorize Payment', body: `
      <div class="info-box info mb-16"><div class="info-box-title">Redirecting to gateway…</div>
        <div class="info-box-text">Simulated secure redirect (production: BoA / Telebirr hosted page).</div></div>
      <div class="progress-bar mb-8"><div class="progress-fill pf-teal" id="payProgress" style="width:30%"></div></div>
      <p class="text-xs text-sub" id="payStatusText">Initiating payment session…</p>`,
      validate: () => true },
  ], () => {
    const channel = document.getElementById('payChannel')?.value || 'BOA';
    const amount = document.getElementById('payAmount')?.value || '2000';
    const ref = `${channel}-${Date.now().toString(36).toUpperCase()}`;
    const txs = state.data.transactions();
    txs.unshift({
      id: 't' + Date.now(), member: me?.name_en || 'Member', equb: document.getElementById('payEqub')?.selectedOptions[0]?.text?.split(' — ')[0] || 'Equb',
      amount: Number(amount), type: 'CONTRIBUTION', status: 'COMPLETED', date: new Date().toISOString().split('T')[0],
      channel: channel === 'BOA' ? 'Bank of Abyssinia' : channel === 'TELEBIRR' ? 'Telebirr' : 'CBE Birr', ref, cycle: 9,
    });
    LS.set('equb_transactions', txs);
    addAudit('MEMBER', 'PAYMENT_COMPLETED', 'Transaction', `ETB ${amount} via ${channel} ref ${ref}`);
    showPaymentReceiptModal(ref, amount, channel);
    showPage('my_contributions');
  });
  setTimeout(() => animatePaymentRedirect(), 400);
}

function animatePaymentRedirect() {
  const bar = document.getElementById('payProgress');
  const txt = document.getElementById('payStatusText');
  if (!bar) return;
  let w = 30;
  const iv = setInterval(() => {
    w += 20;
    bar.style.width = w + '%';
    if (txt) txt.textContent = w < 70 ? 'Awaiting gateway…' : w < 100 ? 'Confirming with bank…' : 'Payment authorized';
    if (w >= 100) clearInterval(iv);
  }, 500);
}

function showPaymentReceiptModal(ref, amount, channel) {
  openModal('Payment Receipt', `
    <div class="info-box success mb-16">
      <div class="info-box-title">✅ Payment Successful</div>
      <div class="info-box-text">ETB ${Number(amount).toLocaleString()} · ${channel}</div></div>
    <div style="display:grid;gap:8px;font-size:13px">
      <div class="flex justify-between"><span class="text-sub">Reference</span><span class="font-bold" style="font-family:var(--font-mono)">${ref}</span></div>
      <div class="flex justify-between"><span class="text-sub">Status</span><span class="badge badge-green">SETTLED</span></div>
      <div class="flex justify-between"><span class="text-sub">Webhook</span><span class="text-sm">PAYMENT.SETTLED received</span></div>
    </div>
  `, `<button class="btn btn-outline" onclick="closeModal()">Close</button>
    <button class="btn btn-primary" onclick="closeModal();showPage('my_contributions')">View History</button>`);
}

// ── Mobile responsive tables
function applyResponsiveTableCards() {
  const mobile = window.innerWidth <= 768;
  document.querySelectorAll('.table-wrap table').forEach(table => {
    if (mobile) {
      table.classList.add('responsive-cards');
      const headers = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
      table.querySelectorAll('tbody tr').forEach(tr => {
        [...tr.querySelectorAll('td')].forEach((td, i) => {
          if (headers[i]) td.setAttribute('data-label', headers[i]);
        });
      });
    } else {
      table.classList.remove('responsive-cards');
      table.querySelectorAll('tbody td').forEach(td => td.removeAttribute('data-label'));
    }
  });
}

// ── Auditor read-only enforcement
function enforceReadOnlyUI() {
  if (!isReadOnlyRole()) return;
  document.querySelectorAll('.btn-primary, .btn-teal, .btn-red, .btn-gold').forEach(btn => {
    const label = (btn.textContent || '').toLowerCase();
    if (label.includes('export') || label.includes('close') || label.includes('view') || label.includes('replay')) return;
    if (label.includes('approve') || label.includes('create') || label.includes('save') || label.includes('suspend') || label.includes('reject') || label.includes('pay') || label.includes('sign') || label.includes('schedule') || label.includes('start') || label.includes('terminate')) {
      btn.disabled = true;
      btn.classList.add('btn-outline');
      btn.title = 'Auditor — read-only access';
    }
  });
}

// ── Disbursement transfer status
function renderDisbursementQueueEnhanced() {
  const list = getPendingDisbursements();
  return list.map(d => {
    const approved = d.ceo && d.cfo;
    const status = d.transferStatus || (approved ? 'QUEUED' : 'PENDING_APPROVAL');
    return `
    <div class="card mb-8" style="border:1px solid var(--border);border-radius:10px;padding:12px" data-disburse-card="${d.id}">
      <div class="flex justify-between flex-wrap gap-8">
        <div><div class="font-bold">${d.label}</div>
        <div class="text-green font-bold">ETB ${Number(d.amount).toLocaleString()}</div></div>
        <span class="badge ${status === 'SETTLED' ? 'badge-green' : status === 'FAILED' ? 'badge-red' : status === 'TRANSFERRING' ? 'badge-teal' : 'badge-amber'}">${status.replace(/_/g, ' ')}</span>
      </div>
      <div class="flex gap-8 flex-wrap mt-8">
        ${!approved && state.role !== 'AUDITOR' ? `
          <button type="button" class="btn btn-sm ${d.ceo ? 'btn-teal' : 'btn-outline'}" data-disburse-id="${d.id}" data-disburse-action="ceo">${d.ceo ? '✓ ' : ''}CEO Sign</button>
          <button type="button" class="btn btn-sm ${d.cfo ? 'btn-teal' : 'btn-outline'}" data-disburse-id="${d.id}" data-disburse-action="cfo">${d.cfo ? '✓ ' : ''}CFO Sign</button>
        ` : ''}
        ${status === 'FAILED' && state.role === 'ACCOUNTANT' ? `<button type="button" class="btn btn-sm btn-red" onclick="retryDisbursement('${d.id}')">Retry Transfer</button>` : ''}
        ${status === 'QUEUED' && state.role === 'ACCOUNTANT' ? `<button type="button" class="btn btn-sm btn-teal" onclick="executeDisbursementTransfer('${d.id}')">Execute Transfer</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

function executeDisbursementTransfer(id) {
  const list = getPendingDisbursements().map(d => d.id === id ? { ...d, transferStatus: 'TRANSFERRING' } : d);
  LS.set('equb_pending_disbursements', list);
  toast('Bank transfer initiated…', 'info');
  setTimeout(() => {
    const done = getPendingDisbursements().map(d => d.id === id ? { ...d, transferStatus: 'SETTLED' } : d);
    LS.set('equb_pending_disbursements', done);
    addAudit('ACCOUNTANT', 'DISBURSEMENT_SETTLED', 'Transaction', `Transfer settled ${id}`);
    toast('Transfer settled successfully', 'success');
    showPage(state.currentPage);
  }, 2000);
}

function retryDisbursement(id) {
  const list = getPendingDisbursements().map(d => d.id === id ? { ...d, transferStatus: 'QUEUED', transferError: null } : d);
  LS.set('equb_pending_disbursements', list);
  toast('Transfer re-queued', 'info');
  showPage(state.currentPage);
}

// Override disbursement queue renderer (defined in 06-frontend-complete.js)
window.renderDisbursementQueue = renderDisbursementQueueEnhanced;
