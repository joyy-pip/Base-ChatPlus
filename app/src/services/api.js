const API_URL = 'https://boaster-crawlers-zero.ngrok-free.dev';

export async function createProfile(token, body) {
  let res;
  try {
    res = await fetch(`${API_URL}/v1/profile`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': '1',
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Tidak bisa menghubungi server');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error?.message ?? 'Server bermasalah');
  return data;
}
