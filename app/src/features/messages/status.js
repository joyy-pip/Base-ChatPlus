export function messageStatus(msg, other) {
  if (msg.pending) return 'pending';
  const sent = msg.createdAt.toMillis();
  if ((other?.lastReadAt?.toMillis() ?? 0) >= sent) return 'read';
  if ((other?.lastDeliveredAt?.toMillis() ?? 0) >= sent) return 'delivered';
  return 'sent';
}
