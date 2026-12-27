import { button } from './button.js';

export function errorState(message, onRetry) {
  const el = document.createElement('div');
  el.className = 'error-state';
  const text = document.createElement('p');
  text.textContent = message;
  el.append(text, button('Coba lagi', onRetry));
  return el;
}
