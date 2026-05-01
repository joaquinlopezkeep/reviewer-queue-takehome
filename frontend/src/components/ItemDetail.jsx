const TERMINAL = new Set(['approved', 'rejected', 'escalated'])

export default function ItemDetail({ item, onAction }) {
  if (!item) {
    return <div style={styles.empty}>Select an item from the queue to review it</div>
  }

  const isUnassigned = item.status === 'unassigned'
  const isInReview = item.status === 'in_review'
  const isTerminal = TERMINAL.has(item.status)

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{item.title}</h2>

      <div style={styles.meta}>
        <span style={styles.chip}>{item.risk_level} risk</span>
        <span style={styles.chip}>{item.customer_tier}</span>
        <span style={styles.chip}>{item.status}</span>
        {item.assigned_reviewer && <span style={styles.chip}>assigned: {item.assigned_reviewer}</span>}
      </div>

      <p style={styles.summary}>{item.summary}</p>

      <dl style={styles.dl}>
        <div style={styles.dlRow}>
          <dt>ID</dt><dd>{item.id}</dd>
        </div>
        <div style={styles.dlRow}>
          <dt>Submitted</dt>
          <dd>{new Date(item.submitted_at).toLocaleString()}</dd>
        </div>
        <div style={styles.dlRow}>
          <dt>Notes</dt><dd>{item.notes_count}</dd>
        </div>
      </dl>

      <div style={styles.actions}>
        {isUnassigned && (
          <button style={styles.btn} onClick={() => onAction(item.id, 'claim')}>
            Claim
          </button>
        )}
        {isInReview && (
          <>
            <button style={{ ...styles.btn, ...styles.btnGreen }} onClick={() => onAction(item.id, 'approve')}>
              Approve
            </button>
            <button style={{ ...styles.btn, ...styles.btnRed }} onClick={() => onAction(item.id, 'reject')}>
              Reject
            </button>
            <button style={{ ...styles.btn, ...styles.btnYellow }} onClick={() => onAction(item.id, 'escalate')}>
              Escalate
            </button>
          </>
        )}
        {isTerminal && (
          <span style={styles.terminal}>No further actions available</span>
        )}
      </div>
    </div>
  )
}

const styles = {
  empty: { padding: 32, color: '#9ca3af', fontSize: 14 },
  container: { padding: 32, maxWidth: 640 },
  title: { margin: '0 0 12px', fontSize: 20 },
  meta: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  chip: {
    fontSize: 12, padding: '2px 8px', borderRadius: 12,
    background: '#f3f4f6', color: '#374151',
  },
  summary: { margin: '0 0 20px', color: '#374151', lineHeight: 1.6 },
  dl: { margin: '0 0 24px', display: 'flex', flexDirection: 'column', gap: 6 },
  dlRow: { display: 'flex', gap: 8, fontSize: 14 },
  actions: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  btn: {
    padding: '8px 16px', border: 'none', borderRadius: 6,
    cursor: 'pointer', fontWeight: 600, fontSize: 14,
    background: '#e5e7eb', color: '#111827',
  },
  btnGreen: { background: '#dcfce7', color: '#166534' },
  btnRed: { background: '#fee2e2', color: '#991b1b' },
  btnYellow: { background: '#fef9c3', color: '#854d0e' },
  terminal: { fontSize: 14, color: '#9ca3af', fontStyle: 'italic' },
}
