'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Icon } from '../../scramble';

const STUDY_SECONDS = 15;
const CARPET_TRANSITION_MS = 550;
const ACCEPTED_ANSWERS = new Set(['ukulele', 'ukulelen', 'en ukulele']);

export function KimsGame({ onSolve }) {
  const [phase, setPhase] = useState('ready');
  const [seconds, setSeconds] = useState(STUDY_SECONDS);
  const [treeLoaded, setTreeLoaded] = useState(false);
  const [revealedTreeLoaded, setRevealedTreeLoaded] = useState(false);
  const [ukuleleLoaded, setUkuleleLoaded] = useState(false);
  const [curtainLoaded, setCurtainLoaded] = useState(false);
  const [answer, setAnswer] = useState('');
  const [incorrect, setIncorrect] = useState(false);
  const carpetDown = phase === 'ready' || phase === 'covered';
  const showUkulele = phase === 'ready' || phase === 'study' || phase === 'covered';

  useEffect(() => {
    if (phase === 'study') {
      const end = performance.now() + STUDY_SECONDS * 1000 + CARPET_TRANSITION_MS;
      const countdown = setInterval(() => setSeconds(Math.min(STUDY_SECONDS, Math.max(0, Math.ceil((end - performance.now()) / 1000)))), 200);
      const cover = setTimeout(() => setPhase('covered'), STUDY_SECONDS * 1000 + CARPET_TRANSITION_MS);
      return () => { clearInterval(countdown); clearTimeout(cover); };
    }
    if (phase === 'covered' || phase === 'uncovering') {
      const next = setTimeout(() => setPhase(phase === 'covered' ? 'uncovering' : 'guess'),
        phase === 'covered' ? 1450 : CARPET_TRANSITION_MS);
      return () => clearTimeout(next);
    }
  }, [phase]);

  function checkAnswer(event) {
    event.preventDefault();
    const guess = answer.trim().toLocaleLowerCase('nb').replace(/\s+/g, ' ');
    if (!guess) return;
    if (ACCEPTED_ANSWERS.has(guess)) onSolve();
    else setIncorrect(true);
  }

  function restart() {
    setPhase('ready');
    setSeconds(STUDY_SECONDS);
    setAnswer('');
    setIncorrect(false);
  }

  return (
    <div className="kims-game" lang="nb">
      <div className="kims-controls">
        <h2>Kims lek</h2>
        {phase === 'ready' && (
          <>
            <p>Du får {STUDY_SECONDS} sekunder til å studere juletreet. Så dekker teppet til treet, og én gjenstand forsvinner.</p>
            <button type="button" className="primary-button" disabled={!treeLoaded || !revealedTreeLoaded || !ukuleleLoaded || !curtainLoaded} onClick={() => setPhase('study')}>
              Start leken <Icon name="arrow" />
            </button>
          </>
        )}
        {phase === 'study' && <p>Se godt på gjenstandene.<span className="kims-countdown">{seconds} sekunder igjen</span></p>}
        {(phase === 'covered' || phase === 'uncovering') && <p role="status">Én gjenstand blir borte …</p>}
        {phase === 'guess' && (
          <>
            <p>Finn ut hvilken gjenstand som mangler.</p>
            <form className="minigame-form kims-form" onSubmit={checkAnswer}>
              <label htmlFor="kims-answer">Hvilken gjenstand mangler?</label>
              <div className="minigame-form-row">
                <input id="kims-answer" placeholder="Skriv inn et ord" value={answer} autoFocus autoComplete="off" spellCheck={false}
                  aria-invalid={incorrect} aria-describedby="kims-feedback" onChange={(event) => { setAnswer(event.target.value); setIncorrect(false); }} />
                <button className="primary-button" type="submit" disabled={!answer.trim()}>Send</button>
              </div>
              <p className={`feedback${incorrect ? ' incorrect' : ''}`} id="kims-feedback" role="status">{incorrect ? 'Prøv igjen. Hvilken gjenstand så du før teppet kom ned?' : ''}</p>
            </form>
            <button type="button" className="subtle-button" onClick={restart}><Icon name="reset" /> Start på nytt</button>
          </>
        )}
      </div>
      <div className="kims-scene" aria-hidden={carpetDown}>
        <Image className={`kims-tree${showUkulele ? '' : ' kims-tree-trimmed'}`} src="/kims-lek/tree-transparent.webp" fill sizes="(max-width: 700px) 90vw, 540px"
          alt="Julepynt, gaver og små gjenstander lagt ut som et juletre" onLoad={() => setTreeLoaded(true)} unoptimized />
        <Image className="kims-tree kims-tree-revealed" src="/kims-lek/tree-revealed-transparent.webp" fill sizes="(max-width: 700px) 90vw, 540px"
          alt="" style={{ visibility: showUkulele ? 'hidden' : 'visible' }} onLoad={() => setRevealedTreeLoaded(true)} unoptimized />
        <div className="kims-ukulele" hidden={!showUkulele}>
          <Image src="/kims-lek/ukulele.webp" alt="En ukulele" fill sizes="150px" onLoad={() => setUkuleleLoaded(true)} unoptimized />
        </div>
        <div className={`kims-carpet${carpetDown ? ' kims-carpet-down' : ''}`} aria-hidden="true">
          <Image src="/kims-lek/curtain.webp" alt="" fill sizes="(max-width: 700px) 90vw, 620px" onLoad={() => setCurtainLoaded(true)} unoptimized />
        </div>
      </div>
    </div>
  );
}
