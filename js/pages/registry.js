// Auto-assembled pageRenderers registry
const pageRenderers = {
dashboard: () => {
  if (state.role === 'GUEST') return pageRenderers.guest_home();
  if (state.role === 'MEMBER') return renderMemberDashboard();
  if (state.role === 'ACCOUNTANT') return renderFinanceDashboard();
  if (state.role === 'COMPLIANCE_OFFICER') return renderComplianceDashboard();
  if (state.role === 'AUDITOR') return renderAuditDashboard();
  if (state.role === 'CSO') return renderCSODashboard();
  if (state.role === 'BRANCH_ADMIN') {
    const scopeBanner = ROLES.BRANCH_ADMIN?.branch
      ? `<div class="info-box info mb-16"><div class="info-box-text">Scoped to branch: <strong>${ROLES.BRANCH_ADMIN.branch}</strong> — cross-branch data hidden (ABAC).</div></div>`
      : '';
    return scopeBanner + renderBranchDashboard();
  }
  if (state.role === 'SYSTEM_ADMIN') return renderSystemAdminDashboard();
  return renderAdminDashboard();
},
guest_home: () => `
  ${i18nPageHeader('guest_home', `<button class="btn btn-primary" onclick="Site.showLogin()">${t('common.signIn')}</button>`)}
  <div class="guest-hero card mb-16"><div class="card-body">
    <h1>Modern Equb. Mobile-first. Enterprise-grade.</h1>
    <p class="text-sub mb-16">Join rotating savings groups with live video draws, KYC compliance, and Bank of Abyssinia integration.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
      <button class="btn btn-teal" onclick="showGuestRegistrationWizard()">${t('landing.register')}</button>
      <button class="btn btn-outline" onclick="toast('Contact support@lakeviewequb.com','info')">${t('landing.contactSupport')}</button>
    </div>
  </div></div>
  <div class="stats-grid">
    <div class="stat-card navy"><div class="stat-icon navy">👥</div><div class="stat-val">50+</div><div class="stat-label">Active Members</div></div>
    <div class="stat-card teal"><div class="stat-icon teal">⚡</div><div class="stat-val">4</div><div class="stat-label">Live Equb Groups</div></div>
    <div class="stat-card green"><div class="stat-icon green">🏦</div><div class="stat-val">BoA</div><div class="stat-label">Banking Partner</div></div>
    <div class="stat-card gold"><div class="stat-icon gold">📱</div><div class="stat-val">90%+</div><div class="stat-label">Mobile Users</div></div>
  </div>
  <div class="info-box info"><div class="info-box-title">Guest access</div><div class="info-box-text">You can browse public information only. Sign in with a role or register to participate in Equb cycles.</div></div>
`,
equbs: () => {
  const equbs = typeof scopeEqubs === 'function' ? scopeEqubs(state.data.equbs()) : filterByBranchScope(state.data.equbs());
  const canEdit = ['SUPER_ADMIN','EQUB_MANAGER','BRANCH_ADMIN'].includes(state.role);
  return `
    ${i18nPageHeader('equbs', canEdit ? `<button class="btn btn-primary" onclick="showCreateEqubModal()">+ ${t('actions.createEqub')}</button>` : '')}
    <div class="tabs">
      <button class="tab-btn active" onclick="filterEqubs(this,'all')">All Groups</button>
      <button class="tab-btn" onclick="filterEqubs(this,'ACTIVE')">Active</button>
      <button class="tab-btn" onclick="filterEqubs(this,'OPEN_FOR_ENROLLMENT')">Enrollment Open</button>
      <button class="tab-btn" onclick="filterEqubs(this,'COMPLETED')">Completed</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px" id="equbGrid">
      ${equbs.map(e => `
        <div class="equb-card" onclick="showEqubDetail('${e.id}')">
          <div class="ec-header">
            <div>
              <div class="ec-name">${e.name}</div>
              <div class="ec-meta">${e.code} · ${e.branch}</div>
            </div>
            <span class="badge ${e.status==='ACTIVE'?'badge-green':e.status==='OPEN_FOR_ENROLLMENT'?'badge-teal':e.status==='COMPLETED'?'badge-gray':'badge-amber'}">${e.status.replace('_',' ')}</span>
          </div>
          <div class="progress-bar mb-8">
            <div class="progress-fill pf-teal" style="width:${Math.round(e.current_cycle/e.total_cycles*100)}%"></div>
          </div>
          <div class="text-xs text-sub mb-16">Cycle ${e.current_cycle} of ${e.total_cycles}</div>
          <div class="ec-stats">
            <div class="ec-stat"><div class="ec-stat-val">${e.members_enrolled}</div><div class="ec-stat-label">Members</div></div>
            <div class="ec-stat"><div class="ec-stat-val">${(e.min_contribution/1000).toFixed(0)}K</div><div class="ec-stat-label">Min ETB</div></div>
            <div class="ec-stat"><div class="ec-stat-val">${e.collection_rate}%</div><div class="ec-stat-label">Collected</div></div>
          </div>
          <div class="separator"></div>
          <div class="flex items-center gap-8">
            <span class="badge badge-navy">${e.type}</span>
            ${e.bidding_enabled?'<span class="badge badge-gold">SELEME</span>':''}
            <span class="text-xs text-sub" style="margin-left:auto">${e.draw_method.replace('_',' ')}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
},
members: () => {
  const members = typeof scopeMembers === 'function' ? scopeMembers(state.data.members()) : filterByBranchScope(state.data.members());
  const canEdit = ['SUPER_ADMIN','EQUB_MANAGER','BRANCH_ADMIN','COMPLIANCE_OFFICER'].includes(state.role);
  if (!state.pagination) state.pagination = { limit: 10, page: 1 };
  if (state.prevPageForPag !== 'members') {
    state.pagination.page = 1;
    state.prevPageForPag = 'members';
  }
  const total = members.length;
  const limit = state.pagination.limit || 10;
  const page = state.pagination.page || 1;
  const startIdx = (page - 1) * limit;
  const endIdx = Math.min(total, startIdx + limit);
  const pageItems = members.slice(startIdx, endIdx);
  return `
    ${i18nPageHeader('members', canEdit ? `<button class="btn btn-primary" onclick="showAddMemberModal()">+ ${t('actions.addMember')}</button>` : '', { count: total })}
    <div class="card mb-16">
      <div class="card-body" style="padding:12px 16px">
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <div style="flex:1;min-width:200px"><input class="form-input" placeholder="Search by name, code, phone…" oninput="filterMembersTable(this.value)" style="padding:8px 12px"></div>
          <select class="form-select" onchange="filterMembersStatus(this.value)" style="width:auto;padding:8px 12px">
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING_KYC">Pending KYC</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
          <select class="form-select" style="width:auto;padding:8px 12px">
            <option>All Branches</option>
            <option>Bishoftu</option>
            <option>Dessie</option>
          </select>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table id="membersTable">
          <thead><tr>
            <th>Member</th><th>Code</th><th>Phone</th><th>Branch</th>
            <th>KYC</th><th>Status</th><th>Credit</th>
            ${canEdit?'<th>Actions</th>':''}
          </tr></thead>
          <tbody>
            ${pageItems.map(m => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="mc-avatar" style="width:34px;height:34px;font-size:12px">${m.name_en.split(' ').map(n=>n[0]).join('')}</div>
                    <div><div class="td-bold">${m.name_en}</div><div class="text-xs text-sub">${m.name_am||''}</div></div>
                  </div>
                </td>
                <td class="text-sub">${m.code}</td>
                <td>${m.phone}</td>
                <td>${m.branch}</td>
                <td><span class="badge ${m.kyc==='APPROVED'?'badge-green':m.kyc==='UNDER_REVIEW'?'badge-amber':m.kyc==='KYC_REJECTED'?'badge-red':'badge-gray'}">${m.kyc}</span></td>
                <td><span class="badge ${m.status==='ACTIVE'?'badge-green':m.status==='PENDING_KYC'?'badge-amber':m.status==='SUSPENDED'?'badge-red':'badge-gray'}">${m.status.replace('_',' ')}</span></td>
                <td>
                  <div style="display:flex;align-items:center;gap:6px">
                    <div class="progress-bar" style="width:60px"><div class="progress-fill pf-green" style="width:${m.credit_score}%"></div></div>
                    <span class="text-xs">${m.credit_score}</span>
                  </div>
                </td>
                ${canEdit ? `<td>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-sm btn-outline" onclick="showMemberDetail('${m.id}')">View</button>
                    ${state.role==='SUPER_ADMIN'?`<button class="btn btn-sm ${m.status==='SUSPENDED'?'btn-teal':'btn-red'}" onclick="toggleMemberStatus('${m.id}')">${m.status==='SUSPENDED'?'Unsuspend':'Suspend'}</button>`:''}
                  </div>
                </td>` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ${renderPaginationControls(total)}
    </div>
  `;
},
kyc: () => {
  const queue = state.data.kyc();
  return `
    ${i18nPageHeader('kyc', '', { count: queue.length })}
    <div class="grid-2">
      <div>
        <div class="info-box warn mb-16">
          <div class="info-box-title">⚠️ Review SLA</div>
          <div class="info-box-text">KYC applications must be reviewed within 48 hours of submission. 2 applications are approaching SLA deadline.</div>
        </div>
        ${!queue.length ? emptyState('🔍','KYC queue clear','No applications pending review.') : queue.map(k => `
          <div class="card mb-16">
            <div class="card-header">
              <div>
                <div class="card-title">${k.member}</div>
                <div class="text-xs text-sub">Submitted: ${k.submitted}</div>
              </div>
              <span class="badge ${k.status==='UNDER_REVIEW'?'badge-amber':k.status==='REQUIRES_INFO'?'badge-red':'badge-green'}">${k.status.replace('_',' ')}</span>
            </div>
            <div class="card-body">
              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:14px">
                <div class="kyc-doc-preview" onclick="viewKycDoc('${k.member}', '${k.doc_id}', '${k.doc_id_data || ''}')" style="cursor:pointer; transition:border-color 0.2s;" title="Click to view document">📄<div class="text-xs mt-4" style="text-overflow:ellipsis; overflow:hidden; white-space:nowrap">${k.doc_id}</div></div>
                <div class="kyc-doc-preview" onclick="viewKycDoc('${k.member}', '${k.doc_address}', '${k.doc_address_data || ''}')" style="cursor:pointer; transition:border-color 0.2s;" title="Click to view document">📄<div class="text-xs mt-4" style="text-overflow:ellipsis; overflow:hidden; white-space:nowrap">${k.doc_address}</div></div>
                <div class="kyc-doc-preview" onclick="viewKycDoc('${k.member}', '${k.doc_bank}', '${k.doc_bank_data || ''}')" style="cursor:pointer; transition:border-color 0.2s;" title="Click to view document">📄<div class="text-xs mt-4" style="text-overflow:ellipsis; overflow:hidden; white-space:nowrap">${k.doc_bank}</div></div>
              </div>
              <div class="flex items-center gap-8 mb-16">
                <span class="text-xs text-sub">Risk Level:</span>
                <span class="badge ${k.risk==='LOW'?'badge-green':k.risk==='MEDIUM'?'badge-amber':'badge-red'}">${k.risk} RISK</span>
              </div>
              ${state.role !== 'AUDITOR' ? `
              <div class="kyc-actions">
                <button class="btn btn-teal btn-sm" onclick="approveKyc('${k.id}')">✓ Approve</button>
                <button class="btn btn-outline btn-sm" onclick="requestKycInfo('${k.id}')">Request Info</button>
                <button class="btn btn-red btn-sm" onclick="rejectKyc('${k.id}')">✕ Reject</button>
              </div>
              ` : `<div class="info-box info"><div class="info-box-text">Auditor — Read Only Access</div></div>`}
            </div>
          </div>
        `).join('')}
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">KYC Statistics</div></div>
          <div class="card-body">
            <div class="stats-grid" style="grid-template-columns:1fr 1fr">
              <div class="stat-card teal"><div class="stat-icon teal">✅</div><div class="stat-val">47</div><div class="stat-label">Approved (MTD)</div></div>
              <div class="stat-card red"><div class="stat-icon red">❌</div><div class="stat-val">3</div><div class="stat-label">Rejected (MTD)</div></div>
              <div class="stat-card gold"><div class="stat-icon gold">⏳</div><div class="stat-val">${queue.length}</div><div class="stat-label">Pending Review</div></div>
              <div class="stat-card navy"><div class="stat-icon navy">⚡</div><div class="stat-val">18h</div><div class="stat-label">Avg Review Time</div></div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">AML Alerts</div></div>
          <div class="card-body">
            <div class="info-box warn mb-8"><div class="info-box-title">🚨 Unusual Pattern Detected</div><div class="info-box-text">Member LV-2024-00006 shows irregular payment timing. Review recommended.</div></div>
            <div class="info-box success"><div class="info-box-title">✅ Screening Clear</div><div class="info-box-text">All new applicants passed PEP/Sanctions screening this week.</div></div>
          </div>
        </div>
      </div>
    </div>
  `;
},
transactions: () => {
  const txs = typeof scopeTransactions === 'function' ? scopeTransactions(state.data.transactions()) : state.data.transactions();
  if (!state.pagination) state.pagination = { limit: 10, page: 1 };
  if (state.prevPageForPag !== 'transactions') {
    state.pagination.page = 1;
    state.prevPageForPag = 'transactions';
  }
  const total = txs.length;
  const limit = state.pagination.limit || 10;
  const page = state.pagination.page || 1;
  const startIdx = (page - 1) * limit;
  const endIdx = Math.min(total, startIdx + limit);
  const pageItems = txs.slice(startIdx, endIdx);
  return `
    ${i18nPageHeader('transactions', `<div style="display:flex;gap:8px">
        <button class="btn btn-outline" onclick="exportTableCSV('transactionsTable','lakeview_transactions.csv')">${t('common.export')} CSV</button>
        ${state.role==='ACCOUNTANT'?`<button class="btn btn-primary" onclick="showManualPaymentModal()">${t('actions.recordPayment')}</button>`:''}
      </div>`)}
    <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
      <div class="stat-card teal"><div class="stat-icon teal">💳</div><div class="stat-val">ETB 124K</div><div class="stat-label">Collected MTD</div></div>
      <div class="stat-card green"><div class="stat-icon green">💸</div><div class="stat-val">ETB 36K</div><div class="stat-label">Disbursed MTD</div></div>
      <div class="stat-card gold"><div class="stat-icon gold">⏳</div><div class="stat-val">3</div><div class="stat-label">Pending</div></div>
      <div class="stat-card navy"><div class="stat-icon navy">💰</div><div class="stat-val">ETB 2.4K</div><div class="stat-label">Penalties MTD</div></div>
    </div>
    <div class="card">
      <div class="card-header">
        <div class="card-title">Transaction Ledger</div>
        <div style="display:flex;gap:8px">
          <select class="form-select" style="width:auto;padding:6px 10px;font-size:12px">
            <option>All Types</option><option>Contributions</option><option>Payouts</option><option>Penalties</option>
          </select>
          <select class="form-select" style="width:auto;padding:6px 10px;font-size:12px">
            <option>All Status</option><option>Completed</option><option>Pending</option>
          </select>
        </div>
      </div>
      <div class="table-wrap">
        <table id="transactionsTable">
          <thead><tr><th>Date</th><th>Member</th><th>Equb</th><th>Type</th><th>Amount (ETB)</th><th>Channel</th><th>Reference</th><th>Status</th>${state.role==='ACCOUNTANT'?'<th>Actions</th>':''}</tr></thead>
          <tbody>
            ${pageItems.map(t => `
              <tr>
                <td class="text-sub">${t.date||'—'}</td>
                <td class="td-bold">${t.member}</td>
                <td class="text-sub">${t.equb||'—'}</td>
                <td><span class="badge ${t.type==='CONTRIBUTION'?'badge-teal':t.type==='PAYOUT'?'badge-green':t.type==='PENALTY'?'badge-red':'badge-navy'}">${t.type}</span></td>
                <td class="td-bold ${t.type==='PAYOUT'?'text-green':''}">${t.type==='PAYOUT'?'+':''}${Number(t.amount).toLocaleString()}</td>
                <td class="text-sub">${t.channel||'—'}</td>
                <td class="text-xs">${t.ref||'—'}</td>
                <td><span class="badge ${t.status==='COMPLETED'?'badge-green':'badge-amber'}">${t.status}</span></td>
                ${state.role==='ACCOUNTANT'?`<td>${t.status==='PENDING'?`<button class="btn btn-sm btn-teal" onclick="approveTransaction('${t.id}')">Approve</button>`:'<span class="text-xs text-sub">—</span>'}</td>`:''}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ${renderPaginationControls(total)}
    </div>
  `;
},
finance: () => `
  ${i18nPageHeader('finance', `<button class="btn btn-outline">${t('common.export')} ${t('nav.reports')}</button>`)}
  <div class="stats-grid">
    <div class="stat-card navy"><div class="stat-icon navy">🏦</div><div class="stat-val">ETB 524K</div><div class="stat-label">Total Pool Balance</div><div class="stat-delta up">↑ 8.2% vs last month</div></div>
    <div class="stat-card teal"><div class="stat-icon teal">💰</div><div class="stat-val">ETB 47.2K</div><div class="stat-label">Platform Revenue MTD</div><div class="stat-delta up">↑ 12% vs last month</div></div>
    <div class="stat-card green"><div class="stat-icon green">✅</div><div class="stat-val">98.7%</div><div class="stat-label">Collection Rate</div><div class="stat-delta up">↑ 0.3%</div></div>
    <div class="stat-card gold"><div class="stat-icon gold">⚠️</div><div class="stat-val">ETB 4.8K</div><div class="stat-label">Outstanding Penalties</div><div class="stat-delta down">↑ 2 new cases</div></div>
  </div>
  ${['SUPER_ADMIN','ACCOUNTANT'].includes(state.role) ? `
  <div class="card mb-16">
    <div class="card-header"><div class="card-title">Pending Disbursements — Dual Sign-off</div></div>
    <div class="card-body">
      <div class="info-box warn mb-12"><div class="info-box-text">CEO + CFO signatures required before payout (§3.6).</div></div>
      ${renderDisbursementQueue()}
    </div>
  </div>` : ''}
  <div class="grid-2">
    <div class="card">
      <div class="card-header"><div class="card-title">Revenue Breakdown</div></div>
      <div class="card-body">
        ${[
          {label:'Registration Fees',amount:'ETB 4,000',pct:8,color:'pf-teal'},
          {label:'Service Charges (2%)',amount:'ETB 34,200',pct:73,color:'pf-green'},
          {label:'Late Payment Penalties',amount:'ETB 6,800',pct:14,color:'pf-gold'},
          {label:'Bid Discount (Lakeview Share)',amount:'ETB 2,200',pct:5,color:'pf-teal'},
        ].map(r=>`
          <div class="mb-16">
            <div class="flex justify-between mb-4">
              <span class="text-sm text-navy font-bold">${r.label}</span>
              <span class="text-sm font-bold text-teal">${r.amount}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill ${r.color}" style="width:${r.pct}%"></div></div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Ledger Accounts</div></div>
      <div class="card-body">
        <table id="ledgerTable">
          <thead><tr><th>Ledger</th><th>Balance (ETB)</th><th>Last Updated</th></tr></thead>
          <tbody>
            ${[
              {name:'Equb Pool — EQ-2024-001',bal:'36,000',date:'Today'},
              {name:'Equb Pool — EQ-2024-002',bal:'75,000',date:'Mar 1'},
              {name:'Platform Revenue',bal:'47,200',date:'Today'},
              {name:'Capital Reserve',bal:'18,700',date:'Mar 9'},
              {name:'Penalty Ledger',bal:'4,800',date:'Mar 8'},
            ].map(l=>`<tr><td class="td-bold">${l.name}</td><td class="text-green font-bold">${l.bal}</td><td class="text-sub text-xs">${l.date}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>
`,
reconciliation: () => `
  ${i18nPageHeader('reconciliation', state.role==='ACCOUNTANT'?`<button class="btn btn-primary" onclick="runReconciliation()">${t('actions.runReconciliation')}</button>`:'')}
  <div class="info-box success mb-16">
    <div class="info-box-title">✅ Last Run: March 9, 2024 — 02:15 EAT</div>
    <div class="info-box-text">47 transactions matched · 0 exceptions · Locked by Finance Officer</div>
  </div>
  <div class="grid-2">
    <div class="card">
      <div class="card-header"><div class="card-title">Reconciliation Status</div></div>
      <div class="card-body">
        ${[
          {label:'Bank Transactions',count:47,status:'MATCHED',color:'badge-green'},
          {label:'Platform Ledger Entries',count:47,status:'MATCHED',color:'badge-green'},
          {label:'Unmatched (Bank only)',count:0,status:'CLEAR',color:'badge-gray'},
          {label:'Unmatched (Platform only)',count:0,status:'CLEAR',color:'badge-gray'},
          {label:'Exceptions Raised',count:0,status:'NONE',color:'badge-gray'},
        ].map(r=>`
          <div class="flex justify-between items-center mb-12">
            <span class="text-sm">${r.label}</span>
            <div style="display:flex;gap:8px;align-items:center">
              <span class="font-bold text-navy">${r.count}</span>
              <span class="badge ${r.color}">${r.status}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">Reconciliation History</div></div>
      <div class="card-body">
        <div class="timeline">
          ${[
            {date:'Mar 9',status:'✅',text:'47/47 matched — No exceptions',color:'green'},
            {date:'Mar 8',status:'✅',text:'43/43 matched — No exceptions',color:'green'},
            {date:'Mar 7',status:'⚠️',text:'39/40 matched — 1 exception resolved',color:'gold'},
            {date:'Mar 6',status:'✅',text:'37/37 matched — No exceptions',color:'green'},
            {date:'Mar 5',status:'✅',text:'42/42 matched — No exceptions',color:'green'},
          ].map(h=>`
            <div class="timeline-item">
              <div class="timeline-dot ${h.color}"></div>
              <div class="timeline-time">${h.date}, 2024</div>
              <div class="timeline-text">${h.status} ${h.text}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  </div>
  <div class="card mt-16">
    <div class="card-header"><div class="card-title">Exception Queue</div></div>
    <div class="card-body" id="reconExceptionList"></div>
  </div>
`,
draws: () => {
  const draws = typeof scopeDraws === 'function' ? scopeDraws(state.data.draws()) : state.data.draws();
  const canManage = ['SUPER_ADMIN','EQUB_MANAGER'].includes(state.role) && canWritePage('draws');
  const scopeNote = state.role === 'EQUB_MANAGER' ? `<div class="info-box info mb-16"><div class="info-box-text">Showing draws for your assigned equb groups only (ABAC).</div></div>` : '';
  return `
    ${i18nPageHeader('draws', canManage?`<button class="btn btn-primary" onclick="showScheduleDrawModal()">${t('actions.scheduleDraw')}</button>`:'')}
    ${scopeNote}
    <div id="drawQuorumSlot"></div>
    <div class="grid-2-1">
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Draw Schedule</div></div>
          <div class="table-wrap">
            <table id="drawsTable" class="responsive-cards-ready">
              <thead><tr><th>Date</th><th>Equb</th><th>Cycle</th><th>Method</th><th>Pool (ETB)</th><th>Status</th><th>Winner</th><th>Actions</th></tr></thead>
              <tbody>
                ${draws.map(d=>`
                  <tr>
                    <td class="text-sub">${d.date}</td>
                    <td class="td-bold">${d.equb}</td>
                    <td class="text-sm">Cycle ${d.cycle}</td>
                    <td><span class="badge badge-navy">${d.method.replace('_',' ')}</span></td>
                    <td class="text-green font-bold">${Number(d.amount).toLocaleString()}</td>
                    <td><span class="badge ${d.status==='COMPLETED'?'badge-green':d.status==='SCHEDULED'?'badge-teal':'badge-amber'}">${d.status}</span></td>
                    <td class="td-bold">${d.winner||'—'}</td>
                    ${canManage?`<td>${d.status==='SCHEDULED'?`<button class="btn btn-sm btn-gold" onclick="startDrawSession('${d.id}')">▶ Start</button>`:d.status==='COMPLETED'?`<button class="btn btn-sm btn-outline" onclick="viewDrawRecording('${d.id}')">🎥 Replay</button>`:'<span class="text-xs text-sub">—</span>'}</td>`:`<td><button class="btn btn-sm btn-outline" onclick="openDrawQuorumDrawer('${d.id}')">Details</button></td>`}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Next Draw</div></div>
          <div class="card-body" style="text-align:center">
            <div class="text-xs text-sub mb-8">DESSIE MONTHLY CORPORATE</div>
            <div style="font-family:var(--font-head);font-size:32px;font-weight:800;color:var(--navy);margin-bottom:4px">April 1</div>
            <div class="text-sub text-sm mb-16">2024 · 3:00 PM EAT</div>
            <div style="background:rgba(200,152,12,.08);border-radius:10px;padding:16px;margin-bottom:16px">
              <div class="text-xs text-sub">PRIZE POOL</div>
              <div style="font-family:var(--font-head);font-size:28px;font-weight:800;color:var(--gold)">ETB 75,000</div>
            </div>
            <div class="badge badge-gold mb-16" style="font-size:12px">BIDDING (SELEME) METHOD</div>
            <div class="text-xs text-sub">15 eligible members · ${state.data.bids().length} bids submitted</div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Witnesses & Proof</div></div>
          <div class="card-body">
            <div class="info-box info mb-8"><div class="info-box-title">🔐 Cryptographic Proof</div><div class="info-box-text">Draws use crypto.randomInt() with SHA-256 signed seeds. Members can verify proof after execution.</div></div>
            ${draws.filter(d => d.seed).slice(0, 1).map(d => `
              <div class="text-xs" style="font-family:var(--font-mono);word-break:break-all;background:var(--slate);padding:8px;border-radius:8px">${d.seed}</div>
            `).join('') || '<p class="text-xs text-sub">Proof available after draw completes.</p>'}
          </div>
        </div>
      </div>
    </div>
  `;
},
video: () => {
  const isMember = state.role === 'MEMBER';
  return `
    ${i18nPageHeader('video', !isMember?`<button class="btn btn-primary" onclick="openVideoRoom()">🎥 ${t('actions.launchSession')}</button>`:'')}
    <div class="grid-2-1">
      <div>
        <div class="card mb-16">
          <div class="card-header">
            <div class="card-title">📺 Live Session Preview</div>
            <span class="badge badge-red" style="animation:pulse 1s infinite">● DEMO</span>
          </div>
          <div id="videoRoomArea">
            <div class="video-room" style="border-radius:0">
              <div style="text-align:center;color:rgba(255,255,255,.5)">
                <div style="font-size:48px;margin-bottom:12px">📹</div>
                <div style="font-family:var(--font-head);font-size:18px;color:#fff;margin-bottom:8px">No Active Session</div>
                <div style="font-size:13px;margin-bottom:20px">Next draw: April 1, 2024 — Dessie Monthly</div>
                <button class="btn btn-gold" onclick="openVideoRoom()">Join Demo Session</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Session Lifecycle (§4.3)</div></div>
          <div class="card-body" id="videoSessionControls"></div>
        </div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Session Info</div></div>
          <div class="card-body">
            <div class="flex justify-between mb-8"><span class="text-sm text-sub">Status</span><span class="badge badge-gray">${state.videoSession.phase.replace(/_/g,' ')}</span></div>
            <div class="flex justify-between mb-8"><span class="text-sm text-sub">Equb</span><span class="text-sm font-bold">Dessie Monthly</span></div>
            <div class="flex justify-between mb-8"><span class="text-sm text-sub">Cycle</span><span class="text-sm">3 of 15</span></div>
            <div class="flex justify-between mb-8"><span class="text-sm text-sub">Scheduled</span><span class="text-sm">Apr 1, 3:00 PM</span></div>
            <div class="flex justify-between mb-8"><span class="text-sm text-sub">Participants</span><span class="text-sm">15 expected</span></div>
            <div class="flex justify-between mb-16"><span class="text-sm text-sub">Quorum Required</span><span class="text-sm">8 (50%)</span></div>
            <button class="btn btn-teal" style="width:100%" onclick="openVideoRoom()">Join Session</button>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Recordings Archive</div></div>
          <div class="card-body">
            ${[
              {id:'d1',equb:'Bishoftu Weekly',cycle:8,date:'Mar 9',duration:'34m',size:'1.2GB'},
              {id:'d3',equb:'Bishoftu Weekly',cycle:7,date:'Mar 2',duration:'28m',size:'980MB'},
            ].map(r=>`
              <div class="flex items-center justify-between mb-12">
                <div>
                  <div class="text-sm font-bold">${r.equb} — Cycle ${r.cycle}</div>
                  <div class="text-xs text-sub">${r.date} · ${r.duration} · ${r.size}</div>
                </div>
                <button class="btn btn-sm btn-outline" onclick="toast('Loading recording…')">▶ Replay</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
},
bidding: () => {
  const bids = state.data.bids();
  const isMember = state.role === 'MEMBER';
  const sorted = [...bids].sort((a,b)=>b.discount_pct-a.discount_pct);
  return `
    ${i18nPageHeader('bidding')}
    <div class="grid-2">
      <div>
        <div class="info-box info mb-16">
          <div class="info-box-title">How Seleme Works</div>
          <div class="info-box-text">Members offer a discount on their prize pool to win the current cycle's payout early. Highest discount wins. The discount is split: 70% distributed among remaining unpaid members · 30% to Lakeview Capital.</div>
        </div>
        <div class="card mb-16">
          <div class="card-header">
            <div class="card-title">Current Bids — Dessie Monthly Cycle 3</div>
            <span class="badge badge-amber">DEADLINE: Mar 31</span>
          </div>
          <div class="card-body">
            <div style="display:flex;flex-direction:column;gap:10px">
              ${sorted.map((b,i)=>`
                <div class="bid-card ${i===0?'winner':''}">
                  <div class="flex justify-between items-center">
                    <div>
                      <div class="bid-amount">ETB ${Number(b.amount).toLocaleString()}</div>
                      <div class="bid-discount">${b.discount_pct}% discount offered</div>
                      <div class="bid-member">${b.member} · ${b.timestamp}</div>
                    </div>
                    ${i===0?`<div style="text-align:right"><div class="badge badge-gold">👑 LEADING</div><div class="text-xs text-sub mt-4">Highest discount</div></div>`:''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
      <div>
        ${isMember ? `
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">Submit Your Bid</div></div>
            <div class="card-body">
              <div class="form-group">
                <label class="form-label">Your Discount Offer (%)</label>
                <input type="number" class="form-input" id="bidDiscountInput" min="1" max="30" step="0.5" value="10" oninput="updateBidPreview()">
                <div class="form-hint">Current leading bid: 15.5% — You need > 15.5% to win</div>
              </div>
              <div class="info-box info mb-16" id="bidPreview">
                <div class="info-box-title">You would receive: ETB 42,250</div>
                <div class="info-box-text">Discount: ETB 7,750 · Member share: ETB 5,425 · Lakeview: ETB 2,325</div>
              </div>
              <button class="btn btn-gold" style="width:100%" onclick="submitBid()">Submit Sealed Bid</button>
            </div>
          </div>
        ` : `
          <div class="card mb-16">
            <div class="card-header"><div class="card-title">Bid Distribution Preview</div></div>
            <div class="card-body">
              <div class="form-group">
                <label class="form-label">Winning Discount (15.5%)</label>
                <div style="background:var(--slate);border-radius:8px;padding:16px">
                  <div class="flex justify-between mb-8"><span class="text-sm">Pool Amount</span><span class="font-bold">ETB 50,000</span></div>
                  <div class="flex justify-between mb-8"><span class="text-sm">Total Discount</span><span class="font-bold text-red">- ETB 7,750</span></div>
                  <div class="flex justify-between mb-8"><span class="text-sm">Winner Receives</span><span class="font-bold text-green">ETB 42,250</span></div>
                  <div class="separator"></div>
                  <div class="flex justify-between mb-4"><span class="text-sm text-sub">Member Distribution (70%)</span><span class="text-sm">ETB 5,425</span></div>
                  <div class="flex justify-between"><span class="text-sm text-sub">Lakeview Capital (30%)</span><span class="text-sm">ETB 2,325</span></div>
                </div>
              </div>
              <button class="btn btn-teal" style="width:100%" onclick="toast('Bid accepted — Draw will proceed at deadline','success')">Close Bidding & Execute Draw</button>
            </div>
          </div>
        `}
        <div class="card">
          <div class="card-header"><div class="card-title">Bidding Rules</div></div>
          <div class="card-body">
            <div class="timeline">
              <div class="timeline-item"><div class="timeline-dot teal"></div><div class="timeline-text">All bids are <strong>sealed</strong> — other members cannot see your bid amount</div></div>
              <div class="timeline-item"><div class="timeline-dot teal"></div><div class="timeline-text">Bidding window closes 24h before draw</div></div>
              <div class="timeline-item"><div class="timeline-dot teal"></div><div class="timeline-text">Highest discount bid wins. Ties broken by earliest submission time</div></div>
              <div class="timeline-item"><div class="timeline-dot gold"></div><div class="timeline-text">All bids are <strong>immutable</strong> — no edits after submission</div></div>
              <div class="timeline-item"><div class="timeline-dot teal"></div><div class="timeline-text">Distribution is automatic and transparent</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
},
reports: () => `
  ${i18nPageHeader('reports', `<button class="btn btn-outline" onclick="exportReportPDF()">${t('common.export')} PDF</button>
    <button class="btn btn-outline" onclick="exportTableCSV('equbPerfTable','equb_performance.csv')">${t('common.export')} CSV</button>`)}
  <div class="stats-grid">
    <div class="stat-card navy"><div class="stat-icon navy">👥</div><div class="stat-val">${state.data.members().filter(m=>m.status==='ACTIVE').length}</div><div class="stat-label">Total Active Members</div><div class="stat-delta up">↑ 8 this month</div></div>
    <div class="stat-card teal"><div class="stat-icon teal">⚡</div><div class="stat-val">4</div><div class="stat-label">Active Equb Groups</div></div>
    <div class="stat-card green"><div class="stat-icon green">✅</div><div class="stat-val">99.9%</div><div class="stat-label">Platform Uptime</div></div>
    <div class="stat-card gold"><div class="stat-icon gold">📊</div><div class="stat-val">≥4.5★</div><div class="stat-label">App Store Rating</div></div>
  </div>
  <div class="grid-2 mb-16">
    <div class="card">
      <div class="card-header"><div class="card-title">Monthly Contributions (ETB '000)</div></div>
      <div class="card-body">
        <div class="chart-area" id="contribChart">
          ${[
            {month:'Oct',val:45,h:60},{month:'Nov',val:52,h:70},{month:'Dec',val:48,h:64},
            {month:'Jan',val:68,h:90},{month:'Feb',val:85,h:113},{month:'Mar',val:124,h:165},
          ].map(b=>`
            <div class="chart-bar" style="height:0%" data-target="${b.h}px">
              <div class="cb-val">${b.val}K</div>
            </div>
          `).join('')}
        </div>
        <div class="chart-label">${['Oct','Nov','Dec','Jan','Feb','Mar'].map(m=>`<span>${m}</span>`).join('')}</div>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">KPI Dashboard</div></div>
      <div class="card-body">
        ${[
          {kpi:'Contribution Collection Rate',val:'98.7%',target:'≥99%',status:'⚠️'},
          {kpi:'On-Time Payment Rate',val:'96.2%',target:'≥95%',status:'✅'},
          {kpi:'Draw Disbursement Time',val:'< 4 hrs',target:'< 24 hrs',status:'✅'},
          {kpi:'Audit Trail Completeness',val:'100%',target:'100%',status:'✅'},
          {kpi:'API Response Time (P95)',val:'312ms',target:'< 500ms',status:'✅'},
          {kpi:'KYC Approval Time',val:'18h avg',target:'< 48h',status:'✅'},
        ].map(k=>`
          <div class="flex items-center gap-8 mb-12">
            <span style="font-size:16px">${k.status}</span>
            <div class="flex-1"><div class="text-sm font-bold">${k.kpi}</div><div class="text-xs text-sub">Target: ${k.target}</div></div>
            <span class="text-sm font-bold text-teal">${k.val}</span>
          </div>
        `).join('')}
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Equb Performance Summary</div></div>
    <div class="table-wrap">
      <table id="equbPerfTable">
        <thead><tr><th>Equb</th><th>Type</th><th>Progress</th><th>Members</th><th>Pool (ETB)</th><th>Collection %</th><th>Disbursed</th></tr></thead>
        <tbody>
          ${state.data.equbs().map(e=>`
            <tr>
              <td class="td-bold">${e.name}</td>
              <td><span class="badge badge-navy">${e.type}</span></td>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="progress-bar" style="width:80px"><div class="progress-fill pf-teal" style="width:${Math.round(e.current_cycle/e.total_cycles*100)}%"></div></div>
                  <span class="text-xs">${e.current_cycle}/${e.total_cycles}</span>
                </div>
              </td>
              <td>${e.members_enrolled}/${e.max_members}</td>
              <td class="text-green font-bold">${Number(e.pool_balance).toLocaleString()}</td>
              <td>${e.collection_rate}%</td>
              <td>${e.current_cycle > 0 ? `${e.current_cycle} payouts` : '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>
`,
audit: () => {
  const logs = state.data.audit();
  return `
    ${i18nPageHeader('audit', `<button class="btn btn-outline" onclick="exportReportPDF()">${t('common.export')} PDF</button>`)}
    <div class="info-box info mb-16">
      <div class="info-box-title">🔐 Audit Log Integrity</div>
      <div class="info-box-text">All audit logs are cryptographically chained and immutable. No entries can be modified or deleted — not even by System Administrator.</div>
    </div>
    <div class="card">
      <div class="card-header">
        <div class="card-title">Recent Audit Events</div>
        <div style="display:flex;gap:8px">
          <select class="form-select" style="width:auto;padding:6px 10px;font-size:12px"><option>All Actions</option><option>Write</option><option>Execute</option><option>Read</option></select>
          <input type="date" class="form-input" style="width:auto;padding:6px 10px;font-size:12px">
        </div>
      </div>
      <div class="card-body">
        ${logs.map(l=>`
          <div class="audit-row">
            <div class="audit-type ${l.type}">${l.type.toUpperCase()}</div>
            <div class="audit-detail">
              <div class="audit-detail-title">${l.action} · ${l.entity}</div>
              <div class="audit-detail-meta">${l.detail}</div>
              <div class="audit-detail-meta">${l.actor} (${l.role}) · ${l.time}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
},
notifications: () => {
  const notifs = state.data.notifications();
  const filter = state.notifFilter || 'all';
  const filtered = notifs.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'financial') return n.type === 'payment';
    if (filter === 'draw') return n.type === 'draw';
    if (filter === 'announcements') return n.type === 'announcement';
    if (filter === 'system') return n.type === 'system' || n.type === 'kyc';
    return true;
  });
  return `
    ${i18nPageHeader('notifications', `<button class="btn btn-outline" onclick="markAllRead()">${t('common.markAllRead')}</button>`, { count: notifs.filter(n=>!n.read).length })}
    <div class="card">
      <div class="card-body">
        <div class="tabs" style="margin-bottom:16px" id="notifTabs" role="tablist">
          ${[
            {id:'all',labelKey:'notif.tabs.all'},
            {id:'unread',labelKey:'notif.tabs.unread'},
            {id:'financial',labelKey:'notif.tabs.financial'},
            {id:'draw',labelKey:'notif.tabs.draw'},
            {id:'announcements',labelKey:'notif.tabs.announcements'},
            {id:'system',labelKey:'notif.tabs.system'},
          ].map(f=>`
            <button type="button" class="tab-btn ${filter===f.id?'active':''}" role="tab" onclick="setNotifFilter('${f.id}')">${t(f.labelKey)}</button>
          `).join('')}
        </div>
        ${filtered.length ? filtered.map(n=> {
          const target = typeof getNotificationTarget === 'function' ? getNotificationTarget(n) : 'dashboard';
          const hasPerm = typeof canAccessPage === 'function' ? canAccessPage(target) : false;
          return `
            <div class="notif-item ${n.read?'':'notif-unread'}" style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-bottom:1px solid var(--border)">
              <div class="flex-1" onclick="routeNotification('${n.id}')" style="cursor:pointer; display:flex; gap:12px; align-items:center; flex:1">
                <div class="notif-icon" style="background:${n.read?'var(--slate)':'rgba(13,115,119,.1)'}; flex-shrink:0; width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center">${n.icon}</div>
                <div>
                  <div class="notif-title" style="display:flex; align-items:center; gap:6px; font-weight:600">
                    ${n.title}
                    ${hasPerm ? `<span class="badge badge-navy" style="font-size:9px; padding:2px 6px; cursor:pointer">Go to ${PAGE_TITLES[target] || target} →</span>` : ''}
                  </div>
                  <div class="notif-text" style="font-size:13px; color:var(--text-sub); margin-top:2px">${n.text}</div>
                  <div class="notif-time" style="font-size:11px; color:var(--sub); margin-top:2px">${n.time}</div>
                </div>
              </div>
              <div class="flex gap-4" style="display:flex; align-items:center; gap:8px; flex-shrink:0">
                ${!n.read?`<button class="btn btn-sm btn-outline" onclick="event.stopPropagation();readNotif('${n.id}')" style="font-size:11px; padding:4px 8px">Mark Read</button>`:''}
                <button class="btn btn-sm btn-red" onclick="deleteNotif('${n.id}', event)" style="padding:4px 8px; font-size:11px; background-color:rgba(220,38,38,0.1); border:1px solid rgba(220,38,38,0.2); color:#DC2626" title="Delete notification">Delete</button>
              </div>
            </div>
          `;
        }).join('') : emptyState('🔔','No notifications', filter === 'unread' ? 'You have read all notifications.' : 'No items in this category.')}
      </div>
    </div>
  `;
},
support: () => {
  const tickets = state.data.support();
  const canEdit = ['CSO','SUPER_ADMIN'].includes(state.role);
  return `
    ${i18nPageHeader('support', canEdit?`<button class="btn btn-primary" onclick="showNewTicketModal()">+ ${t('actions.newTicket')}</button>`:'', { count: tickets.filter(t=>t.status!=='CLOSED').length })}
    <div class="card">
      <div class="table-wrap">
        <table id="supportTable">
          <thead><tr><th>ID</th><th>Member</th><th>Subject</th><th>Category</th><th>Priority</th><th>Status</th><th>Created</th>${canEdit?'<th>Actions</th>':''}</tr></thead>
          <tbody>
            ${tickets.length ? tickets.map(t=>`
              <tr>
                <td class="text-sub">${t.id}</td>
                <td><div class="td-bold">${t.member}</div><div class="text-xs text-sub">${t.code}</div></td>
                <td>${t.subject}</td>
                <td><span class="badge badge-navy">${t.category}</span></td>
                <td><span class="badge ${t.priority==='HIGH'?'badge-red':t.priority==='MEDIUM'?'badge-amber':'badge-gray'}">${t.priority}</span></td>
                <td><span class="badge ${t.status==='OPEN'?'badge-amber':t.status==='IN_PROGRESS'?'badge-teal':'badge-green'}">${t.status}</span></td>
                <td class="text-sub">${t.created}</td>
                ${canEdit?`<td>
                  <button class="btn btn-sm btn-outline" onclick="openDrawer('Ticket ${t.id}', ticketDetailHtml('${t.id}'))">View</button>
                  ${t.status!=='CLOSED'?`<button class="btn btn-sm btn-teal" onclick="resolveTicket('${t.id}')">Resolve</button>`:''}
                </td>`:''}
              </tr>
            `).join('') : `<tr><td colspan="8">${emptyState('🎧','No tickets','Support queue is empty.')}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
},
profile: () => {
  const r = ROLES[state.role];
  return `
    ${i18nPageHeader('profile', `<button class="btn btn-outline" onclick="toast(t('profile.savedToast'),'success')">${t('actions.saveChanges')}</button>`)}
    <div class="grid-1-2">
      <div class="card">
        <div class="card-body" style="text-align:center">
          <div style="width:80px;height:80px;border-radius:50%;background:var(--navy);display:flex;align-items:center;justify-content:center;font-family:var(--font-head);font-size:28px;font-weight:800;color:var(--gold2);margin:0 auto 16px">${r.avatar}</div>
          <div style="font-family:var(--font-head);font-size:18px;font-weight:700;color:var(--navy)">${r.user}</div>
          <div class="text-sub mb-16">${r.label}</div>
          <span class="badge badge-teal mb-16">${state.role}</span>
          <div class="separator"></div>
          <div class="text-xs text-sub">Account Active Since</div>
          <div class="font-bold">January 10, 2024</div>
        </div>
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Personal Information</div></div>
          <div class="card-body">
            <div class="form-row">
              <div class="form-group"><label class="form-label">Full Name (English)</label><input class="form-input" value="${r.user}"></div>
              <div class="form-group"><label class="form-label">Full Name (Amharic)</label><input class="form-input" value="${r.user}"></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Phone Number</label><input class="form-input" value="+251911000000"></div>
              <div class="form-group"><label class="form-label">Email Address</label><input class="form-input" value="${r.user.toLowerCase().replace(' ','.')}@lakeviewequb.com"></div>
            </div>
            <div class="form-group"><label class="form-label">Branch</label>
              <select class="form-select"><option>Bishoftu</option><option>Dessie</option></select>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Security</div></div>
          <div class="card-body">
            <div class="form-row">
              <div class="form-group"><label class="form-label">Current Password</label><input class="form-input" type="password" placeholder="••••••••••"></div>
              <div class="form-group"><label class="form-label">New Password</label><input class="form-input" type="password" placeholder="••••••••••"></div>
            </div>
            <div class="info-box info">
              <div class="info-box-title">🔐 MFA Status</div>
              <div class="info-box-text">TOTP authenticator is enabled. Last verified 2 hours ago.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
},
settings: () => `
  ${i18nPageHeader('settings', `<button class="btn btn-primary" onclick="toast(t('settings.savedToast'),'success')">${t('actions.saveSettings')}</button>`)}
  <div class="grid-2">
    <div class="card mb-16">
      <div class="card-header"><div class="card-title">Platform Configuration</div></div>
      <div class="card-body">
        <div class="form-group"><label class="form-label">Platform Name</label><input class="form-input" value="Lakeview Digital Equb"></div>
        <div class="form-group"><label class="form-label">Default Penalty Rate (%)</label><input class="form-input" type="number" value="1.0"></div>
        <div class="form-group"><label class="form-label">Service Charge (%)</label><input class="form-input" type="number" value="2.0"></div>
        <div class="form-group"><label class="form-label">Registration Fee (ETB)</label><input class="form-input" type="number" value="500"></div>
        <div class="form-group"><label class="form-label">Contribution Deadline Hour</label><input class="form-input" type="number" value="18"></div>
      </div>
    </div>
    <div>
      <div class="card mb-16">
        <div class="card-header"><div class="card-title">Payment Integrations</div></div>
        <div class="card-body">
          ${[
            {name:'Bank of Abyssinia API',status:'CONNECTED',icon:'🏦'},
            {name:'Telebirr',status:'CONNECTED',icon:'📱'},
            {name:'CBE Birr',status:'CONNECTED',icon:'📱'},
            {name:'Chapa',status:'PENDING',icon:'💳'},
            {name:'SantimPay',status:'PENDING',icon:'💳'},
          ].map(p=>`
            <div class="flex items-center justify-between mb-12">
              <div style="display:flex;align-items:center;gap:8px">
                <span style="font-size:18px">${p.icon}</span>
                <span class="text-sm font-bold">${p.name}</span>
              </div>
              <span class="badge ${p.status==='CONNECTED'?'badge-green':'badge-amber'}">${p.status}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card mb-16">
        <div class="card-header"><div class="card-title">Appearance & Access</div></div>
        <div class="card-body">
          <div class="flex justify-between items-center mb-12">
            <span class="text-sm">Dark Mode</span>
            <button type="button" class="btn btn-sm btn-outline" onclick="toggleDarkMode()">Toggle Theme</button>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-sm">Session Timeout (minutes)</span>
            <input class="form-input" type="number" value="15" style="width:80px;padding:6px">
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Notification Channels</div></div>
        <div class="card-body">
          ${[
            {name:'SMS (Ethio Telecom)',enabled:true},
            {name:'Email (SendGrid)',enabled:true},
            {name:'Push Notifications (FCM)',enabled:true},
            {name:'WhatsApp',enabled:false},
          ].map(n=>`
            <div class="flex justify-between items-center mb-12">
              <span class="text-sm">${n.name}</span>
              <div onclick="toast('${n.name} ${n.enabled?'disabled':'enabled'}')" style="width:40px;height:22px;background:${n.enabled?'var(--teal)':'var(--muted)'};border-radius:11px;cursor:pointer;position:relative;transition:background .2s">
                <div style="width:18px;height:18px;background:#fff;border-radius:50%;position:absolute;top:2px;${n.enabled?'right:2px':'left:2px'};transition:all .2s;box-shadow:0 1px 4px rgba(0,0,0,.2)"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  </div>
`,
my_equbs: () => {
  const equbs = state.data.equbs().filter(e=>e.status!=='COMPLETED');
  return `
    ${i18nPageHeader('my_equbs')}
    <div class="stats-grid">
      <div class="stat-card navy"><div class="stat-icon navy">⚡</div><div class="stat-val">2</div><div class="stat-label">Active Groups</div></div>
      <div class="stat-card teal"><div class="stat-icon teal">💰</div><div class="stat-val">ETB 2,000</div><div class="stat-label">Next Payment Due</div></div>
      <div class="stat-card green"><div class="stat-icon green">🏆</div><div class="stat-val">0</div><div class="stat-label">Times Won</div></div>
      <div class="stat-card gold"><div class="stat-icon gold">📅</div><div class="stat-val">Mar 15</div><div class="stat-label">Next Draw</div></div>
    </div>
    ${equbs.slice(0,2).map(e=>`
      <div class="card mb-16">
        <div class="card-header">
          <div>
            <div class="card-title">${e.name}</div>
            <div class="text-xs text-sub">${e.code} · Joined Jan 2024</div>
          </div>
          <span class="badge badge-green">${e.status.replace('_',' ')}</span>
        </div>
        <div class="card-body">
          <div class="grid-2">
            <div>
              <div class="text-xs text-sub mb-4">Cycle Progress</div>
              <div class="progress-bar mb-4"><div class="progress-fill pf-teal" style="width:${Math.round(e.current_cycle/e.total_cycles*100)}%"></div></div>
              <div class="text-xs">Cycle ${e.current_cycle} of ${e.total_cycles}</div>
            </div>
            <div>
              <div class="text-xs text-sub mb-4">My Contribution Status</div>
              <div class="badge badge-green">PAID — Cycle ${e.current_cycle}</div>
            </div>
          </div>
          <div class="separator"></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <div style="flex:1;min-width:120px"><div class="text-xs text-sub">Contribution</div><div class="font-bold">ETB ${Number(e.min_contribution).toLocaleString()}</div></div>
            <div style="flex:1;min-width:120px"><div class="text-xs text-sub">Pool Size</div><div class="font-bold text-green">ETB ${Number(e.pool_balance).toLocaleString()}</div></div>
            <div style="flex:1;min-width:120px"><div class="text-xs text-sub">Next Draw</div><div class="font-bold">${e.next_draw||'TBD'}</div></div>
            <div style="flex:1;min-width:120px"><div class="text-xs text-sub">My Slot</div><div class="font-bold">#${e.slot_number || 1}</div></div>
          </div>
          <div class="separator"></div>
          <div style="display:flex;gap:10px">
            <button class="btn btn-teal btn-sm" onclick="showPaymentModal()">Make Payment</button>
            <button class="btn btn-outline btn-sm" onclick="showPage('my_contributions')">View History</button>
            ${e.bidding_enabled?`<button class="btn btn-gold btn-sm" onclick="showPage('bidding')">Place Bid</button>`:''}
          </div>
        </div>
      </div>
    `).join('')}
  `;
},

my_contributions: () => `
  ${i18nPageHeader('my_contributions', `<button class="btn btn-teal" onclick="showPaymentModal()">${t('actions.makePayment')}</button>`)}
  <div class="stats-grid">
    <div class="stat-card green"><div class="stat-icon green">✅</div><div class="stat-val">16</div><div class="stat-label">Payments Made</div></div>
    <div class="stat-card navy"><div class="stat-icon navy">💰</div><div class="stat-val">ETB 32K</div><div class="stat-label">Total Paid</div></div>
    <div class="stat-card gold"><div class="stat-icon gold">📅</div><div class="stat-val">ETB 2K</div><div class="stat-label">Next Due</div></div>
    <div class="stat-card teal"><div class="stat-icon teal">⭐</div><div class="stat-val">100%</div><div class="stat-label">On-Time Rate</div></div>
  </div>
  <div class="card">
    <div class="card-header"><div class="card-title">Payment History</div></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Date</th><th>Equb</th><th>Cycle</th><th>Amount (ETB)</th><th>Channel</th><th>Status</th><th>Reference</th></tr></thead>
        <tbody>
          ${(typeof scopeTransactions === 'function' ? scopeTransactions(state.data.transactions()) : state.data.transactions()).filter(t=>t.type==='CONTRIBUTION').map(t=>`
            <tr>
              <td class="text-sub">${t.date||'Due Mar 15'}</td>
              <td class="td-bold">${t.equb}</td>
              <td>Cycle ${t.cycle}</td>
              <td class="font-bold">${Number(t.amount).toLocaleString()}</td>
              <td>${t.channel||'—'}</td>
              <td><span class="badge ${t.status==='COMPLETED'?'badge-green':'badge-amber'}">${t.status}</span></td>
              <td class="text-xs text-sub">${t.ref||'Pending'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>
`,

my_credit: () => {
  const member = typeof getCurrentMemberRecord === 'function' ? getCurrentMemberRecord() : null;
  const baseScore = member ? member.credit_score : 82.5;

  const endorsements = LS.get('equb_peer_endorsements') || [
    { id: 'pe1', from: 'Tigist Haile', code: 'LV-2024-00002', text: 'Excellent partner in our Bishoftu savings group.', date: '2024-03-01', weight: 2.0 },
    { id: 'pe2', from: 'Yonas Mekonnen', code: 'LV-2024-00005', text: 'Highly reliable member, always pays on time.', date: '2024-03-05', weight: 2.0 }
  ];

  const bonus = endorsements.reduce((sum, e) => sum + (e.weight || 2.0), 0);
  const creditScore = Math.min(100, baseScore + bonus);

  const offset = 251 - (creditScore/100)*251;
  const rating = creditScore >= 90 ? 'EXCELLENT' : creditScore >= 80 ? 'GOOD STANDING' : 'FAIR';
  const badgeClass = creditScore >= 90 ? 'badge-green' : creditScore >= 80 ? 'badge-green' : 'badge-amber';
  return `
  ${i18nPageHeader('my_credit')}
  <div class="grid-2-1">
    <div>
      <div class="card mb-16">
        <div class="card-header"><div class="card-title">Your Credit Score</div></div>
        <div class="card-body" style="text-align:center;padding:32px">
          <div style="position:relative;width:180px;height:100px;margin:0 auto 24px">
            <svg viewBox="0 0 180 100" style="width:180px;height:100px">
              <path d="M10 90 A80 80 0 0 1 170 90" fill="none" stroke="var(--muted)" stroke-width="14" stroke-linecap="round"/>
              <path d="M10 90 A80 80 0 0 1 170 90" fill="none" stroke="var(--green)" stroke-width="14" stroke-linecap="round" stroke-dasharray="251" stroke-dashoffset="${offset}"/>
            </svg>
            <div style="position:absolute;bottom:0;left:50%;transform:translateX(-50%);font-family:var(--font-head);font-size:36px;font-weight:800;color:var(--navy)">${creditScore.toFixed(1)}</div>
          </div>
          <div class="badge ${badgeClass}" style="font-size:14px;padding:6px 16px">${rating}</div>
          <div class="text-sub text-sm mt-8">Score range: 0–100</div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Score Factors</div></div>
        <div class="card-body">
          ${[
            {factor:'On-Time Payment Rate',score:Math.min(100, 95 + bonus),weight:'35%',status:'Excellent'},
            {factor:'Contribution Consistency',score:100,weight:'25%',status:'Perfect'},
            {factor:'Equb Completion History',score:88,weight:'20%',status:'Good'},
            {factor:'Membership Duration',score:72,weight:'10%',status:'Fair'},
            {factor:'No Penalty Record',score:100,weight:'10%',status:'Perfect'},
          ].map(f=>`
            <div class="mb-16">
              <div class="flex justify-between mb-4">
                <span class="text-sm font-bold">${f.factor}</span>
                <span class="text-sm text-teal">${f.score}/100 · <span class="text-sub">${f.weight} weight</span></span>
              </div>
              <div class="progress-bar"><div class="progress-fill pf-green" style="width:${f.score}%"></div></div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
    <div>
      <div class="card mb-16">
        <div class="card-header"><div class="card-title">Peer Endorsements</div></div>
        <div class="card-body">
          <div class="info-box success mb-12">
            <div class="info-box-text">✨ <strong>+${bonus.toFixed(1)} Bonus</strong> applied to your score! Each active peer endorsement adds +2.0 points.</div>
          </div>
          <div id="peerEndorsementList" style="margin-bottom:16px;max-height:220px;overflow-y:auto">
            ${endorsements.map(e => `
              <div style="background:var(--slate);border:1px solid var(--border);padding:10px;border-radius:8px;margin-bottom:8px">
                <div class="flex justify-between items-center mb-4">
                  <strong style="font-size:12px;color:var(--navy)">${e.from}</strong>
                  <span class="text-xs text-sub">${e.date}</span>
                </div>
                <div class="text-[10px] text-sub mb-4">${e.code}</div>
                <div class="text-xs italic" style="color:var(--text-sub)">"${e.text}"</div>
              </div>
            `).join('')}
          </div>
          <div style="border-top:1px solid var(--border);padding-top:12px">
            <div class="text-xs font-bold mb-8">Submit Endorsement (Demo)</div>
            <div class="form-group mb-8">
              <input class="form-input" id="endorserCode" placeholder="Member Code (e.g. LV-2024-00002)" style="font-size:12px;padding:6px">
            </div>
            <div class="form-group mb-8">
              <input class="form-input" id="endorsementText" placeholder="Brief validation text…" style="font-size:12px;padding:6px">
            </div>
            <button type="button" class="btn btn-teal btn-sm w-full" onclick="submitPeerEndorsement()" style="padding:6px 12px;font-size:11px">Add Endorsement</button>
          </div>
        </div>
      </div>
      <div class="card mb-16">
        <div class="card-header"><div class="card-title">Score History</div></div>
        <div class="card-body">
          <div class="timeline">
            <div class="timeline-item">
              <div class="timeline-dot green"></div>
              <div class="timeline-time">Mar 2024</div>
              <div class="timeline-text"><strong>${creditScore.toFixed(1)}</strong> <span class="text-xs text-green">+2.5</span></div>
            </div>
            <div class="timeline-item">
              <div class="timeline-dot green"></div>
              <div class="timeline-time">Feb 2024</div>
              <div class="timeline-text"><strong>${(creditScore - 2.5).toFixed(1)}</strong> <span class="text-xs text-green">+5.0</span></div>
            </div>
            <div class="timeline-item">
              <div class="timeline-dot teal"></div>
              <div class="timeline-time">Jan 2024</div>
              <div class="timeline-text"><strong>${(creditScore - 7.5).toFixed(1)}</strong> <span class="text-xs text-teal">Baseline</span></div>
            </div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Benefits</div></div>
        <div class="card-body">
          <div class="info-box success mb-8"><div class="info-box-title">✅ Priority Draw Eligibility</div><div class="info-box-text">Score 80+ gives priority in tie-break draws</div></div>
          <div class="info-box info"><div class="info-box-title">🔓 Future: Loan Eligibility</div><div class="info-box-text">When Microfinance Module launches (Year 4), your score will determine loan eligibility and rates.</div></div>
        </div>
      </div>
    </div>
  </div>
`;
},
}; // end pageRenderers

window.viewKycDoc = function(memberName, docName, dataUrl) {
  let content = '';
  if (dataUrl && dataUrl.startsWith('data:image/')) {
    content = `<div style="text-align:center;max-height:450px;overflow:hidden;border-radius:12px;border:1px solid var(--border)">
      <img id="kycDocZoomImg" src="${dataUrl}" style="max-width:100%;max-height:400px;transition:transform 0.2s ease-in-out;transform-origin:center" alt="${docName}">
    </div>`;
  } else {
    content = `
    <div style="text-align:center;padding:32px 16px;background:var(--slate);border-radius:12px;border:1px solid var(--border);position:relative;overflow:hidden">
      <div style="font-size:72px;margin-bottom:16px">🛡️</div>
      <div style="font-family:var(--font-head);font-size:18px;font-weight:700;color:var(--navy);margin-bottom:8px">${docName}</div>
      <div style="font-size:12px;color:var(--text-sub);margin-bottom:24px">Lakeview Identity Verification Protocol (§3.3)</div>
      
      <div id="kycDocZoomImg" style="background:#ffffff;border:1px solid #e2e8f0;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);padding:24px;border-radius:8px;max-width:320px;margin:0 auto;text-align:left;color:#1e293b;transition:transform 0.2s ease;transform-origin:center">
        <div style="border-bottom:2px solid var(--gold);padding-bottom:8px;margin-bottom:12px;font-weight:900;font-size:13px;letter-spacing:1px;color:var(--navy)">FEDERAL DEMOCRATIC REPUBLIC OF ETHIOPIA</div>
        <div style="display:flex;gap:12px">
          <div style="width:60px;height:72px;background:#cbd5e1;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:24px">👤</div>
          <div style="font-size:11px;line-height:1.4">
            <div><strong>NAME:</strong> ${memberName.toUpperCase()}</div>
            <div><strong>DOCUMENT:</strong> NATIONAL ID</div>
            <div><strong>STATUS:</strong> VERIFIED BANK SECURE</div>
            <div style="margin-top:4px;font-family:monospace;font-size:9px;color:var(--gold)">HASH: e839a2b7201c...</div>
          </div>
        </div>
      </div>
    </div>`;
  }

  const zoomSlider = `
    <div style="margin-top:16px;display:flex;align-items:center;gap:12px;background:var(--slate);padding:8px 16px;border-radius:24px;border:1px solid var(--border)">
      <span style="font-size:12px;font-weight:bold">Zoom:</span>
      <input type="range" id="kycZoomRange" min="1" max="2.5" step="0.1" value="1" style="flex-grow:1;accent-color:var(--gold)" oninput="document.getElementById('kycDocZoomImg').style.transform = 'scale(' + this.value + ') rotate(' + (window._kycDocRot || 0) + 'deg)'">
      <button type="button" class="btn btn-xs btn-outline" onclick="rotateKycDoc()" style="padding:4px 8px;font-size:11px">Rotate 🔄</button>
    </div>
  `;

  window._kycDocRot = 0;
  window.rotateKycDoc = function() {
    window._kycDocRot = ((window._kycDocRot || 0) + 90) % 360;
    const img = document.getElementById('kycDocZoomImg');
    if (img) {
      const scale = document.getElementById('kycZoomRange')?.value || 1;
      img.style.transform = `scale(${scale}) rotate(${window._kycDocRot}deg)`;
    }
  };

  openModal(`KYC Document Review — ${memberName}`, `
    <div style="font-size:12px;color:var(--text-sub);margin-bottom:12px">Reviewing document <strong>${docName}</strong> for compliance validation.</div>
    ${content}
    ${zoomSlider}
  `, `<button class="btn btn-outline" onclick="closeModal()">Close Viewer</button>`);
};

window.submitPeerEndorsement = function() {
  const codeEl = document.getElementById('endorserCode');
  const textEl = document.getElementById('endorsementText');
  if (!codeEl || !textEl) return;
  const code = codeEl.value.trim().toUpperCase();
  const text = textEl.value.trim();
  if (!code || !text) {
    toast('Please fill in both Member Code and verification text', 'error');
    return;
  }
  
  const members = state.data.members() || [];
  const matched = members.find(m => m.code === code);
  const name = matched ? matched.name_en : 'Anonymous Member';
  
  const endorsements = LS.get('equb_peer_endorsements') || [
    { id: 'pe1', from: 'Tigist Haile', code: 'LV-2024-00002', text: 'Excellent partner in our savings group.', date: '2024-03-01', weight: 2.0 },
    { id: 'pe2', from: 'Yonas Mekonnen', code: 'LV-2024-00005', text: 'Highly reliable member, always pays on time.', date: '2024-03-05', weight: 2.0 }
  ];
  
  const newEndorsement = {
    id: 'pe' + Date.now(),
    from: name,
    code: code,
    text: text,
    date: new Date().toISOString().split('T')[0],
    weight: 2.0
  };
  
  endorsements.push(newEndorsement);
  LS.set('equb_peer_endorsements', endorsements);
  toast(`Endorsement from ${name} recorded! Score increased.`, 'success');
  showPage('my_credit');
};
