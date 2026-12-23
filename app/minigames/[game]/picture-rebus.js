'use client';

import Image from 'next/image';
import { Fragment, useState } from 'react';
import { GameHeading } from '../../game-frame';
import { Icon } from '../../scramble';

const PIECES = [
  { image: 'rom', alt: 'Et rom' },
  { operator: '+', image: 'hjul', alt: 'Et hjul' },
  { operator: '+', image: 'sko', alt: 'Et par sko' },
  { operator: '+', image: 'skje', alt: 'En skje' },
  { operator: '−', image: 'kje', alt: 'Et geitekje' },
];

export function PictureRebus({ onSolve }) {
  const [answer, setAnswer] = useState('');
  const [incorrect, setIncorrect] = useState(false);
  const guess = answer.trim().toLocaleLowerCase('nb-NO');

  function checkAnswer(event) {
    event.preventDefault();
    if (!guess) return;
    if (guess === 'romjulskos') {
      onSolve();
    } else {
      setIncorrect(true);
    }
  }

  return (
    <div className="picture-rebus" lang="nb">
      <GameHeading title="Løs rebusen" instructions="Si det du ser på bildene høyt. Sett sammen ordene, og trekk fra det siste." />

      <div className="rebus-equation" role="group" aria-label="Bilder og regnetegn">
        {PIECES.map(({ image, alt, operator }) => (
          <Fragment key={image}>
            {operator && <span className="rebus-operator" role="img" aria-label={operator === '+' ? 'Pluss' : 'Minus'}>{operator}</span>}
            <div className={`rebus-picture rebus-${image}`}>
              <Image src={`/rebus/illustrated/${image}.webp`} alt={alt} fill sizes="(max-width: 700px) 16vw, 235px" unoptimized />
            </div>
          </Fragment>
        ))}
      </div>

      <form className="minigame-form rebus-answer" onSubmit={checkAnswer}>
        <label className="visually-hidden" htmlFor="rebus-answer">Svar</label>
        <div className="minigame-form-row">
          <input id="rebus-answer" value={answer} placeholder="Skriv inn svaret her" autoComplete="off" spellCheck={false}
            aria-invalid={incorrect} aria-describedby="rebus-feedback" onChange={(event) => { setAnswer(event.target.value); setIncorrect(false); }} />
          <button className="primary-button" type="submit" disabled={!guess}>Sjekk svaret <Icon name="arrow" /></button>
        </div>
        <p className={`feedback${incorrect ? ' incorrect' : ''}`} id="rebus-feedback" role="status">
          {incorrect ? 'Prøv igjen. Les rebusen høyt fra venstre mot høyre.' : ''}
        </p>
      </form>
    </div>
  );
}
