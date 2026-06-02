// ══════════════════════════════════════════════════════ ACTIONS
function createEqub() {
  if (!validateRequired(['newEqubName'])) { toast('Please fill in all required fields','error'); return; }
  const name = document.getElementById('newEqubName').value;
  const equbs = state.data.equbs();
  const newEqub = {id:'e'+(equbs.length+1),code:`EQ-2024-00${equbs.length+1}`,name,type:'WEEKLY',status:'DRAFT',cycle_days:7,min_contribution:2000,max_members:20,total_cycles:20,current_cycle:0,start_date:'',members_enrolled:0,pool_balance:0,next_draw:null,draw_method:'RANDOM_LOTTERY',bidding_enabled:false,branch:'Bishoftu',manager:'Equb Manager',collection_rate:0,penalty_rate:1.0};
  equbs.push(newEqub);
  LS.set('equb_equbs', equbs);
  addAudit('SUPER_ADMIN','EQUB_CREATED','Equb',`Created Equb ${newEqub.code}: ${name}`);
  closeModal();
  toast('Equb group created successfully!','success');
  setTimeout(()=>showPage('equbs'),300);
}

function addMember() {
  if (!validateRequired(['newMemberName'])) { toast('Please fill in all required fields','error'); return; }
  const name = document.getElementById('newMemberName').value;
  const members = state.data.members();
  const newMember = {id:'m'+(members.length+1),code:`LV-2024-000${members.length+1}`,name_en:name,name_am:'',phone:'',email:'',dob:'',gender:'MALE',occupation:'',status:'PENDING_KYC',credit_score:0,branch:'Bishoftu',kyc:'UNDER_REVIEW',referral:`REF00${members.length+1}`,joined:new Date().toISOString().split('T')[0],contributions_paid:0,contributions_due:0};
  members.push(newMember);
  LS.set('equb_members', members);
  const kyc = state.data.kyc();
  kyc.push({id:'k'+(kyc.length+1),member:name,submitted:new Date().toISOString().split('T')[0],status:'UNDER_REVIEW',doc_id:'Pending',doc_address:'Pending',doc_bank:'Pending',risk:'LOW'});
  LS.set('equb_kyc', kyc);
  addAudit('SUPER_ADMIN','MEMBER_REGISTERED','Member',`Registered new member: ${name}`);
  closeModal();
  toast('Member registered — KYC review required','success');
  setTimeout(()=>showPage('members'),300);
}

function toggleMemberStatus(id) {
  const members = state.data.members();
  const m = members.find(x=>x.id===id);
  if(!m) return;
  const old = m.status;
  m.status = m.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
  LS.set('equb_members', members);
  addAudit('SUPER_ADMIN', m.status==='SUSPENDED'?'MEMBER_SUSPENDED':'MEMBER_REACTIVATED','Member',`${m.status==='SUSPENDED'?'Suspended':'Reactivated'} member ${m.name_en}`);
  toast(`Member ${m.status === 'SUSPENDED' ? 'suspended' : 'reactivated'}`, m.status==='SUSPENDED'?'warning':'success');
  showPage('members');
}

function approveKyc(id) {
  const kyc = state.data.kyc();
  const item = kyc.find(k=>k.id===id);
  if(!item) return;
  const members = state.data.members();
  const member = members.find(m=>m.name_en===item.member);
  if(member) { member.status='ACTIVE'; member.kyc='APPROVED'; LS.set('equb_members', members); }
  kyc.splice(kyc.indexOf(item),1);
  LS.set('equb_kyc', kyc);
  addAudit('COMPLIANCE_OFFICER','KYC_APPROVED','Member',`Approved KYC for ${item.member}`);
  toast(`KYC approved for ${item.member}`,'success');
  showPage('kyc');
}

