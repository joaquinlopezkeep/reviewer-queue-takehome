import { create } from 'zustand'
import { fetchQueue, performAction } from './api'

export const useStore = create((set, get) => ({
  items: null,
  selected: null,
  error: null,

  loadQueue: async () => {
    try {
      const items = await fetchQueue()
      set({ items, error: null })
    } catch {
      set({ error: 'Failed to load queue. Is the backend running?' })
    }
  },

  selectItem: (item) => set({ selected: item }),

  handleAction: async (itemId, action) => {
    try {
      const updated = await performAction(itemId, action)
      set({ selected: updated, error: null })
      await get().loadQueue()
    } catch (e) {
      set({ error: e.message })
    }
  },
}))
