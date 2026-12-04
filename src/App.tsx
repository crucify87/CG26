import { Header } from './components/Header';
import { VoxeraProvider, useVoxera } from './context/VoxeraContext';
import { AchievementsView } from './views/AchievementsView';
import { HrAdminView } from './views/HrAdminView';
import { MonsterHuntView } from './views/MonsterHuntView';
import { MyHouseView } from './views/MyHouseView';
import { StudioView } from './views/StudioView';
import { WelfareWalletView } from './views/WelfareWalletView';

function VoxeraShell() {
  const { activeView } = useVoxera();

  return (
    <div className="workspace-shell min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background font-body">
      <Header />
      {activeView === 'studio' && <StudioView />}
      {activeView === 'myhouse' && <MyHouseView />}
      {activeView === 'hunt' && <MonsterHuntView />}
      {activeView === 'wallet' && <WelfareWalletView />}
      {activeView === 'trophies' && <AchievementsView />}
      {activeView === 'hr' && <HrAdminView />}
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
