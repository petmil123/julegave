'use client';

import Link from 'next/link';
import { REWARD_LETTERS } from '../minigames/letters';
import { markScrambleSolved, restartMinigames, useEarnedCount } from '../minigames/progress';
import { HelpDialog, Icon, Scramble } from '../scramble';

export default function FinalPage() {
  const earned = useEarnedCount();
  const complete = earned === REWARD_LETTERS.length;

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <Link className="wordmark" href="/"><span className="brand-icon"><Icon name="gift" /></span> Julegave</Link>
          <Link className="help-button" href="/">Back to calendar</Link>
        </div>
      </header>
      <main className="shell minigame-main">
        {complete ? <Scramble onRestartMinigames={restartMinigames} onSolve={markScrambleSolved} /> : (
          <section className="board minigame-board" aria-labelledby="final-title">
            <h1 id="final-title">Final scramble</h1>
            {earned === null ? <p role="status">Loading your progress…</p> : (
              <>
                <p>Collect all seven letters to open this door.</p>
                <Link className="primary-button" href={`/minigames/${earned + 1}`}>Continue <Icon name="arrow" /></Link>
                <HelpDialog />
              </>
            )}
          </section>
        )}
      </main>
    </>
  );
}
