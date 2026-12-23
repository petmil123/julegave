'use client';

import Link from 'next/link';
import { REWARD_LETTERS } from './minigames/letters';
import { restartMinigames, useEarnedCount } from './minigames/progress';
import { Icon, Scramble } from './scramble';

export function LetterQuest() {
  const earned = useEarnedCount();
  const collected = earned ?? 0;
  const complete = collected === REWARD_LETTERS.length;

  return (
    <>
      {complete && <Scramble onRestartMinigames={restartMinigames} />}
      <section className="board calendar-board" aria-labelledby="collect-title">
        <div className="calendar-heading">
          <div className="board-heading">
            <h2 id="collect-title">Collect your letters</h2>
            <p>Open the doors in order and play each minigame to reveal a letter.</p>
          </div>
          <p className="calendar-count"><strong>{collected} / {REWARD_LETTERS.length}</strong> letters collected</p>
        </div>
        <ul className="advent-calendar" aria-label="Minigame doors">
          {REWARD_LETTERS.map((letter, index) => {
            const game = index + 1;
            const opened = game <= collected;
            const ready = game === collected + 1;
            const state = opened ? `letter ${letter} collected` : ready ? 'ready to open' : 'locked';

            return (
              <li key={game}>
                <Link href={`/minigames/${game}`} className={`advent-door ${opened ? 'door-opened' : ready ? 'door-ready' : 'door-locked'}`}
                  aria-label={`Minigame ${game}, ${state}`}>
                  <span className="door-face" aria-hidden="true">
                    {opened ? <span className="door-day">{game}</span> : <Icon name={ready ? 'gift' : 'sparkle'} />}
                    <span className="door-value">{opened ? letter : game}</span>
                    <span className="door-status">{opened ? 'Collected' : ready ? 'Open door' : 'Locked'}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        {!complete && (
          <div className="board-actions quest-actions">
            {collected > 0 && <button className="subtle-button" type="button" onClick={restartMinigames}><Icon name="reset" /> Restart minigames</button>}
            {earned !== null && (
              <Link className="primary-button" href={`/minigames/${collected + 1}`}>
                {collected === 0 ? 'Start minigames' : `Continue to minigame ${collected + 1}`} <Icon name="arrow" />
              </Link>
            )}
          </div>
        )}
      </section>
    </>
  );
}
