'use client';

import { useState } from 'react';
import { GameHeading } from '../../game-frame';
import { Icon } from '../../scramble';

const ALPHABET = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ');

export function LetterLogic({ solution, onSolve }) {
  const [eliminated, setEliminated] = useState([]);
  const [incorrect, setIncorrect] = useState(false);
  const remaining = ALPHABET.filter((letter) => !eliminated.includes(letter));

  function toggle(letter) {
    setEliminated((previous) => previous.includes(letter)
      ? previous.filter((item) => item !== letter)
      : [...previous, letter]);
    setIncorrect(false);
  }

  function checkLetter() {
    if (remaining.length !== 1) return;
    if (remaining[0] === solution) {
      onSolve();
    } else {
      setIncorrect(true);
    }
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
            aria-pressed={eliminated.includes(letter)} onClick={() => toggle(letter)}>{letter}</button>
        ))}
      </div>

      <p className={`feedback${incorrect ? ' incorrect' : ''}`} role="status">
        {incorrect ? 'Prøv igjen. Bokstaven må passe med alle tre ledetrådene.' : ''}
      </p>
      <div className="board-actions logic-actions">
        <button className="subtle-button" type="button" disabled={!eliminated.length}
          onClick={() => { setEliminated([]); setIncorrect(false); }}><Icon name="reset" /> Nullstill</button>
        <button className="primary-button" type="button" disabled={remaining.length !== 1} onClick={checkLetter}>
          Sjekk bokstaven <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}
