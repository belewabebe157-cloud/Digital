// ─────────────────────────────────── ROLE DASHBOARDS
function renderAdminDashboard() {
  const members = state.data.members();
  const equbs = state.data.equbs();
  const notifs = state.data.notifications().filter(n=>!n.read);
  return `
    <div class="page-header">
      <div>
        <div class="page-title">${t('dashboard.welcome', { name: ROLES[state.role].user.split(' ')[0] })}</div>
        <div class="page-sub">${t('dashboard.overviewSub', { date: new Date().toLocaleDateString(I18n.getLocale() === 'am' ? 'am-ET' : 'en-ET', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) })}</div>
      </div>
      <button class="btn btn-gold" onclick="showPage('draws')">🎯 ${t('dashboard.viewNextDraw')}</button>
    </div>
    <div class="stats-grid">
      <div class="stat-card navy" onclick="showPage('members')" style="cursor:pointer">
        <div class="stat-icon navy">👥</div>
        <div class="stat-val">${members.length}</div>
        <div class="stat-label">Total Members</div>
        <div class="stat-delta up">↑ 3 this week</div>
      </div>
      <div class="stat-card teal" onclick="showPage('equbs')" style="cursor:pointer">
        <div class="stat-icon teal">⚡</div>
        <div class="stat-val">${equbs.filter(e=>e.status==='ACTIVE').length}</div>
        <div class="stat-label">Active Equb Groups</div>
        <div class="stat-delta up">1 in enrollment</div>
      </div>
      <div class="stat-card green" onclick="showPage('finance')" style="cursor:pointer">
        <div class="stat-icon green">💰</div>
        <div class="stat-val">ETB 524K</div>
        <div class="stat-label">Total Pool Balance</div>
        <div class="stat-delta up">↑ 8.2%</div>
      </div>
      <div class="stat-card gold" onclick="showPage('kyc')" style="cursor:pointer">
        <div class="stat-icon gold">🔍</div>
        <div class="stat-val">${state.data.kyc().length}</div>
        <div class="stat-label">KYC Pending</div>
        <div class="stat-delta down">2 nearing SLA</div>
      </div>
    </div>
    <div class="grid-2 mb-16">
      <div class="card">
        <div class="card-header"><div class="card-title">Member Growth (12 mo)</div></div>
        <div class="card-body">
          <div class="chart-area">${[28,32,35,38,42,45,48,50,52,55,58,members.length].map((v,i)=>`
            <div class="chart-bar" style="height:0%" data-target="${Math.round(v/60*140)}px"><div class="cb-val">${v}</div></div>
          `).join('')}</div>
          <div class="chart-label">${['A','S','O','N','D','J','F','M','A','M','J','J'].map(m=>`<span>${m}</span>`).join('')}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Revenue Breakdown</div></div>
        <div class="card-body">
          ${[{l:'Service Charges',p:73,c:'pf-green'},{l:'Penalties',p:14,c:'pf-gold'},{l:'Registration',p:8,c:'pf-teal'},{l:'Bid Capital',p:5,c:'pf-teal'}].map(r=>`
            <div class="mb-12"><div class="flex justify-between text-sm mb-4"><span>${r.l}</span><span class="font-bold">${r.p}%</span></div>
            <div class="progress-bar"><div class="progress-fill ${r.c}" style="width:${r.p}%"></div></div></div>
          `).join('')}
        </div>
      </div>
    </div>
    ${state.role==='EQUB_MANAGER'?`
    <div class="card mb-16">
      <div class="card-header"><div class="card-title">Contribution Matrix (Cycle 8)</div><button class="btn btn-sm btn-outline" onclick="toast('Reminders sent to 3 members','success')">Send Reminders</button></div>
      <div class="card-body table-wrap"><table><thead><tr><th>Member</th><th>C6</th><th>C7</th><th>C8</th></tr></thead><tbody>
        ${state.data.members().slice(0,6).map((m,i)=>`<tr><td class="td-bold">${m.name_en.split(' ')[0]}</td>
          <td><span class="badge badge-green">Paid</span></td>
          <td><span class="badge badge-green">Paid</span></td>
          <td><span class="badge ${m.contributions_due?'badge-red':'badge-green'}">${m.contributions_due?'Overdue':'Paid'}</span></td></tr>`).join('')}
      </tbody></table></div>
    </div>`:''}
    <div class="grid-2-1">
      <div>
        <div class="card mb-16">
          <div class="card-header">
            <div class="card-title">Active Equb Groups</div>
            <button class="btn btn-sm btn-outline" onclick="showPage('equbs')">View All</button>
          </div>
          <div class="card-body" style="padding:12px">
            ${equbs.filter(e=>e.status==='ACTIVE').map(e=>`
              <div onclick="showEqubDetail('${e.id}')" style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;cursor:pointer;transition:background .15s;margin-bottom:4px" onmouseover="this.style.background='var(--slate)'" onmouseout="this.style.background='transparent'">
                <div style="width:42px;height:42px;border-radius:10px;background:var(--navy);display:flex;align-items:center;justify-content:center;font-family:var(--font-head);font-size:14px;font-weight:700;color:var(--gold2)">E${equbs.indexOf(e)+1}</div>
                <div class="flex-1">
                  <div class="text-sm font-bold">${e.name}</div>
                  <div class="text-xs text-sub">${e.members_enrolled} members · Cycle ${e.current_cycle}/${e.total_cycles}</div>
                  <div class="progress-bar mt-4" style="height:4px"><div class="progress-fill pf-teal" style="width:${Math.round(e.current_cycle/e.total_cycles*100)}%"></div></div>
                </div>
                <div style="text-align:right">
                  <div class="text-sm font-bold text-green">ETB ${(e.pool_balance/1000).toFixed(0)}K</div>
                  <div class="text-xs text-sub">${e.collection_rate}% collected</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">Recent Transactions</div>
            <button class="btn btn-sm btn-outline" onclick="showPage('transactions')">View All</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Member</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                ${state.data.transactions().slice(0,5).map(t=>`
                  <tr>
                    <td class="td-bold">${t.member}</td>
                    <td><span class="badge ${t.type==='CONTRIBUTION'?'badge-teal':t.type==='PAYOUT'?'badge-green':'badge-red'}">${t.type}</span></td>
                    <td class="font-bold">ETB ${Number(t.amount).toLocaleString()}</td>
                    <td><span class="badge ${t.status==='COMPLETED'?'badge-green':'badge-amber'}">${t.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">Quick Actions</div></div>
          <div class="card-body">
            <div style="display:flex;flex-direction:column;gap:8px">
              <button class="btn btn-primary" onclick="showCreateEqubModal()">+ Create New Equb</button>
              <button class="btn btn-teal" onclick="showPage('kyc')">🔍 Review KYC (${state.data.kyc().length})</button>
              <button class="btn btn-gold" onclick="showPage('draws')">🎯 Manage Draw Events</button>
              <button class="btn btn-outline" onclick="showPage('reports')">📊 View Reports</button>
              <button class="btn btn-outline" onclick="showPage('reconciliation')">🔄 Reconciliation</button>
            </div>
          </div>
        </div>
        <div class="card mb-16">
          <div class="card-header"><div class="card-title">System Health</div></div>
          <div class="card-body">
            ${[
              {name:'API Server',status:'OPERATIONAL',icon:'🟢'},
              {name:'Database',status:'OPERATIONAL',icon:'🟢'},
              {name:'Payment Gateway',status:'OPERATIONAL',icon:'🟢'},
              {name:'Video Server',status:'OPERATIONAL',icon:'🟢'},
              {name:'BoA API',status:'OPERATIONAL',icon:'🟢'},
              {name:'Uptime (30d)',status:'99.97%',icon:'📈'},
            ].map(s=>`
              <div class="flex justify-between mb-8">
                <span class="text-sm">${s.icon} ${s.name}</span>
                <span class="badge badge-green text-xs">${s.status}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">Recent Alerts</div>
            <button class="btn btn-sm btn-outline" onclick="showPage('notifications')">All (${notifs.length})</button>
          </div>
          <div class="card-body">
            ${state.data.notifications().filter(n=>!n.read).slice(0,3).map(n=>`
              <div class="flex gap-8 mb-12">
                <span style="font-size:20px">${n.icon}</span>
                <div><div class="text-sm font-bold">${n.title}</div><div class="text-xs text-sub">${n.time}</div></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderFinanceDashboard() {
  return `
    <div class="page-header">
      <div><div class="page-title">${t('dashboard.financeTitle')}</div><div class="page-sub">${t('dashboard.financeSub')}</div></div>
    </div>
    <div class="stats-grid">
      <div class="stat-card teal"><div class="stat-icon teal">💳</div><div class="stat-val">ETB 524K</div><div class="stat-label">Total Pool</div></div>
      <div class="stat-card green"><div class="stat-icon green">✅</div><div class="stat-val">ETB 124K</div><div class="stat-label">Collected MTD</div></div>
      <div class="stat-card gold"><div class="stat-icon gold">⏳</div><div class="stat-val">3</div><div class="stat-label">Pending Approvals</div></div>
      <div class="stat-card navy"><div class="stat-icon navy">📊</div><div class="stat-val">98.7%</div><div class="stat-label">Collection Rate</div></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">Pending Disbursements</div></div>
        <div class="card-body">
          <div class="info-box warn mb-12"><div class="info-box-title">⚠️ Requires Dual Authorization</div><div class="info-box-text">Disbursements above ETB 50,000 require CEO + CFO approval.</div></div>
          ${renderDisbursementQueue()}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Today's Tasks</div></div>
        <div class="card-body">
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn btn-primary" onclick="showPage('reconciliation')">🔄 Run Reconciliation</button>
            <button class="btn btn-teal" onclick="showPage('transactions')">📋 Review Transactions</button>
            <button class="btn btn-outline" onclick="showPage('finance')">📊 View Ledger</button>
            <button class="btn btn-outline" onclick="showPage('reports')">📈 Generate Report</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderComplianceDashboard() {
  return `
    <div class="page-header">
      <div><div class="page-title">${t('dashboard.complianceTitle')}</div></div>
    </div>
    <div class="stats-grid">
      <div class="stat-card red"><div class="stat-icon red">⏳</div><div class="stat-val">${state.data.kyc().length}</div><div class="stat-label">KYC Pending</div></div>
      <div class="stat-card amber"><div class="stat-icon gold">🚨</div><div class="stat-val">1</div><div class="stat-label">AML Alerts</div></div>
      <div class="stat-card green"><div class="stat-icon green">✅</div><div class="stat-val">47</div><div class="stat-label">Approved MTD</div></div>
      <div class="stat-card navy"><div class="stat-icon navy">📋</div><div class="stat-val">100%</div><div class="stat-label">Audit Coverage</div></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">Priority Actions</div></div>
        <div class="card-body">
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn btn-red" onclick="showPage('kyc')">🔍 Review KYC Queue (${state.data.kyc().length})</button>
            <button class="btn btn-teal" onclick="showPage('audit')">📋 Review Audit Logs</button>
            <button class="btn btn-outline" onclick="showPage('transactions')">💰 Monitor Transactions</button>
          </div>
        </div>
      </div>
      <div class="card mb-16">
        <div class="card-header"><div class="card-title">AML Alerts</div></div>
        <div class="card-body">
          <div class="info-box warn"><div class="info-box-title">🚨 Unusual Activity</div><div class="info-box-text">Member LV-2024-00006 (Meron Alemu) — Irregular payment timing flagged for review. Currently suspended.</div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Suspended Members</div></div>
        <div class="card-body">
          ${state.data.members().filter(m=>m.status==='SUSPENDED').map(m=>`
            <div class="flex justify-between mb-12 p-3" style="background:rgba(220,38,38,.06);border-radius:8px">
              <div><div class="font-bold">${m.name_en}</div><div class="text-xs text-sub">${m.code}</div></div>
              <span class="badge badge-red">SUSPENDED</span>
            </div>
          `).join('') || '<p class="text-sub text-sm">None</p>'}
          <button class="btn btn-sm btn-outline mt-8" onclick="exportReportPDF()">Export NBE Report</button>
        </div>
      </div>
    </div>
  `;
}

function renderAuditDashboard() {
  return `
    <div class="page-header">
      <div><div class="page-title">${t('dashboard.auditorTitle')}</div><div class="page-sub">${t('dashboard.auditorSub')}</div></div>
    </div>
    <div class="info-box info mb-16"><div class="info-box-title">📋 Auditor Role — Read-Only Access</div><div class="info-box-text">You have full read access to all audit trails, financial records, draw recordings, and compliance data. No write operations are permitted.</div></div>
    <div class="stats-grid">
      <div class="stat-card navy" onclick="showPage('audit')" style="cursor:pointer"><div class="stat-icon navy">📋</div><div class="stat-val">${state.data.audit().length}</div><div class="stat-label">Audit Entries</div></div>
      <div class="stat-card teal" onclick="showPage('transactions')" style="cursor:pointer"><div class="stat-icon teal">💰</div><div class="stat-val">${state.data.transactions().length}</div><div class="stat-label">Transactions</div></div>
      <div class="stat-card green" onclick="showPage('draws')" style="cursor:pointer"><div class="stat-icon green">🎯</div><div class="stat-val">${state.data.draws().filter(d=>d.status==='COMPLETED').length}</div><div class="stat-label">Draw Records</div></div>
      <div class="stat-card gold"><div class="stat-icon gold">🎥</div><div class="stat-val">2</div><div class="stat-label">Recordings</div></div>
    </div>
  `;
}

function renderCSODashboard() {
  const open = state.data.support().filter(t=>t.status!=='CLOSED').length;
  return `
    <div class="page-header"><div><div class="page-title">${t('dashboard.supportTitle')}</div><div class="page-sub">${t('dashboard.supportSub')}</div></div>
      <button class="btn btn-primary" onclick="showPage('support')">View Tickets (${open})</button>
    </div>
    <div class="stats-grid">
      <div class="stat-card red"><div class="stat-icon red">🎧</div><div class="stat-val">${open}</div><div class="stat-label">Open Tickets</div></div>
      <div class="stat-card teal"><div class="stat-icon teal">⏱️</div><div class="stat-val">2.4h</div><div class="stat-label">Avg Response</div></div>
      <div class="stat-card green"><div class="stat-icon green">✅</div><div class="stat-val">94%</div><div class="stat-label">Resolution Rate</div></div>
      <div class="stat-card navy"><div class="stat-icon navy">👥</div><div class="stat-val">${state.data.members().length}</div><div class="stat-label">Members (view)</div></div>
    </div>
    <div class="card"><div class="card-header"><div class="card-title">Priority Queue</div></div><div class="card-body">
      ${state.data.support().filter(t=>t.priority==='HIGH').map(t=>`
        <div class="flex justify-between mb-12 p-3" style="background:var(--slate);border-radius:8px">
          <div><div class="font-bold">${t.subject}</div><div class="text-xs text-sub">${t.member} · ${t.id}</div></div>
          <button class="btn btn-sm btn-teal" onclick="showPage('support')">Open</button>
        </div>
      `).join('')}
    </div></div>
  `;
}

function renderBranchDashboard() {
  const branch = ROLES.BRANCH_ADMIN?.branch || 'Bishoftu';
  const members = state.data.members().filter(m=>m.branch===branch);
  const equbs = state.data.equbs().filter(e=>e.branch===branch);
  return `
    <div class="page-header"><div><div class="page-title">${t('dashboard.branchTitle', { branch })}</div><div class="page-sub">${t('dashboard.branchSub')}</div></div></div>
    <div class="stats-grid">
      <div class="stat-card navy"><div class="stat-icon navy">👥</div><div class="stat-val">${members.length}</div><div class="stat-label">Branch Members</div></div>
      <div class="stat-card teal"><div class="stat-icon teal">⚡</div><div class="stat-val">${equbs.filter(e=>e.status==='ACTIVE').length}</div><div class="stat-label">Active Equbs</div></div>
      <div class="stat-card gold"><div class="stat-icon gold">🔍</div><div class="stat-val">${state.data.kyc().length}</div><div class="stat-label">KYC Pending</div></div>
    </div>
    <div class="info-box info"><div class="info-box-title">Branch scope</div><div class="info-box-text">You can only manage members and equbs assigned to ${branch}. Cross-branch changes require Super Admin approval.</div></div>
  `;
}

function renderSystemAdminDashboard() {
  return `
    <div class="page-header"><div><div class="page-title">${t('dashboard.systemTitle')}</div><div class="page-sub">${t('dashboard.systemSub')}</div></div>
      <button class="btn btn-primary" onclick="showPage('platform_config')">${typeof t === 'function' ? t('nav.platform_config') : 'System Configuration'}</button>
    </div>
    <div class="stats-grid">
      <div class="stat-card green"><div class="stat-icon green">🟢</div><div class="stat-val">99.97%</div><div class="stat-label">Uptime (30d)</div></div>
      <div class="stat-card teal"><div class="stat-icon teal">⚡</div><div class="stat-val">312ms</div><div class="stat-label">API P95</div></div>
      <div class="stat-card navy"><div class="stat-icon navy">📋</div><div class="stat-val">${state.data.audit().length}</div><div class="stat-label">Audit Events</div></div>
      <div class="stat-card gold"><div class="stat-icon gold">🔐</div><div class="stat-val">0</div><div class="stat-label">Critical CVEs</div></div>
    </div>
    <div class="grid-2">
      <div class="card"><div class="card-header"><div class="card-title">Service Health</div></div><div class="card-body">
        ${['API Server','PostgreSQL','Redis','Kong Gateway','mediasoup SFU','MinIO Storage'].map(s=>`
          <div class="flex justify-between mb-8"><span class="text-sm">${s}</span><span class="badge badge-green">OPERATIONAL</span></div>
        `).join('')}
      </div></div>
      <div class="card"><div class="card-header"><div class="card-title">Quick Actions</div></div><div class="card-body" style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-outline" onclick="toast('Backup job queued','success');addAudit('SYSTEM_ADMIN','BACKUP_TRIGGERED','System','Manual backup initiated')">Trigger DB Backup</button>
        <button class="btn btn-outline" onclick="showPage('audit')">View Audit Logs</button>
        <button class="btn btn-outline" onclick="showPage('settings')">Integration Config</button>
      </div></div>
    </div>
  `;
}

function renderMemberDashboard() {
  const member = typeof getCurrentMemberRecord === 'function' ? getCurrentMemberRecord() : null;
  const creditScore = member ? member.credit_score : 82.5;
  return `
    <div class="page-header">
      <div><div class="page-title">${t('dashboard.memberWelcome', { name: 'Abebe' })}</div><div class="page-sub">${t('dashboard.memberSub')}</div></div>
      <button class="btn btn-teal" onclick="showPaymentModal()">💳 Make Payment</button>
    </div>
    <div class="stats-grid">
      <div class="stat-card navy"><div class="stat-icon navy">⚡</div><div class="stat-val">2</div><div class="stat-label">Active Equbs</div></div>
      <div class="stat-card green"><div class="stat-icon green">✅</div><div class="stat-val">ETB 16K</div><div class="stat-label">Total Contributed</div></div>
      <div class="stat-card teal"><div class="stat-icon teal">📊</div><div class="stat-val">${creditScore}</div><div class="stat-label">Credit Score</div></div>
      <div class="stat-card gold"><div class="stat-icon gold">📅</div><div class="stat-val">Mar 15</div><div class="stat-label">Next Draw</div></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">My Next Payment</div></div>
        <div class="card-body">
          <div class="info-box info mb-12"><div class="info-box-title">📅 Due March 15, 2024</div><div class="info-box-text">Bishoftu Premium Weekly — Cycle 9 — ETB 2,000</div></div>
          <button class="btn btn-primary" style="width:100%" onclick="showPaymentModal()">Pay Now</button>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Upcoming Draw</div></div>
        <div class="card-body" style="text-align:center">
          <div style="font-family:var(--font-head);font-size:28px;font-weight:800;color:var(--navy);margin-bottom:4px">March 22</div>
          <div class="text-sub text-sm mb-12">Bishoftu Weekly — Cycle 9</div>
          <div style="background:rgba(5,150,105,.08);border-radius:8px;padding:12px;margin-bottom:12px">
            <div class="text-xs text-sub">Prize Pool</div>
            <div style="font-family:var(--font-head);font-size:24px;font-weight:800;color:var(--green)">ETB 36,000</div>
          </div>
          <button class="btn btn-teal" onclick="openVideoRoom()">📺 Join Session</button>
        </div>
      </div>
    </div>
    <div class="card mt-16">
      <div class="card-header"><div class="card-title">Recent Activity</div></div>
      <div class="card-body">
        <div class="timeline">
          <div class="timeline-item"><div class="timeline-dot green"></div><div class="timeline-time">Mar 8, 2024</div><div class="timeline-text">Payment of <strong>ETB 2,000</strong> confirmed — Bishoftu Weekly Cycle 8 via Bank of Abyssinia</div></div>
          <div class="timeline-item"><div class="timeline-dot teal"></div><div class="timeline-time">Mar 9, 2024</div><div class="timeline-text">Attended live draw session — Cycle 8 winner: <strong>Girma Wolde</strong></div></div>
          <div class="timeline-item"><div class="timeline-dot gold"></div><div class="timeline-time">Mar 9, 2024</div><div class="timeline-text">Credit score updated to <strong>${creditScore}</strong> (+2.5 points)</div></div>
        </div>
      </div>
    </div>
  `;
}
