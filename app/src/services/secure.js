import { registerPlugin } from '@capacitor/core';

const Secure = registerPlugin('Secure');
export const secureScreen = (on) => Secure.set({ on });
