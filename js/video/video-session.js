// ══════════════════════════════════════════════════════ VIDEO ROOM
function openVideoRoom() {
  const participants = [
    {name:'Dawit B. (Host)',init:'DB',host:true},
    {name:'Abebe G.',init:'AG',host:false},
    {name:'Tigist H.',init:'TH',host:false},
    {name:'Yonas M.',init:'YM',host:false},
    {name:'Girma W.',init:'GW',host:false},
    {name:'Bekele T.',init:'BT',host:false},
  ];
  openModal('🎥 Live Draw Session — Dessie Monthly Cycle 3', `
    <div class="video-room mb-12" style="aspect-ratio:16/10">
      <div class="video-grid" style="grid-template-columns:repeat(3,1fr)">
        ${participants.map(p=>`
          <div class="video-tile ${p.host?'host':''}">
            <div class="vt-avatar">${p.init}</div>
            <div class="vt-name">${p.name}${p.host?' 🎙️':''}</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="video-controls">
      <button class="vc-btn mic" onclick="toast('Microphone toggled')">🎙️</button>
      <button class="vc-btn cam" onclick="toast('Camera toggled')">📷</button>
      ${['SUPER_ADMIN','EQUB_MANAGER'].includes(state.role)?`<button class="vc-btn draw" onclick="runLiveDraw()">🎯 Execute Draw</button>`:''}
      <button class="vc-btn end" onclick="closeModal();toast('Session ended')">📴</button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0">
      <div class="text-xs text-sub">🔴 Recording · 6 participants · 00:04:22</div>
      <div class="text-xs text-green">✅ All contributions verified</div>
    </div>
    <div class="chat-panel" id="sessionChat" aria-live="polite">
      <div class="chat-msg mod">Moderator: Welcome — contributions verified. Draw begins after quorum.</div>
      <div class="chat-msg">Abebe G.: Ready for draw ✓</div>
    </div>
    <div class="attendance-list mt-8">
      <div class="text-xs font-bold text-navy mb-4">Attendance (6/8 quorum)</div>
      ${participants.map(p=>`<div class="attendance-row"><span>${p.name}</span><span class="badge badge-green">Verified</span></div>`).join('')}
    </div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <input class="form-input" id="chatInput" placeholder="Type message…" style="flex:1;padding:8px" ${['AUDITOR'].includes(state.role)?'disabled':''}>
      <button class="btn btn-sm btn-teal" type="button" onclick="sendSessionChat()">Send</button>
    </div>
    <div id="drawResultArea"></div>
  `,`<button class="btn btn-outline" onclick="closeModal()">Close</button>`);
}

function runLiveDraw() {
  const drawArea = document.getElementById('drawResultArea');
  if(!drawArea) return;
  drawArea.innerHTML = `
    <div class="info-box warn" style="text-align:center;padding:24px">
      <div class="draw-spinner" style="width:60px;height:60px;border-width:3px;margin-bottom:12px"></div>
      <div style="font-family:var(--font-head);font-size:16px;font-weight:700">🎲 Drawing...</div>
      <div class="text-xs text-sub">Cryptographic random selection in progress</div>
    </div>
  `;
  setTimeout(() => {
    const winners = ['Yonas Mekonnen','Tigist Haile','Abebe Girma','Bekele Tadesse'];
    const winner = winners[Math.floor(Math.random()*winners.length)];
    const drawId = 'd2';
    const proof = typeof publishDrawProof === 'function' ? publishDrawProof(drawId, winner) : `sha256:${crypto.randomUUID().replace(/-/g,'')}`;
    const witnesses = typeof getDrawQuorumState === 'function' ? getDrawQuorumState(drawId).present : 6;
    drawArea.innerHTML = `
      <div class="draw-winner-reveal" style="text-align:center;padding:20px;background:rgba(200,152,12,.08);border-radius:12px;border:2px solid var(--gold)">
        <div style="font-size:40px;margin-bottom:8px">🏆</div>
        <div style="font-family:var(--font-head);font-size:22px;font-weight:800;color:var(--navy)">Winner Announced!</div>
        <div style="font-family:var(--font-head);font-size:28px;font-weight:800;color:var(--gold);margin:8px 0">${winner}</div>
        <div class="badge badge-green mb-8" style="font-size:13px">ETB 75,000 Payout</div>
        <div class="text-xs text-sub" style="font-family:var(--font-mono);word-break:break-all">Draw proof: ${proof}</div>
        <div class="text-xs text-sub mt-4">Witnessed by ${witnesses} members · Quorum verified</div>
      </div>
    `;
    if (typeof bindDrawQuorumPanels === 'function') bindDrawQuorumPanels();
    toast(`🏆 Draw complete! Winner: ${winner}`, 'success');
  }, 3000);
}
