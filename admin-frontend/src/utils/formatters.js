export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatINR(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  return `₹${num.toLocaleString('en-IN')}`;
}

export function truncate(str, max = 70) {
  if (!str) return '';
  return str.length > max ? `${str.slice(0, max)}…` : str;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
