import { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallApp() {
  const [prompt,setPrompt] = useState<InstallPrompt|null>(null);
  const [installed,setInstalled] = useState(()=>window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & {standalone?:boolean}).standalone));
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const onPrompt = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    const displayMode = window.matchMedia('(display-mode: standalone)');
    const onMode = () => setInstalled(displayMode.matches || Boolean((navigator as Navigator & {standalone?:boolean}).standalone));
    window.addEventListener('beforeinstallprompt',onPrompt);
    window.addEventListener('appinstalled',onInstalled);
    displayMode.addEventListener('change',onMode);
    return ()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);displayMode.removeEventListener('change',onMode);};
  },[]);
  const install = async () => {
    if(prompt){
      try { await prompt.prompt(); await prompt.userChoice; } catch { dialog.current?.showModal(); }
      setPrompt(null);
    } else dialog.current?.showModal();
  };
  if(installed)return null;
  return <>
    <button className="utility-button install-app-button" onClick={install} aria-label="VOXERA 앱 설치"><Download size={18}/><span>앱 설치</span></button>
    <dialog className="install-dialog" ref={dialog} aria-labelledby="install-title">
      <form method="dialog"><button className="install-close" aria-label="설치 안내 닫기"><X size={20}/></button></form>
      <img src="/branding/rabbit-v2-192.png" alt="VOXERA 토끼 앱 아이콘" width="80" height="80"/>
      <h2 id="install-title">토끼 아이콘으로 만나는 VOXERA</h2><p>설치하면 홈 화면이나 바탕화면에서 바로 열 수 있어요.</p>
      <dl><dt>PC · Chrome / Edge</dt><dd>브라우저 주소창의 설치 아이콘 또는 메뉴에서 ‘앱 설치’를 선택하세요.</dd><dt>안드로이드 · Chrome</dt><dd>브라우저 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요.</dd><dt>아이폰 · Safari</dt><dd>공유 버튼 → ‘홈 화면에 추가’를 선택하세요.</dd></dl>
      <p className="install-existing-note">기존에 설치한 아이콘이 유지되면 새 아이콘으로 다시 설치해 주세요. 사이트 데이터를 삭제하면 저장 기록이 사라질 수 있습니다.</p>
    </dialog>
  </>;
}
