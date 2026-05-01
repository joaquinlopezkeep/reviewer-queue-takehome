import { beforeEach, describe, it, expect, vi } from 'vitest'
import { act } from 'react'
import { useStore } from './store'

const seedItems = [
  {
    id: 'RV-1024',
    title: 'Wire transfer limit increase',
    risk_level: 'high',
    customer_tier: 'priority',
    status: 'unassigned',
    submitted_at: '2026-04-02T08:15:00Z',
    notes_count: 2,
    summary: 'Customer requested a transfer limit increase.',
    assigned_reviewer: null,
  },
]

beforeEach(() => {
  vi.restoreAllMocks()
  useStore.setState({ items: null, selected: null, error: null })
})

describe('loadQueue', () => {
  it('populates items on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => seedItems,
    }))

    await act(async () => { await useStore.getState().loadQueue() })

    expect(useStore.getState().items).toEqual(seedItems)
    expect(useStore.getState().error).toBeNull()
  })

  it('sets error on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: false }))

    await act(async () => { await useStore.getState().loadQueue() })

    expect(useStore.getState().error).toBeTruthy()
    expect(useStore.getState().items).toBeNull()
  })
})

describe('handleAction', () => {
  it('updates selected to in_review after claim', async () => {
    const updated = { ...seedItems[0], status: 'in_review', assigned_reviewer: 'alex' }
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => updated })
      .mockResolvedValueOnce({ ok: true, json: async () => [updated] })
    )

    await act(async () => { await useStore.getState().handleAction('RV-1024', 'claim') })

    expect(useStore.getState().selected.status).toBe('in_review')
  })

  it('reloads queue after action', async () => {
    const updated = { ...seedItems[0], status: 'approved', assigned_reviewer: 'alex' }
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => updated })
      .mockResolvedValueOnce({ ok: true, json: async () => [] })
    vi.stubGlobal('fetch', fetchMock)

    await act(async () => { await useStore.getState().handleAction('RV-1024', 'approve') })

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(useStore.getState().items).toEqual([])
  })

  it('sets error on action failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: false,
      json: async () => ({ detail: 'Cannot claim item with status in_review' }),
    }))

    await act(async () => { await useStore.getState().handleAction('RV-1024', 'claim') })

    expect(useStore.getState().error).toBeTruthy()
  })
})
