import { dialogs } from '../../dialog/index.js';
import { onChildAdded, onDisconnect, onValue, push, ref, remove, set, update } from 'firebase/database';
import { doc, getDoc } from 'firebase/firestore';
import { button } from '../../design/components/button.js';
import { db, rtdb } from '../../services/firebase.js';

const config = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
let call = null;
let stopIncoming = () => {};

export const callActive = () => call !== null;

function end(current, message) {
  if (call !== current) return;
  call = null;
  current.stops.forEach((stop) => stop());
  current.stream?.getTracks().forEach((track) => track.stop());
  current.pc?.close();
  if (current.node) remove(current.node).catch(() => {});
  current.ui.remove();
  if (message) dialogs.alert(message);
}

function open(name, video) {
  const ui = make('div', 'call');
  const remote = Object.assign(make('video', video ? 'remote' : 'remote audio'), { autoplay: true, playsInline: true });
  const local = Object.assign(make('video', video ? 'local' : 'local audio'), { autoplay: true, playsInline: true, muted: true });
  const status = make('p', 'call-status');
  const actions = make('div', 'call-actions');
  ui.append(make('h1', '', name), status, remote, local, actions);
  document.body.append(ui);
  call = { ui, remote, local, status, actions, video, stops: [], stream: null, pc: null, node: null };
  return call;
}

async function connect(current, mine) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: current.video ? { facingMode: 'user' } : false });
  if (call !== current) {
    stream.getTracks().forEach((track) => track.stop());
    throw new Error('dibatalkan');
  }
  current.stream = stream;
  current.local.srcObject = stream;
  const pc = new RTCPeerConnection(config);
  current.pc = pc;
  stream.getTracks().forEach((track) => pc.addTrack(track, stream));
  pc.ontrack = (e) => { current.remote.srcObject = e.streams[0]; };
  pc.onicecandidate = (e) => { if (e.candidate) push(ref(rtdb, `${current.path}/${mine}`), e.candidate.toJSON()).catch(() => {}); };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected') current.status.textContent = 'Tersambung';
    if (pc.connectionState === 'failed') end(current, 'Tidak tersambung. Jaringan ini kemungkinan butuh server TURN.');
  };
  const mute = button('🎙️ Bisukan', () => {
    const track = stream.getAudioTracks()[0];
    track.enabled = !track.enabled;
    mute.textContent = track.enabled ? '🎙️ Bisukan' : '🔇 Bersuara';
  });
  current.actions.replaceChildren(mute, button('📵 Tutup', () => end(current)));
  return pc;
}

const listenCandidates = (current, pc, side) => current.stops.push(
  onChildAdded(ref(rtdb, `${current.path}/${side}`), (s) => pc.addIceCandidate(s.val()).catch(() => {})));

export async function startCall(me, peer, name, video) {
  if (call) return;
  const current = open(name, video);
  current.status.textContent = 'Memanggil...';
  current.path = `calls/${peer}`;
  current.actions.replaceChildren(button('📵 Batal', () => end(current)));
  try {
    const pc = await connect(current, 'callerCandidates');
    const offer = await pc.createOffer();
    const node = ref(rtdb, current.path);
    await set(node, { callerId: me, video, offer: { type: offer.type, sdp: offer.sdp } }).catch(() => { throw new Error('busy'); });
    if (call !== current) return void remove(node);
    current.node = node;
    onDisconnect(node).remove();
    await pc.setLocalDescription(offer);
    const timeout = setTimeout(() => end(current, 'Tidak dijawab'), 45000);
    current.stops.push(() => clearTimeout(timeout), onValue(node, async (s) => {
      const data = s.val();
      if (!data) return end(current, 'Panggilan berakhir');
      if (data.answer && !pc.currentRemoteDescription) {
        clearTimeout(timeout);
        await pc.setRemoteDescription(data.answer);
        listenCandidates(current, pc, 'calleeCandidates');
      }
    }, () => end(current, 'Panggilan berakhir')));
  } catch (error) {
    end(current, error.message === 'busy' ? 'Sedang sibuk' : 'Panggilan gagal. Cek izin mikrofon dan kamera.');
  }
}

async function ring(me, data) {
  const caller = await getDoc(doc(db, 'users', data.callerId)).catch(() => null);
  if (call) return;
  const current = open(caller?.data()?.displayName ?? 'Pengguna', data.video);
  current.incoming = true;
  current.path = `calls/${me}`;
  current.node = ref(rtdb, current.path);
  current.status.textContent = data.video ? 'Video call masuk' : 'Telepon masuk';
  const buzz = setInterval(() => navigator.vibrate?.(500), 1500);
  const quiet = () => { clearInterval(buzz); navigator.vibrate?.(0); };
  current.stops.push(quiet);
  current.actions.replaceChildren(
    button('📞 Terima', async () => {
      quiet();
      current.actions.replaceChildren(button('📵 Tutup', () => end(current)));
      current.status.textContent = 'Menyambungkan...';
      try {
        const pc = await connect(current, 'calleeCandidates');
        await pc.setRemoteDescription(data.offer);
        listenCandidates(current, pc, 'callerCandidates');
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        onDisconnect(current.node).remove();
        await update(current.node, { answer: { type: answer.type, sdp: answer.sdp } });
      } catch {
        end(current, 'Panggilan gagal. Cek izin mikrofon dan kamera.');
      }
    }),
    button('📵 Tolak', () => end(current)));
}

export function watchCalls(me) {
  stopIncoming();
  stopIncoming = onValue(ref(rtdb, `calls/${me}`), (s) => {
    const data = s.val();
    if (data?.offer && !call) ring(me, data);
    else if (!data?.offer && call?.incoming) end(call);
  }, () => {});
}
