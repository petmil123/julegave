'use client';

import Link from 'next/link';
import { GameFrame } from '../game-frame';
import { REWARD_LETTERS } from '../minigames/letters';
import { markScrambleSolved, restartMinigames, useEarnedCount } from '../minigames/progress';
import { HelpDialog, Icon, Scramble } from '../scramble';

export default function FinalPage() {
  const earned = useEarnedCount();
  const complete = earned === REWARD_LETTERS.length;

  return (
    <GameFrame title="Final scramble">
      {complete ? <Scramble onRestartMinigames={restartMinigames} onSolve={markScrambleSolved} /> : (
        earned === null ? <p role="status">Loading your progress…</p> : (
          <>
            <p>Collect all seven letters to open this door.</p>
            <Link className="primary-button" href={`/minigames/${earned + 1}`}>Continue <Icon name="arrow" /></Link>
            <HelpDialog />
          </>
        )
      )}
    </GameFrame>
  );
}
