'use client';

import Image from 'next/image';
import { Fragment, useState } from 'react';
import { Icon } from '../../scramble';

const PIECES = [
  { image: 'rom', alt: 'Et rom' },
  { operator: '+', image: 'hjul', alt: 'Et hjul' },
  { operator: '+', image: 'sko', alt: 'En sko' },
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
      <h2>Løs rebusen</h2>
      <p className="logic-instructions">Si det du ser på bildene høyt. Sett sammen ordene, og trekk fra det siste.</p>

      <div className="rebus-equation" role="group" aria-label="Bilder og regnetegn">
        {PIECES.map(({ image, alt, operator }) => (
          <Fragment key={image}>
            {operator && <span className="rebus-operator" role="img" aria-label={operator === '+' ? 'Pluss' : 'Minus'}>{operator}</span>}
            <div className="rebus-picture">
              <Image src={`/rebus/${image}.webp`} alt={alt} fill sizes="150px" unoptimized />
            </div>
          </Fragment>
        ))}
      </div>

      <form className="minigame-form" onSubmit={checkAnswer}>
        <label htmlFor="rebus-answer">Svar</label>
        <div className="minigame-form-row">
          <input id="rebus-answer" value={answer} autoComplete="off" spellCheck={false}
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
