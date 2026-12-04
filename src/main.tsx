import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './layout.css';

createRoot(document.getElementById('root')!).render(<App />);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* Browser installation support is optional. */ }); });
}

import './responsive.css';
