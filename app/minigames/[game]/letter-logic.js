'use client';

import { useState } from 'react';
import { GameHeading } from '../../game-frame';
import { Icon } from '../../scramble';

const ALPHABET = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ');

export function LetterLogic({ solution, onSolve }) {
  const [remaining, setRemaining] = useState(ALPHABET);
  const incorrect = remaining.length === 1 && remaining[0] !== solution;

  function toggle(letter) {
    const next = remaining.includes(letter)
      ? remaining.filter((item) => item !== letter)
      : [...remaining, letter];
    setRemaining(next);
    if (next.length === 1 && next[0] === solution) onSolve();
  }

  return (
    <div className="letter-logic" lang="nb">
      <GameHeading title="Hvilken bokstav er det?" instructions="Klikk på bokstavene du vil stryke. Klikk igjen for å ta dem tilbake. La én bokstav stå igjen." />

      <ol className="logic-clues">
        <li>Bokstaven er mellom 2 konsonanter i alfabetet</li>
        <li>Bokstaven er et romertall</li>
        <li>Bokstaven kan skrives uten rette linjer</li>
      </ol>

      <div className="visually-hidden" id="logic-alphabet">
        <span>Det norske alfabetet</span>
        <span className="count">{remaining.length} igjen</span>
      </div>
      <div className="logic-letters" role="group" aria-labelledby="logic-alphabet">
        {ALPHABET.map((letter) => (
          <button className="logic-letter" key={letter} type="button" aria-label={`Stryk ${letter}`}
            aria-pressed={!remaining.includes(letter)} onClick={() => toggle(letter)}>{letter}</button>
        ))}
      </div>

      <p className={`feedback${incorrect ? ' incorrect' : ''}`} role="status">
        {incorrect ? `${remaining[0]} passer ikke med alle tre ledetrådene. Ta tilbake en bokstav og prøv igjen.` : ''}
      </p>
      <div className="board-actions logic-actions">
        <button className="subtle-button" type="button" disabled={remaining.length === ALPHABET.length}
          onClick={() => setRemaining(ALPHABET)}><Icon name="reset" /> Nullstill</button>
      </div>
    </div>
  );
}
