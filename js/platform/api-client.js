// ══════════════════════════════════════════════════════ API CLIENT (§7.2)
const ApiClient = {
  baseUrl: '/api/v1',
  async request(method, path, body) {
    await new Promise(r => setTimeout(r, 120));
    const requestId = 'req_' + Math.random().toString(36).slice(2, 10);
    try {
      let data = null;
      if (path.includes('/members') && method === 'GET') data = state.data.members();
      else if (path.includes('/equbs') && method === 'GET') data = state.data.equbs();
      else if (path.includes('/transactions') && method === 'GET') data = state.data.transactions();
      else data = { ok: true, path, method };
      return { success: true, data, meta: { requestId, timestamp: new Date().toISOString(), version: '1.0.0' }, errors: [] };
    } catch (e) {
      return { success: false, data: null, meta: { requestId }, errors: [{ code: 'INTERNAL', message: String(e.message || e) }] };
    }
  },
  get: (path) => ApiClient.request('GET', path),
  post: (path, body) => ApiClient.request('POST', path, body),
};
