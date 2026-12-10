export function formatCoverDate(value) {
  if (typeof value !== 'string') return '';
  // Keep the selected calendar day even when a saved record includes an ISO timestamp.
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T[\d:.+Z-]+)?$/.exec(value);
  if (!iso) return value;
  const [, year, month, day] = iso;
  return `${day}/${month}/${year}`;
}
