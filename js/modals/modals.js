// ══════════════════════════════════════════════════════ MODALS
function openModal(title, body, footer='') {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = body;
  document.getElementById('modalFooter').innerHTML = footer;
  document.getElementById('modalOverlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}
document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });

function showCreateEqubModal() {
  showCreateEqubWizard();
  return;
  openModal('Create New Equb Group', `
    <div class="form-row">
      <div class="form-group"><label class="form-label">Equb Name</label><input class="form-input" id="newEqubName" placeholder="e.g., Bishoftu Premium Weekly"></div>
      <div class="form-group"><label class="form-label">Equb Type</label><select class="form-select"><option>WEEKLY</option><option>MONTHLY</option><option>CUSTOM</option></select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Min Contribution (ETB)</label><input class="form-input" type="number" placeholder="2000"></div>
      <div class="form-group"><label class="form-label">Max Members</label><input class="form-input" type="number" placeholder="20"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Start Date</label><input class="form-input" type="date"></div>
      <div class="form-group"><label class="form-label">Draw Method</label><select class="form-select"><option>RANDOM_LOTTERY</option><option>BIDDING</option><option>HYBRID</option></select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Penalty Rate (%)</label><input class="form-input" type="number" value="1.0"></div>
      <div class="form-group"><label class="form-label">Branch</label><select class="form-select"><option>Bishoftu</option><option>Dessie</option></select></div>
    </div>
    <div class="form-group">
      <label class="form-label">Enable Bidding (Seleme)</label>
      <select class="form-select"><option>No</option><option>Yes</option></select>
    </div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="createEqub()">Create Equb</button>`);
}

function showAddMemberModal() {
  showRegisterMemberWizard();
  return;
  openModal('Register New Member', `
    <div class="form-row">
      <div class="form-group"><label class="form-label">Full Name (English)</label><input class="form-input" id="newMemberName" placeholder="e.g., Abebe Girma"></div>
      <div class="form-group"><label class="form-label">Full Name (Amharic)</label><input class="form-input" placeholder="አበበ ጊርማ"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Phone Number</label><input class="form-input" placeholder="+251911234567"></div>
      <div class="form-group"><label class="form-label">Email Address</label><input class="form-input" type="email" placeholder="email@example.com"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">National ID</label><input class="form-input" placeholder="Kebele ID / Passport / Fayda"></div>
      <div class="form-group"><label class="form-label">Date of Birth</label><input class="form-input" type="date"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Gender</label><select class="form-select"><option>MALE</option><option>FEMALE</option><option>OTHER</option></select></div>
      <div class="form-group"><label class="form-label">Occupation</label><select class="form-select"><option>Merchant</option><option>Civil Servant</option><option>Teacher</option><option>Engineer</option><option>Doctor</option><option>Entrepreneur</option></select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">BoA Account Number</label><input class="form-input" placeholder="Bank of Abyssinia Account No."></div>
      <div class="form-group"><label class="form-label">Branch</label><select class="form-select"><option>Bishoftu</option><option>Dessie</option></select></div>
    </div>
    <div class="form-group"><label class="form-label">Referral Code (Optional)</label><input class="form-input" placeholder="e.g., REF001"></div>
    <div class="kyc-doc-preview">📎 Upload KYC Documents (ID, Address Proof, Selfie) <div class="text-xs text-sub mt-4">JPEG/PNG — Max 5MB each</div></div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="addMember()">Register Member</button>`);
}

function showEqubDetail(id) {
  const e = state.data.equbs().find(x=>x.id===id);
  if(!e) return;
  openModal(e.name, `
    <div class="flex items-center gap-8 mb-16">
      <span class="badge badge-green">${e.status}</span>
      <span class="badge badge-navy">${e.type}</span>
      ${e.bidding_enabled?`<span class="badge badge-gold">SELEME</span>`:''}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
      ${[
        {l:'Code',v:e.code},{l:'Branch',v:e.branch},
        {l:'Members',v:`${e.members_enrolled}/${e.max_members}`},
        {l:'Min Contribution',v:`ETB ${Number(e.min_contribution).toLocaleString()}`},
        {l:'Cycle Progress',v:`${e.current_cycle} / ${e.total_cycles}`},
        {l:'Pool Balance',v:`ETB ${Number(e.pool_balance).toLocaleString()}`},
        {l:'Draw Method',v:e.draw_method.replace('_',' ')},
        {l:'Penalty Rate',v:`${e.penalty_rate}% per day`},
        {l:'Next Draw',v:e.next_draw||'TBD'},
        {l:'Start Date',v:e.start_date},
      ].map(f=>`<div style="background:var(--slate);border-radius:8px;padding:10px"><div class="text-xs text-sub">${f.l}</div><div class="font-bold">${f.v}</div></div>`).join('')}
    </div>
    <div class="progress-bar mb-4" style="height:10px"><div class="progress-fill pf-teal" style="width:${Math.round(e.current_cycle/e.total_cycles*100)}%"></div></div>
    <div class="text-xs text-sub text-center">${Math.round(e.current_cycle/e.total_cycles*100)}% complete</div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Close</button>${['SUPER_ADMIN','EQUB_MANAGER'].includes(state.role)?`<button class="btn btn-primary" onclick="closeModal();toast('Navigating to draw management','success');setTimeout(()=>showPage('draws'),300)">Manage Draw</button>`:''}`);
}

