import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import QueueList from '../components/QueueList'

export default function QueueView() {
  const { items, error, loadQueue, selectItem } = useStore()
  const navigate = useNavigate()

  useEffect(() => { loadQueue() }, [])

  function handleSelect(item) {
    selectItem(item)
    navigate(`/items/${item.id}`)
  }

  return (
    <div style={styles.layout}>
      <header style={styles.header}>
        <h1 style={styles.heading}>Reviewer Queue</h1>
        <span style={styles.reviewer}>Reviewing as <strong>alex</strong></span>
      </header>
      {error && <div style={styles.error}>{error}</div>}
      <QueueList items={items} onSelect={handleSelect} selectedId={null} />
    </div>
  )
}

const styles = {
  layout: { minHeight: '100vh', fontFamily: 'system-ui, sans-serif' },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 20px', borderBottom: '1px solid #e5e7eb', background: '#f9fafb',
  },
  heading: { margin: 0, fontSize: 18, fontWeight: 700 },
  reviewer: { fontSize: 13, color: '#6b7280' },
  error: {
    padding: '10px 20px', background: '#fef2f2',
    color: '#dc2626', borderBottom: '1px solid #fecaca', fontSize: 14,
  },
}
