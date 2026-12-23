'use client';

import { useRef, useState } from 'react';
import { GameHeading } from '../../game-frame';
import { Icon } from '../../scramble';

const ANSWER = 'NELLIK';
const CLUES = { exact: 'På plass', present: 'Feil plass', absent: 'Mangler' };
const CLUE_PRIORITY = { absent: 1, present: 2, exact: 3 };
const KEYBOARD_ROWS = ['QWERTYUIOPÅ', 'ASDFGHJKLØÆ', 'ZXCVBNM'];

function scoreGuess(guess) {
  const remaining = [...ANSWER].filter((letter, index) => letter !== guess[index]);

  return [...guess].map((letter, index) => {
    if (letter === ANSWER[index]) return { letter, clue: 'exact' };
    const match = remaining.indexOf(letter);
    if (match < 0) return { letter, clue: 'absent' };
    remaining.splice(match, 1);
    return { letter, clue: 'present' };
  });
}

export function WordGuess({ onSolve }) {
  const [guess, setGuess] = useState('');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const input = useRef(null);
  const keyClues = new Map();
  for (const result of history) {
    for (const { letter, clue } of result) {
      if (CLUE_PRIORITY[clue] > (CLUE_PRIORITY[keyClues.get(letter)] ?? 0)) keyClues.set(letter, clue);
    }
  }

  function pressKey(key) {
    setGuess((previous) => key === 'backspace' ? previous.slice(0, -1) : (previous + key).slice(0, ANSWER.length));
    setError('');
    input.current.focus();
  }

  function checkWord(event) {
    event.preventDefault();
    const word = guess.trim().toLocaleUpperCase('nb');
    if (!/^[A-ZÆØÅ]{6}$/u.test(word)) {
      setError('Skriv et ord med seks bokstaver.');
      return;
    }
    if (word === ANSWER) {
      onSolve();
      return;
    }
    setHistory((previous) => [scoreGuess(word), ...previous]);
    setGuess('');
    setError('');
    input.current.focus();
  }

  return (
    <div className="word-guess" lang="nb">
      <GameHeading title="Gjett juleordet" instructions="Finn ordet på seks bokstaver. Etter hvert forsøk får du en ledetråd for hver bokstav." />
      <div className="word-guess-columns">
        <form className="minigame-form word-guess-form" id="word-guess-form" onSubmit={checkWord}>
          <label htmlFor="word-guess">Forsøk {history.length + 1}</label>
          <div className="word-guess-entry">
            <div className="word-guess-board">
              <input ref={input} id="word-guess" name="word-guess" value={guess} maxLength={ANSWER.length} autoFocus autoComplete="off" spellCheck={false}
                aria-invalid={Boolean(error)} aria-describedby="word-guess-feedback"
                onChange={(event) => { setGuess(event.target.value.toLocaleUpperCase('nb').replace(/[^A-ZÆØÅ]/gu, '')); setError(''); }} />
              <div className="word-guess-result" aria-hidden="true">
                {Array.from({ length: ANSWER.length }, (_, index) => (
                  <span className={`word-guess-box${index === Math.min(guess.length, ANSWER.length - 1) ? ' word-guess-current' : ''}`} key={index}>
                    {guess[index]}
                  </span>
                ))}
              </div>
            </div>
            <button className="primary-button" type="submit" disabled={!guess.trim()}>Sjekk ordet <Icon name="arrow" /></button>
          </div>
          <p className={`feedback${error ? ' incorrect' : ''}`} id="word-guess-feedback" role="status">
            {error || (history.length > 0 ? 'Prøv et nytt ord.' : '')}
          </p>
        </form>
        <div className="word-guess-previous">
          {history.length > 0 && (
            <ul className="word-guess-history" aria-label="Tidligere forsøk">
              {history.map((result, index) => (
                <li className="word-guess-result" key={history.length - index} aria-label={`Forsøk ${history.length - index}`}>
                  {result.map(({ letter, clue }, position) => (
                    <span className={`word-clue word-clue-${clue}`} key={position}><strong className="word-guess-box">{letter}</strong><span>{CLUES[clue]}</span></span>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="word-keyboard" role="group" aria-label="Tastatur">
        {KEYBOARD_ROWS.map((row, index) => (
          <div key={row} className="word-keyboard-row">
            {index === KEYBOARD_ROWS.length - 1 && (
              <button className="word-key word-key-action" type="submit" form="word-guess-form" disabled={!guess.trim()}>Enter</button>
            )}
            {[...row].map((letter) => {
              const clue = keyClues.get(letter);
              return (
                <button className={`word-key${clue ? ` word-key-${clue}` : ''}`} key={letter} type="button"
                  aria-label={clue ? `${letter}, ${CLUES[clue]}` : letter} onClick={() => pressKey(letter)}>{letter}</button>
              );
            })}
            {index === KEYBOARD_ROWS.length - 1 && (
              <button className="word-key word-key-action" type="button" aria-label="Slett siste bokstav" onClick={() => pressKey('backspace')}>⌫</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
