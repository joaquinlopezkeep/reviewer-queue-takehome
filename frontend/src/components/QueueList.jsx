const RISK_COLORS = { high: '#dc2626', medium: '#d97706', low: '#16a34a' }

export default function QueueList({ items, onSelect, selectedId }) {
  if (items === null) return <div style={styles.state}>Loading queue...</div>
  if (items.length === 0) return <div style={styles.state}>No items in queue</div>

  return (
    <ul role="list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {items.map(item => (
        <li
          key={item.id}
          aria-selected={selectedId === item.id ? 'true' : 'false'}
          onClick={() => onSelect(item)}
          style={{
            ...styles.row,
            background: selectedId === item.id ? '#eff6ff' : 'white',
          }}
        >
          <div style={styles.rowTop}>
            <span style={styles.title}>{item.title}</span>
            <span style={{ ...styles.badge, color: RISK_COLORS[item.risk_level] }}>
              {item.risk_level}
            </span>
          </div>
          <div style={styles.meta}>
            {item.id} · {item.customer_tier} · {item.status}
            {item.assigned_reviewer && ` · ${item.assigned_reviewer}`}
          </div>
        </li>
      ))}
    </ul>
  )
}

const styles = {
  state: { padding: '24px 16px', color: '#9ca3af', fontSize: 14 },
  row: {
    padding: '12px 16px',
    cursor: 'pointer',
    borderBottom: '1px solid #e5e7eb',
  },
  rowTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontWeight: 600, fontSize: 14, lineHeight: 1.4 },
  badge: { fontSize: 11, fontWeight: 700, textTransform: 'uppercase', flexShrink: 0 },
  meta: { fontSize: 12, color: '#6b7280', marginTop: 4 },
}
