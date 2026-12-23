'use client';

import Link from 'next/link';
import { useState } from 'react';
import { GameFrame } from '../game-frame';
import { REWARD_LETTERS } from '../minigames/letters';
import { markScrambleSolved, restartMinigames, useEarnedCount, useScrambleSolved } from '../minigames/progress';
import { HelpDialog, Icon, Scramble } from '../scramble';
import { CurlingReveal } from './curling-reveal';

function FinalScramble({ solved }) {
  const [showReveal, setShowReveal] = useState(solved);

  function revealGift() {
    markScrambleSolved();
    setShowReveal(true);
  }

  return (
    <>
      <Scramble initiallySolved={solved} onRestartMinigames={restartMinigames} onSolve={revealGift} />
      {showReveal && <CurlingReveal onClose={() => setShowReveal(false)} />}
    </>
  );
}

export default function FinalPage() {
  const earned = useEarnedCount();
  const solved = useScrambleSolved();
  const complete = earned === REWARD_LETTERS.length;

  return (
    <GameFrame title="Final scramble">
      {complete ? <FinalScramble solved={solved} /> : (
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
