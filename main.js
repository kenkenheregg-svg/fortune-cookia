import './styles.css';
import './app.js';
import { initNativeFeatures } from './native.js';

const splash = document.querySelector('#splash');
initNativeFeatures().finally(() => {
  requestAnimationFrame(() => splash?.classList.add('is-hidden'));
  window.setTimeout(() => splash?.remove(), 500);
});
