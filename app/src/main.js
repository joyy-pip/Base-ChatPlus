import { checkUpdate } from './features/update/update.js';
import { closeSearch } from './features/messages/search.js';
import { closeArchive } from './features/chats/listScreen.js';
import { dialogs } from './dialog/index.js';
import { App } from '@capacitor/app';
import './design/tokens.css';
import './design/motion.css';
import './design/komik.css';
import { back, navigate, onChange } from './core/router.js';
import { errorState } from './design/components/errorState.js';
import { spinner } from './design/components/spinner.js';
import { currentUser, loadProfile, watchUser } from './features/auth/authService.js';
import { authScreens } from './features/auth/screens.js';
import { applySession } from './features/auth/session.js';
import { profileScreens } from './features/profile/screens.js';
import { chatScreens } from './features/chats/newChat.js';
import { listScreens } from './features/chats/listScreen.js';
import { roomScreens } from './features/messages/roomScreen.js';
import { setActive, startPresence } from './services/presence.js';
import { closeSheet } from './features/messages/actions.js';
import { callActive, watchCalls } from './features/calls/call.js';
import { isArchived } from './features/chats/chatPrefs.js';
import { openGuarded } from './features/chats/guard.js';
import { archiveLocked, openLock } from './features/chats/lockScreen.js';
import { openRoom } from './features/messages/roomScreen.js';
import { startPush, takePending } from './services/push.js';
import { closeStory } from './features/stories/stories.js';
import { splashHtml } from './features/splash/splash.js';

const root = document.querySelector('#root');
let profile = null;

function openPending() {
  if (!profile) return;
  const chat = takePending();
  if (!chat) return;
  openGuarded(chat, {
    isArchived: (id) => isArchived(currentUser().uid, id),
    locked: archiveLocked,
    ask: openLock,
    open: () => openRoom(chat),
  });
}

async function refresh() {
  const user = currentUser();
  try {
    profile = user ? await loadProfile(user.uid) : null;
    applySession({ user, profile, seenOnboarding: localStorage.getItem('seenOnboarding') === '1' });
    openPending();
  } catch {
    root.replaceChildren(errorState('Gagal memuat profil. Periksa koneksi.', () => {
      root.replaceChildren(spinner());
      refresh();
    }));
  }
}

const screens = {
  ...authScreens({ onProfileCreated: refresh, profileName: () => profile?.displayName ?? '' }),
  ...chatScreens(),
  ...profileScreens({ getProfile: () => profile, onProfileCreated: refresh }),
  ...listScreens(),
  ...roomScreens(),
};
onChange((name, direction) => {
  root.firstElementChild?.cleanup?.();
  if (name === 'splash') root.innerHTML = splashHtml();
  else root.replaceChildren(screens[name]());
  root.firstElementChild?.classList.add(`enter-${direction}`);
});
App.addListener('backButton', () => { if (dialogs.closeTop()) return; if (callActive()) return; if (!closeStory() && !closeSheet() && !closeSearch() && !closeArchive() && !back()) App.exitApp(); });
navigate('splash', { reset: true });
App.addListener('appStateChange', ({ isActive }) => setActive(isActive));
watchUser((user) => {
  if (user) {
    startPresence(user.uid);
    watchCalls(user.uid);
    startPush(openPending).catch(() => {});
  }
  refresh();
});
checkUpdate();
