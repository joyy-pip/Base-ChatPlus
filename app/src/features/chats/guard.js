// Chat arsip hanya dibuka dari notifikasi setelah kode benar. Gagal membaca status = tidak dibuka.
export async function openGuarded(chat, { isArchived, locked, ask, open }) {
  let archived;
  try {
    archived = await isArchived(chat.id);
  } catch {
    return;
  }
  if (archived && locked()) ask(open);
  else open();
}