function rejectKyc(id) {
  const kyc = state.data.kyc();
  const item = kyc.find(k=>k.id===id);
  if(!item) return;
  item.status = 'REJECTED';
  LS.set('equb_kyc', kyc);
  addAudit('COMPLIANCE_OFFICER','KYC_REJECTED','Member',`Rejected KYC for ${item.member}`);
  toast(`KYC rejected for ${item.member}`,'error');
  showPage('kyc');
}

function requestKycInfo(id) {
  const kyc = state.data.kyc();
  const item = kyc.find(k=>k.id===id);
  if(item) { item.status='REQUIRES_INFO'; LS.set('equb_kyc',kyc); }
  toast('Request for additional information sent','warning');
  showPage('kyc');
}

function approveTransaction(id) {
  const txs = state.data.transactions();
  const t = txs.find(x=>x.id===id);
  if(t) { t.status='COMPLETED'; t.date=new Date().toISOString().split('T')[0]; t.ref='BOA-'+Date.now(); LS.set('equb_transactions',txs); }
  addAudit('ACCOUNTANT','TRANSACTION_APPROVED','Transaction',`Approved transaction ${id}`);
  toast('Transaction approved','success');
  showPage('transactions');
}

function scheduleDraw() {
  if (!validateRequired(['schedDate', 'schedTime'])) {
    toast('Please enter a valid date and time.', 'error');
    return;
  }
  addAudit('EQUB_MANAGER','DRAW_SCHEDULED','Draw','Scheduled new draw event');
  closeModal();
  toast('Draw event scheduled — Members will be notified','success');
}

function recordPayment() {
  if (!validateRequired(['manPayAmount', 'manPayRef', 'manPayDate'])) {
    toast('Please fill in all required manual payment fields.', 'error');
    return;
  }
  addAudit('ACCOUNTANT','PAYMENT_RECORDED','Transaction','Manual payment recorded');
  closeModal();
  toast('Payment recorded successfully','success');
}

function makePayment() {
  closeModal();
  toast('Payment of ETB 2,000 submitted via Bank of Abyssinia. Confirmation pending.','success');
  addAudit('MEMBER','PAYMENT_SUBMITTED','Transaction','Member submitted payment ETB 2,000 — Cycle 9');
}

function runReconciliation() {
  toast('Reconciliation started — processing 47 transactions…','warning');
  setTimeout(()=>toast('✅ Reconciliation complete: 47/47 matched, 0 exceptions','success'),2500);
  addAudit('ACCOUNTANT','RECONCILIATION_RUN','Report','Manual reconciliation triggered');
}

function submitBid() {
  const discount = parseFloat(document.getElementById('bidDiscountInput')?.value||10);
  const currentBest = 15.5;
  if(discount <= currentBest) { toast(`Your bid (${discount}%) must exceed the current leader (${currentBest}%). Increase your discount to win.`,'error'); return; }
  const bids = state.data.bids();
  bids.push({id:'b'+(bids.length+1),draw:'d2',member:'Abebe Girma',discount_pct:discount,amount:50000*(1-discount/100),status:'SUBMITTED',timestamp:new Date().toLocaleString()});
  LS.set('equb_bids',bids);
  toast(`Sealed bid submitted — ${discount}% discount offered`,'success');
  closeModal();
  showPage('bidding');
}

function updateBidPreview() {
  const disc = parseFloat(document.getElementById('bidDiscountInput')?.value||10);
  const pool = 50000;
  const discAmt = pool * disc/100;
  const winner = pool - discAmt;
  const el = document.getElementById('bidPreview');
  if(el) {
    el.innerHTML = `<div class="info-box-title">You would receive: ETB ${winner.toLocaleString()}</div><div class="info-box-text">Discount: ETB ${discAmt.toLocaleString()} · Member share (70%): ETB ${(discAmt*.7).toLocaleString()} · Lakeview (30%): ETB ${(discAmt*.3).toLocaleString()}</div>`;
  }
}

function startDrawSession(id) {
  openVideoRoom();
}
function viewDrawRecording(id) {
  toast('Loading recording…');
  setTimeout(()=>toast('Recording loaded — 34 minutes, HD quality','success'),800);
}

