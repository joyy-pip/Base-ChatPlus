import { dialogs } from '../../dialog/index.js';
import { onChildAdded, onDisconnect, onValue, push, ref, remove, set, update } from 'firebase/database';
import { doc, getDoc } from 'firebase/firestore';
import { iconButton, setIcon } from '../../design/icons.js';
import { fillAvatar } from '../avatar/avatar.js';
import { elapsed } from './clock.js';
import { makeMovable } from './videoBox.js';
import { db, rtdb } from '../../services/firebase.js';

const config = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
let call = null;

function round(icon, label, onClick) {
  const el = iconButton(icon, label, onClick, `call-button ${icon}`);
  el.append(make('small', '', label));
  return el;
}

function startClock(current) {
  if (current.clock) return;
  const startedAt = Date.now();
  const tick = () => { current.status.textContent = elapsed(startedAt, Date.now()); };
  current.ui.classList.remove('ringing');
  tick();
  current.clock = setInterval(tick, 1000);
  current.stops.push(() => clearInterval(current.clock));
}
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

function open(name, video, peer) {
  const ui = make('div', 'call');
  const remote = Object.assign(make('video', video ? 'remote' : 'remote audio'), { autoplay: true, playsInline: true });
  const local = Object.assign(make('video', video ? 'local' : 'local audio'), { autoplay: true, playsInline: true, muted: true });
  const status = make('p', 'call-status');
  const actions = make('div', 'call-actions');
  const portrait = make('div', 'portrait');
  const face = make('span', 'portrait-face', name.charAt(0).toUpperCase());
  portrait.append(face);
  fillAvatar(face, peer);
  ui.classList.add('ringing', video ? 'video-call' : 'voice-call');
  ui.append(portrait, make('h1', '', name), status, remote, local, actions);
  document.body.append(ui);
  makeMovable(local);
  call = { ui, remote, local, status, actions, video, stops: [], stream: null, pc: null, node: null };
  return call;
}

function toVideo(current) {
  current.ui.classList.replace('voice-call', 'video-call');
  current.local.classList.remove('audio');
  current.remote.classList.remove('audio');
}

function relabel(button, icon, label) {
  setIcon(button, icon).append(make('small', '', label));
  button.className = 'call-button ' + icon;
  button.setAttribute('aria-label', label);
}

async function useCamera(current, facing) {
  const fresh = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } });
  const [track] = fresh.getVideoTracks();
  if (call !== current) return void track.stop();
  track.enabled = !current.cameraOff;
  await current.videoSender.replaceTrack(track);
  current.stream.addTrack(track);
  current.local.srcObject = current.stream;
  current.local.classList.toggle('rear', facing === 'environment');
  current.facing = facing;
}

async function flip(current) {
  const before = current.facing ?? 'user';
  for (const old of current.stream.getVideoTracks()) { old.stop(); current.stream.removeTrack(old); }
  try {
    await useCamera(current, before === 'user' ? 'environment' : 'user');
  } catch {
    await useCamera(current, before).catch(() => {});
    dialogs.alert('Kamera lain tidak bisa dipakai');
  }
}

