export default function StatusBadge({ open }) {
  return <span className={`badge ${open ? 'badge-open' : 'badge-closed'}`}>{open ? 'Open' : 'Closed'}</span>;
}
