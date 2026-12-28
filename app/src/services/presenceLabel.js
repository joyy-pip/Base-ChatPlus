export function presenceLabel(status, typing) {
  if (typing) return 'sedang mengetik...';
  if (status?.state === 'online') return 'online';
  if (status?.lastSeen == null) return '';
  const when = new Date(status.lastSeen).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return `terakhir dilihat ${when}`;
}
