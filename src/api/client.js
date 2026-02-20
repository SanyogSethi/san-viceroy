const API_BASE = '/api'

function getToken() {
  return localStorage.getItem('sanviceroy_token')
}

function getHeaders(includeAuth = true) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (includeAuth && token) headers.Authorization = `Bearer ${token}`
  return headers
}

export async function api(endpoint, options = {}) {
  const { method = 'GET', body, auth = true } = options
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers: getHeaders(auth),
    ...(body && { body: JSON.stringify(body) }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || res.statusText || 'Request failed')
  return data
}

export const authApi = {
  register: (email, password) => api('/auth/register', { method: 'POST', body: { email, password }, auth: false }),
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  loginInfluencer: (influencerId, password = 'influencer') =>
    api('/auth/login', { method: 'POST', body: { influencerId, password }, auth: false }),
  me: () => api('/auth/me'),
}

export const missionsApi = {
  list: (status) => api(status ? `/missions?status=${status}` : '/missions'),
  create: (body) => api('/missions', { method: 'POST', body }),
  report: (id) => api(`/missions/${id}/report`, { method: 'PATCH' }),
  complete: (id) => api(`/missions/${id}/complete`, { method: 'PATCH' }),
}
