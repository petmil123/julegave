'use client';

import Link from 'next/link';
import { useState } from 'react';
import { GameFrame } from '../game-frame';
import { REWARD_LETTERS } from '../minigames/letters';
import { markScrambleSolved, useEarnedCount, useScrambleSolved } from '../minigames/progress';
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
      <Scramble initiallySolved={solved} onSolve={revealGift} />
      {showReveal && <CurlingReveal onClose={() => setShowReveal(false)} />}
    </>
  );
}

export default function FinalPage() {
  const earned = useEarnedCount();
  const solved = useScrambleSolved();
  const complete = earned === REWARD_LETTERS.length;

  return (
    <GameFrame title="Finale" hideTitle={complete}>
      {complete ? <FinalScramble solved={solved} /> : (
        earned === null ? <p role="status">Laster fremdriften…</p> : (
          <>
            <p>Samle alle de sju bokstavene for å åpne denne luken.</p>
            <Link className="primary-button" href={`/minigames/${earned + 1}`}>Fortsett <Icon name="arrow" /></Link>
            <HelpDialog />
          </>
        )
      )}
    </GameFrame>
  );
}