function markAllRead() {
  const notifs = state.data.notifications();
  notifs.forEach(n=>n.read=true);
  LS.set('equb_notifications',notifs);
  toast('All notifications marked as read','success');
  showPage('notifications');
}
function readNotif(id) {
  const notifs = state.data.notifications();
  const n = notifs.find(x=>x.id===id);
  if(n) n.read=true;
  LS.set('equb_notifications',notifs);
  showPage('notifications');
}

function getNotificationTarget(n) {
  if (n.type === 'payment') return state.role === 'MEMBER' ? 'my_contributions' : 'transactions';
  if (n.type === 'draw') return 'draws';
  if (n.type === 'kyc') return 'kyc';
  if (n.type === 'system') {
    if (n.title.includes('Reconciliation')) return 'reconciliation';
    if (n.title.includes('Uptime')) return 'infra_health';
    return 'dashboard';
  }
  if (n.type === 'announcement') return 'announcements';
  return 'dashboard';
}

window.routeNotification = function(id) {
  const notifs = state.data.notifications();
  const n = notifs.find(x => x.id === id);
  if (!n) return;
  n.read = true;
  LS.set('equb_notifications', notifs);
  const target = getNotificationTarget(n);
  if (typeof canAccessPage === 'function' && canAccessPage(target)) {
    showPage(target);
    toast(`Navigated to ${PAGE_TITLES[target] || target}`, 'success');
  } else {
    toast(`You do not have permission to view the ${target} page.`, 'error');
  }
};

window.deleteNotif = function(id, event) {
  if (event) event.stopPropagation();
  const notifs = state.data.notifications();
  const idx = notifs.findIndex(x => x.id === id);
  if (idx > -1) {
    notifs.splice(idx, 1);
    LS.set('equb_notifications', notifs);
    toast('Notification deleted', 'success');
    showPage('notifications');
  }
};

function filterEqubs(btn, status) {
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  const equbs = state.data.equbs();
  const filtered = status==='all' ? equbs : equbs.filter(e=>e.status===status);
  const grid = document.getElementById('equbGrid');
  if(grid) {
    grid.innerHTML = filtered.map(e=>`
      <div class="equb-card" onclick="showEqubDetail('${e.id}')">
        <div class="ec-header">
          <div><div class="ec-name">${e.name}</div><div class="ec-meta">${e.code} · ${e.branch}</div></div>
          <span class="badge ${e.status==='ACTIVE'?'badge-green':e.status==='OPEN_FOR_ENROLLMENT'?'badge-teal':e.status==='COMPLETED'?'badge-gray':'badge-amber'}">${e.status.replace('_',' ')}</span>
        </div>
        <div class="progress-bar mb-8"><div class="progress-fill pf-teal" style="width:${Math.round(e.current_cycle/e.total_cycles*100)}%"></div></div>
        <div class="text-xs text-sub mb-16">Cycle ${e.current_cycle} of ${e.total_cycles}</div>
        <div class="ec-stats">
          <div class="ec-stat"><div class="ec-stat-val">${e.members_enrolled}</div><div class="ec-stat-label">Members</div></div>
          <div class="ec-stat"><div class="ec-stat-val">${(e.min_contribution/1000).toFixed(0)}K</div><div class="ec-stat-label">Min ETB</div></div>
          <div class="ec-stat"><div class="ec-stat-val">${e.collection_rate}%</div><div class="ec-stat-label">Collected</div></div>
        </div>
      </div>
    `).join('');
    if(!filtered.length) grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--sub)">No equbs found for this filter</div>`;
  }
}

function filterMembersTable(q) {
  const rows = document.querySelectorAll('#membersTable tbody tr');
  rows.forEach(r => {
    r.style.display = r.textContent.toLowerCase().includes(q.toLowerCase()) ? '' : 'none';
  });
}