function renderActions(current, mute) {
  const busy = async (run) => {
    if (current.busy || current.pc.connectionState !== 'connected') return;
    current.busy = true;
    try { await run(); } catch { dialogs.alert('Kamera tidak bisa dipakai'); } finally { current.busy = false; }
  };
  const extra = [];
  if (!current.sending) {
    extra.push(round('video', 'Ke video', () => busy(async () => {
      if (!current.videoSender) return dialogs.alert('HP lawan perlu aplikasi versi terbaru');
      await useCamera(current, 'user');
      current.sending = true;
      toVideo(current);
      renderActions(current, mute);
    })));
  } else {
    const camera = round('video', 'Kamera', () => {
      current.cameraOff = !current.cameraOff;
      current.stream.getVideoTracks().forEach((t) => { t.enabled = !current.cameraOff; });
      relabel(camera, current.cameraOff ? 'cameraOff' : 'video', current.cameraOff ? 'Nyalakan' : 'Kamera');
    });
    extra.push(camera, round('flip', 'Balik kamera', () => busy(() => flip(current))));
  }
  current.actions.replaceChildren(mute, ...extra, round('phoneOff', 'Tutup', () => end(current)));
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
  const incoming = new MediaStream();
  pc.ontrack = (e) => {
    incoming.addTrack(e.track);
    current.remote.srcObject = incoming;
    if (e.track.kind === 'video') e.track.addEventListener('unmute', () => { toVideo(current); current.remote.play().catch(() => {}); });
  };
  current.sending = current.video;
  if (current.video) current.videoSender = pc.getSenders().find((s) => s.track?.kind === 'video');
  pc.onicecandidate = (e) => { if (e.candidate) push(ref(rtdb, `${current.path}/${mine}`), e.candidate.toJSON()).catch(() => {}); };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected') startClock(current);
    if (pc.connectionState === 'failed') end(current, 'Tidak tersambung. Jaringan ini kemungkinan butuh server TURN.');
  };
  const mute = round('mic', 'Bisukan', () => {
    const track = stream.getAudioTracks()[0];
    track.enabled = !track.enabled;
    const label = track.enabled ? 'Bisukan' : 'Bersuara';
    const icon = track.enabled ? 'mic' : 'micOff';
    setIcon(mute, icon).append(make('small', '', label));
    mute.className = `call-button ${icon}`;
    mute.setAttribute('aria-label', label);
  });
  renderActions(current, mute);
  return pc;
}

const listenCandidates = (current, pc, side) => current.stops.push(
  onChildAdded(ref(rtdb, `${current.path}/${side}`), (s) => pc.addIceCandidate(s.val()).catch(() => {})));

export async function startCall(me, peer, name, video) {
  if (call) return;
  const current = open(name, video, peer);
  current.status.textContent = 'Memanggil...';
  current.path = `calls/${peer}`;
  current.actions.replaceChildren(round('phoneOff', 'Batal', () => end(current)));
  try {
    const pc = await connect(current, 'callerCandidates');
    if (!video) current.videoSender = pc.addTransceiver('video', { direction: 'sendrecv' }).sender;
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
  const current = open(caller?.data()?.displayName ?? 'Pengguna', data.video, data.callerId);
  current.incoming = true;
  current.path = `calls/${me}`;
  current.node = ref(rtdb, current.path);
  current.status.textContent = data.video ? 'Video call masuk' : 'Telepon masuk';
  const buzz = setInterval(() => navigator.vibrate?.(500), 1500);
  const quiet = () => { clearInterval(buzz); navigator.vibrate?.(0); };
  current.stops.push(quiet);
  current.actions.replaceChildren(
    round('phone', 'Terima', async () => {
      quiet();
      current.actions.replaceChildren(round('phoneOff', 'Tutup', () => end(current)));
      current.status.textContent = 'Menyambungkan...';
      try {
        const pc = await connect(current, 'calleeCandidates');
        await pc.setRemoteDescription(data.offer);
        const spare = !current.video && pc.getTransceivers().find((t) => t.receiver.track.kind === 'video');
        if (spare) { spare.direction = 'sendrecv'; current.videoSender = spare.sender; }
        listenCandidates(current, pc, 'callerCandidates');
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        onDisconnect(current.node).remove();
        await update(current.node, { answer: { type: answer.type, sdp: answer.sdp } });
      } catch {
        end(current, 'Panggilan gagal. Cek izin mikrofon dan kamera.');
      }
    }),
    round('phoneOff', 'Tolak', () => end(current)));
}

export function watchCalls(me) {
  stopIncoming();
  stopIncoming = onValue(ref(rtdb, `calls/${me}`), (s) => {
    const data = s.val();
    if (data?.offer && !call) ring(me, data);
    else if (!data?.offer && call?.incoming) end(call);
  }, () => {});
}
