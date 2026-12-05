import {lazy} from 'react';
import {DeferredFeature} from './components/DeferredFeature';
import { Header } from './components/Header';
import { VoxeraProvider, useVoxera } from './context/VoxeraContext';
const AchievementsView=lazy(()=>import('./views/AchievementsView').then(module=>({default:module.AchievementsView})));
const HrAdminView=lazy(()=>import('./views/HrAdminView').then(module=>({default:module.HrAdminView})));
const MonsterHuntView=lazy(()=>import('./views/MonsterHuntView').then(module=>({default:module.MonsterHuntView})));
const MyHouseView=lazy(()=>import('./views/MyHouseView').then(module=>({default:module.MyHouseView})));
import { StudioView } from './views/StudioView';
const GameWalletView=lazy(()=>import('./views/GameWalletView').then(module=>({default:module.GameWalletView})));
const WelfareWalletView=lazy(()=>import('./views/WelfareWalletView').then(module=>({default:module.WelfareWalletView})));

function VoxeraShell() {
  const { activeView } = useVoxera();

  return (
    <div className="workspace-shell min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background font-body">
      <Header />
      <DeferredFeature key={activeView}>
      {activeView === 'studio' && <StudioView />}
      {activeView === 'myhouse' && <MyHouseView />}
      {activeView === 'hunt' && <MonsterHuntView />}
      {activeView === 'wallet' && <WelfareWalletView />}
      {activeView === 'trophies' && <AchievementsView domain="game" />}
      {activeView === 'companyTrophies' && <AchievementsView domain="company" />}
      {activeView === 'gameWallet' && <GameWalletView />}
      {activeView === 'hr' && <HrAdminView />}
      </DeferredFeature>
    </div>
  );
}

export default function App() {
  return (
    <VoxeraProvider>
      <VoxeraShell />
    </VoxeraProvider>
  );
}
