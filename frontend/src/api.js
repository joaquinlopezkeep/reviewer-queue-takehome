const BASE = 'http://localhost:8000'

export async function fetchQueue() {
  const res = await fetch(`${BASE}/items`)
  if (!res.ok) throw new Error('Failed to load queue')
  return res.json()
}

export async function fetchItem(id) {
  const res = await fetch(`${BASE}/items/${id}`)
  if (res.status === 404) throw new NotFoundError()
  if (!res.ok) throw new Error('Failed to load item')
  return res.json()
}

export async function performAction(id, action) {
  const res = await fetch(`${BASE}/items/${id}/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.detail || 'Action failed')
  }
  return res.json()
}

export class NotFoundError extends Error {
  constructor() {
    super('Not found')
    this.name = 'NotFoundError'
  }
}