function showMemberDetail(id) {
  const m = state.data.members().find(x=>x.id===id);
  if(!m) return;
  openModal(m.name_en, `
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
      <div class="mc-avatar" style="width:56px;height:56px;font-size:20px">${m.name_en.split(' ').map(n=>n[0]).join('')}</div>
      <div>
        <div style="font-family:var(--font-head);font-size:16px;font-weight:700">${m.name_en}</div>
        <div class="text-sub">${m.name_am||''}</div>
        <div style="display:flex;gap:6px;margin-top:4px">
          <span class="badge ${m.status==='ACTIVE'?'badge-green':m.status==='SUSPENDED'?'badge-red':'badge-amber'}">${m.status}</span>
          <span class="badge ${m.kyc==='APPROVED'?'badge-teal':'badge-gold'}">${m.kyc}</span>
        </div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      ${[
        {l:'Member Code',v:m.code},{l:'Phone',v:m.phone},
        {l:'Email',v:m.email},{l:'Occupation',v:m.occupation},
        {l:'Branch',v:m.branch},{l:'Joined',v:m.joined},
        {l:'Contributions Paid',v:m.contributions_paid},{l:'Overdue',v:m.contributions_due},
        {l:'Credit Score',v:m.credit_score},{l:'Referral Code',v:m.referral},
      ].map(f=>`<div style="background:var(--slate);border-radius:8px;padding:10px"><div class="text-xs text-sub">${f.l}</div><div class="font-bold">${f.v}</div></div>`).join('')}
    </div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Close</button>${state.role==='SUPER_ADMIN'?`<button class="btn btn-red" onclick="toggleMemberStatus('${m.id}');closeModal()">${m.status==='SUSPENDED'?'Unsuspend':'Suspend'}</button>`:''}`);
}

function showScheduleDrawModal() {
  openModal('Schedule Draw Event', `
    <div class="form-group"><label class="form-label">Equb Group</label>
      <select class="form-select" id="schedEqub">
        ${state.data.equbs().filter(e=>e.status==='ACTIVE').map(e=>`<option>${e.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Scheduled Date *</label><input class="form-input" id="schedDate" type="date"></div>
      <div class="form-group"><label class="form-label">Scheduled Time *</label><input class="form-input" id="schedTime" type="time" value="15:00"></div>
    </div>
    <div class="form-group"><label class="form-label">Draw Method</label>
      <select class="form-select" id="schedMethod"><option>RANDOM_LOTTERY</option><option>BIDDING</option></select>
    </div>
    <div class="info-box info"><div class="info-box-title">📹 Video Session</div><div class="info-box-text">A video session will be automatically created and members notified 48h before the draw.</div></div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-gold" onclick="scheduleDraw()">Schedule Draw</button>`);
}

function showManualPaymentModal() {
  openModal('Record Manual Payment', `
    <div class="form-group"><label class="form-label">Member</label>
      <select class="form-select" id="manPayMember">${state.data.members().filter(m=>m.status==='ACTIVE').map(m=>`<option value="${m.id}">${m.name_en}</option>`).join('')}</select>
    </div>
    <div class="form-group"><label class="form-label">Equb Group</label>
      <select class="form-select" id="manPayEqub">${state.data.equbs().filter(e=>e.status==='ACTIVE').map(e=>`<option>${e.name}</option>`).join('')}</select>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Amount (ETB) *</label><input class="form-input" id="manPayAmount" type="number" placeholder="2000"></div>
      <div class="form-group"><label class="form-label">Payment Channel</label>
        <select class="form-select" id="manPayChannel"><option>Bank of Abyssinia</option><option>Telebirr</option><option>CBE Birr</option><option>Cash</option></select>
      </div>
    </div>
    <div class="form-group"><label class="form-label">Bank Reference / Receipt No. *</label><input class="form-input" id="manPayRef" placeholder="e.g., BOA-2024-00000"></div>
    <div class="form-group"><label class="form-label">Payment Date *</label><input class="form-input" id="manPayDate" type="date"></div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="recordPayment()">Record Payment</button>`);
}

function showPaymentModal() {
  if (typeof showPaymentCheckoutStepper === 'function') {
    showPaymentCheckoutStepper();
    return;
  }
  openModal('Make Payment', `
    <div class="info-box info mb-16">
      <div class="info-box-title">💳 Upcoming Payment</div>
      <div class="info-box-text">Bishoftu Premium Weekly — Cycle 9 — ETB 2,000 due March 15, 2024</div>
    </div>
    <div class="form-group"><label class="form-label">Payment Method</label>
      <select class="form-select">
        <option>Bank of Abyssinia (BoA)</option>
        <option>Telebirr</option>
        <option>CBE Birr</option>
      </select>
    </div>
    <div class="form-group"><label class="form-label">Amount (ETB)</label><input class="form-input" type="number" value="2000" readonly></div>
    <div class="info-box warn"><div class="info-box-title">⚠️ Payment Deadline</div><div class="info-box-text">Payments after March 15 will incur a 1% per day late fee.</div></div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="makePayment()">Confirm Payment — ETB 2,000</button>`);
}
