import { navigate } from '../../core/router.js';
import { openChat } from '../../services/api.js';
import { currentUser } from '../auth/authService.js';
import { form } from '../auth/screens.js';

export function chatScreens() {
  return {
    newChat: () => form('Chat baru', [['Username teman', 'text']], 'Mulai chat', async (username) => {
      await openChat(await currentUser().getIdToken(), username);
      navigate('home', { reset: true });
    }),
  };
}