function filterMembersStatus(status) {
  const rows = document.querySelectorAll('#membersTable tbody tr');
  rows.forEach(r => {
    if (!status) { r.style.display = ''; return; }
    r.style.display = r.textContent.includes(status.replace('_',' ')) || r.innerHTML.includes(status) ? '' : 'none';
  });
}

function setNotifFilter(f) {
  state.notifFilter = f;
  showPage('notifications');
}

function ticketDetailHtml(id) {
  const t = state.data.support().find(x=>x.id===id);
  if (!t) return '<p>Ticket not found</p>';
  return `<p class="mb-8"><strong>${t.subject}</strong></p>
    <p class="text-sm text-sub mb-16">${t.member} (${t.code}) · ${t.category} · ${t.priority}</p>
    <div class="timeline">
      <div class="timeline-item"><div class="timeline-dot teal"></div><div class="timeline-text">Ticket opened ${t.created}</div></div>
      <div class="timeline-item"><div class="timeline-dot gold"></div><div class="timeline-text">CSO assigned — investigating</div></div>
    </div>
    <textarea class="form-textarea mt-16" rows="3" placeholder="Add internal note…"></textarea>
    <button class="btn btn-teal btn-sm mt-8" onclick="resolveTicket('${id}');closeDrawer()">Mark Resolved</button>`;
}

function resolveTicket(id) {
  const tickets = state.data.support();
  const t = tickets.find(x=>x.id===id);
  if (t) { t.status = 'CLOSED'; LS.set('equb_support', tickets); addAudit('CSO','TICKET_RESOLVED','Support',`Closed ticket ${id}: ${t.subject}`); }
  toast('Ticket resolved','success');
  showPage('support');
}

function showNewTicketModal() {
  openModal('Create Support Ticket', `
    <div class="form-group"><label class="form-label">Member</label>
      <select class="form-select" id="ticketMember">${state.data.members().map(m=>`<option>${m.name_en}</option>`).join('')}</select>
    </div>
    <div class="form-group"><label class="form-label">Subject</label><input class="form-input" id="ticketSubject"></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Category</label><select class="form-select" id="ticketCat"><option>PAYMENT</option><option>KYC</option><option>DRAW</option><option>ACCOUNT</option></select></div>
      <div class="form-group"><label class="form-label">Priority</label><select class="form-select" id="ticketPri"><option>MEDIUM</option><option>HIGH</option><option>LOW</option></select></div>
    </div>
  `, `<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="createTicket()">Create</button>`);
}

function createTicket() {
  const subject = document.getElementById('ticketSubject')?.value?.trim();
  if (!subject) { toast('Subject is required','error'); return; }
  const member = document.getElementById('ticketMember').value;
  const m = state.data.members().find(x=>x.name_en===member);
  const tickets = state.data.support();
  tickets.unshift({id:'tkt'+Date.now(),member, code:m?.code||'', subject, priority:document.getElementById('ticketPri').value, status:'OPEN', created:new Date().toISOString().split('T')[0], category:document.getElementById('ticketCat').value});
  LS.set('equb_support', tickets);
  closeModal();
  toast('Ticket created','success');
  showPage('support');
}

function sendSessionChat() {
  const input = document.getElementById('chatInput');
  const panel = document.getElementById('sessionChat');
  if (!input?.value.trim() || !panel) return;
  const div = document.createElement('div');
  div.className = 'chat-msg';
  div.textContent = (ROLES[state.role]?.user.split(' ')[0]||'You') + ': ' + input.value.trim();
  panel.appendChild(div);
  panel.scrollTop = panel.scrollHeight;
  input.value = '';
}

function addAudit(actor, action, entity, detail) {
  const logs = state.data.audit();
  const role = ROLES[state.role];
  logs.unshift({id:'a'+Date.now(),actor:role?role.user:actor,role:state.role,action,entity,detail,type:action.includes('READ')?'read':'write',time:new Date().toLocaleString()});
  if(logs.length > 50) logs.pop();
  LS.set('equb_audit',logs);
}
