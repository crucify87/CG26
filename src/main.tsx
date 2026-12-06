import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './layout.css';

createRoot(document.getElementById('root')!).render(<App />);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* Browser installation support is optional. */ }); });
}

import './responsive.css';

// Initialize the registered CG26 Firebase web app without blocking rendering.
void import('./services/firebase').then(({getFirebaseApp})=>getFirebaseApp()).catch(()=>{
  console.error('Firebase 연결 설정을 확인해 주세요. 기존 로컬 데이터는 유지됩니다.');
});
