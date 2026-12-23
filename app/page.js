import { GiftOpening } from './gift-opening';
import { HelpDialog, Icon } from './scramble';
import { LetterQuest } from './letter-quest';

export default function Home() {
  return (
    <GiftOpening>
      <header className="site-header">
        <div className="shell header-inner">
          <div className="wordmark"><span className="brand-icon"><Icon name="gift" /></span> Julegave</div>
          <HelpDialog />
        </div>
      </header>
      <main className="shell calendar-home">
        <h1 lang="nb">Julekalenderen</h1>
        <LetterQuest />
      </main>
      <footer className="shell footer"><Icon name="sparkle" /> Merry Christmas <Icon name="sparkle" /></footer>
    </GiftOpening>
  );
}
