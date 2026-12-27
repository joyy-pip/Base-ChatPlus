import { App } from '@capacitor/app';
import './design/tokens.css';
import { back, navigate, onChange } from './core/router.js';
import { splashHtml } from './features/splash/splash.js';

const root = document.querySelector('#root');
const screens = { splash: splashHtml };

onChange((name) => { root.innerHTML = screens[name](); });
App.addListener('backButton', () => { if (!back()) App.exitApp(); });
navigate('splash', { reset: true });
