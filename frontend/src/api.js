const API_ROOT = '/api/v1'

async function request(path, options = {}) {
  const response = await fetch(`${API_ROOT}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new Error(payload.detail || 'Request failed.')
  }

  return response.json()
}

export function getDashboardStats(date) {
  return request(`/dashboard/stats?date=${date}`)
}

export function getLog(date) {
  return request(`/logs/${date}`)
}

export function submitLog(payload) {
  return request('/logs/submit', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateBriefPointers(date, pointers) {
  return request(`/logs/${date}/brief`, {
    method: 'PATCH',
    body: JSON.stringify({ pointers }),
  })
}

export function getCompare(anchorDate, period = 'week') {
  return request(`/compare?anchor_date=${anchorDate}&period=${period}`)
}

export function getGoals() {
  return request('/goals')
}

export function createGoal(payload) {
  return request('/goals', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateGoal(goalId, payload) {
  return request(`/goals/${goalId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function getSettings() {
  return request('/settings')
}

export function updateSettings(payload) {
  return request('/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}
