/**
 * API helper - all calls go through Vite proxy to http://localhost:5000
 */

const BASE_URL = '/api';

async function request(method, endpoint, body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data;
}

// ─── Customer API ───────────────────────────────────────────────────────────
export const customersApi = {
  upload: (customers) => request('POST', '/customers/upload', { customers }),
  loadSample: () => request('POST', '/customers/sample'),
  getAll: () => request('GET', '/customers'),
  deleteAll: () => request('DELETE', '/customers'),
};

// ─── Segments API ────────────────────────────────────────────────────────────
export const segmentsApi = {
  calculate: () => request('POST', '/segments/calculate'),
  getSummary: () => request('GET', '/segments/summary'),
};

// ─── Campaigns API ───────────────────────────────────────────────────────────
export const campaignsApi = {
  getAll: () => request('GET', '/campaigns'),
  create: (campaign) => request('POST', '/campaigns', campaign),
  send: (id, data) => request('PUT', `/campaigns/${id}/send`, data),
};
