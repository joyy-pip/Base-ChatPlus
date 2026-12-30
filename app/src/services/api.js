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

export function uploadAvatar(token, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', `${API_URL}/v1/avatar`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.setRequestHeader('ngrok-skip-browser-warning', '1');
    xhr.timeout = 60000;
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      if (xhr.status !== 200) return reject(new Error('Foto gagal diunggah'));
      resolve(JSON.parse(xhr.responseText));
    };
    xhr.onerror = xhr.ontimeout = () => reject(new Error('Tidak bisa menghubungi server'));
    xhr.send(file);
  });
}

export async function fetchAvatar(token, uid) {
  const res = await fetch(`${API_URL}/v1/avatar/${uid}`, {
    headers: { Authorization: `Bearer ${token}`, 'ngrok-skip-browser-warning': '1' },
  });
  if (!res.ok) throw new Error('Foto tidak ada');
  return res.blob();
}

export async function openChat(token, username) {
  let res;
  try {
    res = await fetch(`${API_URL}/v1/chats/private`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
      body: JSON.stringify({ username }),
    });
  } catch {
    throw new Error('Tidak bisa menghubungi server');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error?.message ?? 'Server bermasalah');
  return data;
}

export function uploadMedia(token, chatId, file, onProgress, once) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/v1/chats/${chatId}/media${once ? '?once=1' : ''}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.setRequestHeader('ngrok-skip-browser-warning', '1');
    xhr.timeout = 180000;
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => (xhr.status === 201 ? resolve(JSON.parse(xhr.responseText).mediaId) : reject(new Error('Berkas gagal dikirim')));
    xhr.onerror = xhr.ontimeout = () => reject(new Error('Tidak bisa menghubungi server'));
    xhr.send(file);
  });
}

export async function fetchMedia(token, chatId, mediaId) {
  const res = await fetch(`${API_URL}/v1/chats/${chatId}/media/${mediaId}`, {
    headers: { Authorization: `Bearer ${token}`, 'ngrok-skip-browser-warning': '1' },
  });
  if (!res.ok) throw new Error('Foto tidak ada');
  return res.blob();
}

export async function deleteMedia(token, chatId, mediaId) {
  await fetch(`${API_URL}/v1/chats/${chatId}/media/${mediaId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}`, 'ngrok-skip-browser-warning': '1' },
  });
}

export async function device(method, idToken, token) {
  await fetch(`${API_URL}/v1/devices`, {
    method,
    headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
    body: JSON.stringify({ token }),
  });
}

const headers = (token) => ({ Authorization: `Bearer ${token}`, 'ngrok-skip-browser-warning': '1' });

export async function storyRequest(token, path = '', method = 'GET') {
  const res = await fetch(`${API_URL}/v1/stories${path}`, { method, headers: headers(token) });
  if (!res.ok) throw new Error('Story tidak bisa dimuat');
  if (res.status === 204) return null;
  return path.endsWith('/media') ? res.blob() : res.json();
}

export function uploadStory(token, file, caption, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/v1/stories?caption=${encodeURIComponent(caption)}`);
    for (const [name, value] of Object.entries(headers(token))) xhr.setRequestHeader(name, value);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.timeout = 300000;
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => (xhr.status === 201 ? resolve() : reject(new Error('Story gagal diunggah')));
    xhr.onerror = xhr.ontimeout = () => reject(new Error('Tidak bisa menghubungi server'));
    xhr.send(file);
  });
}

export async function safety(token, path, method, body) {
  const res = await fetch(`${API_URL}/v1/${path}`, {
    method, headers: { ...headers(token), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Aksi gagal');
}

export async function checkLink(token, url) {
  let res;
  try {
    res = await fetch(`${API_URL}/v1/sentinel/url`, { method: 'POST', headers: { ...headers(token), 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
  } catch {
    throw new Error('Tidak bisa menghubungi server');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error?.message ?? 'Server bermasalah');
  return data;
}

export async function musicRequest(token, path) {
  let res;
  try {
    res = await fetch(`${API_URL}/v1/music/${path}`, { headers: headers(token) });
  } catch {
    throw new Error('Tidak bisa menghubungi server');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error?.message ?? 'Server bermasalah');
  return data;
}
