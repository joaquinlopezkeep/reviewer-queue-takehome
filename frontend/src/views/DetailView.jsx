import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useStore } from '../store'
import { fetchItem, NotFoundError } from '../api'
import ItemDetail from '../components/ItemDetail'

export default function DetailView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { selected, error, selectItem, handleAction } = useStore()
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selected?.id === id) return
    setLoading(true)
    fetchItem(id)
      .then(item => { selectItem(item); setLoading(false) })
      .catch(err => {
        if (err instanceof NotFoundError) setNotFound(true)
        else useStore.setState({ error: err.message })
        setLoading(false)
      })
  }, [id])

  async function onAction(itemId, action) {
    await handleAction(itemId, action)
    const updated = useStore.getState().selected
    if (updated && ['approved', 'rejected', 'escalated'].includes(updated.status)) {
      navigate('/')
    }
  }

  if (notFound) {
    return (
      <div style={styles.layout}>
        <div style={styles.notFound}>
          <p>Item <strong>{id}</strong> not found.</p>
          <Link to="/">← Back to queue</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.layout}>
      <header style={styles.header}>
        <Link to="/" style={styles.back}>← Queue</Link>
        {error && <span style={styles.error}>{error}</span>}
      </header>
      {loading
        ? <div style={styles.loading}>Loading...</div>
        : <ItemDetail item={selected} onAction={onAction} />
      }
    </div>
  )
}

const styles = {
  layout: { minHeight: '100vh', fontFamily: 'system-ui, sans-serif' },
  header: {
    display: 'flex', alignItems: 'center', gap: 16,
    padding: '12px 20px', borderBottom: '1px solid #e5e7eb', background: '#f9fafb',
  },
  back: { fontSize: 14, color: '#2563eb', textDecoration: 'none' },
  error: {
    fontSize: 13, color: '#dc2626', background: '#fef2f2',
    padding: '4px 10px', borderRadius: 4,
  },
  loading: { padding: 32, color: '#9ca3af', fontSize: 14 },
  notFound: { padding: 32, fontSize: 14 },
}
