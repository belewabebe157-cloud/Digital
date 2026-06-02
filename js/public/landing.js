/**
 * Public landing — preloader, activity feed, demo draw (single index.html).
 */
(function () {
  const poolLogs = [
    { source: 'RECON', text: 'Daily reconciliation: 47/47 matched.' },
    { source: 'BoA', text: 'Sandbox payment channel connected.' },
    { source: 'DRAW', text: 'Next live draw session scheduled.' },
    { source: 'KYC', text: '2 applications pending review.' },
  ];
  const members = ['Abebe Girma', 'Tigist Haile', 'Bekele Tadesse', 'Dawit Wolde', 'Yonas Mekonnen'];
  let loadPercent = 0;
  let landingReady = false;

  window.goGuest = function goGuest() {
    try {
      localStorage.setItem('equb_role', 'GUEST');
    } catch (e) {
      alert('Use a local HTTP server (serve.ps1) for storage.');
      return;
    }
    if (window.Site) Site.enterApp('GUEST');
  };

  window.triggerDrawSim = function triggerDrawSim() {
    appendLog('DRAW', 'Spinning cryptographic lottery (demo)…');
    setTimeout(() => {
      const winner = members[Math.floor(Math.random() * members.length)];
      appendLog('WINNER', winner + ' selected for cycle payout (simulated).');
    }, 1200);
  };

  function appendLog(source, msg) {
    const feed = document.getElementById('landing-ledger');
    if (!feed) return;
    const item = document.createElement('div');
    item.className = 'p-2 rounded bg-emerald-950/20 border border-emerald-500/20 text-emerald-300 flex flex-col gap-0.5';
    item.innerHTML = '<span class="text-white text-[9px] uppercase font-bold">[' + source + ']</span><span>' + msg + '</span>';
    feed.insertBefore(item, feed.firstChild);
  }

  function populateInitialLogs() {
    const feed = document.getElementById('landing-ledger');
    if (!feed) return;
    feed.innerHTML = '';
    poolLogs.forEach(log => {
      const item = document.createElement('div');
      item.className = 'p-2 rounded bg-zinc-950/40 border border-emerald-950 text-gray-400 flex flex-col gap-0.5';
      item.innerHTML = '<span class="text-lv-gold text-[9px] uppercase font-bold">[' + log.source + ']</span><span>' + log.text + '</span>';
      feed.appendChild(item);
    });
  }

  function runPreloaderLoop() {
    const bar = document.getElementById('load-progress-bar');
    const percentLabel = document.getElementById('load-percent');
    const statusLabel = document.getElementById('load-status');
    if (!bar || !percentLabel || !statusLabel) return;
    loadPercent = 0;
    const steps = [
      { limit: 35, text: 'Loading auth & roles…', id: 'badge-boa' },
      { limit: 70, text: 'Connecting payment simulators…', id: 'badge-telebirr' },
      { limit: 100, text: 'Ready — continue to sign in', id: 'badge-kyc' },
    ];
    const iv = setInterval(() => {
      if (loadPercent >= 100) {
        clearInterval(iv);
        statusLabel.innerHTML = '🌟 Demo environment ready';
        ['badge-boa', 'badge-telebirr', 'badge-kyc'].forEach(id => {
          const el = document.getElementById(id);
          const dot = document.getElementById(id + '-dot');
          if (el && dot) {
            el.className = 'flex flex-col items-center justify-center p-2.5 bg-lv-emeraldDark/40 rounded-xl border border-emerald-500/30 text-center';
            dot.className = 'w-2 h-2 rounded-full bg-emerald-400 mb-1 animate-pulse';
          }
        });
        return;
      }
      loadPercent += Math.floor(Math.random() * 10) + 4;
      if (loadPercent > 100) loadPercent = 100;
      bar.style.width = loadPercent + '%';
      percentLabel.textContent = loadPercent + '%';
      const step = steps.find(s => loadPercent <= s.limit);
      if (step) {
        statusLabel.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-lv-gold animate-pulse"></span> ' + step.text;
        const badge = document.getElementById(step.id);
        const dot = document.getElementById(step.id + '-dot');
        if (badge && dot) {
          badge.className = 'flex flex-col items-center justify-center p-2.5 bg-lv-emeraldDark/40 rounded-xl border border-emerald-500/30 text-center';
          dot.className = 'w-2 h-2 rounded-full bg-emerald-500 mb-1 animate-pulse';
        }
      }
    }, 380);
  }

  window.initLandingPage = function initLandingPage() {
    if (landingReady) return;
    landingReady = true;
    runPreloaderLoop();
    populateInitialLogs();
    setInterval(() => {
      const m = members[Math.floor(Math.random() * members.length)];
      const src = ['BoA', 'MEMBER', 'EQUB'][Math.floor(Math.random() * 3)];
      appendLog(src, 'Activity update for ' + m.split(' ')[0] + '…');
    }, 9000);
  };

})();
