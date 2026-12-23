'use client';

import Image from 'next/image';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './scramble';

const OPENED = 'julegave.envelope-opened';
const PHASES = {
  folding: { next: 'untying', duration: 380 },
  untying: { next: 'opening', duration: 1050 },
  opening: { next: 'open', duration: 980 },
};

function phaseDuration(phase) {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (PHASES[phase]?.duration ?? 0);
}

function GiftArt({ phase }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const [rendered, setRendered] = useState(false);
  const applyCurrentPhase = useEffectEvent((instance) => instance.setPhase(phase, phaseDuration(phase)));

  useEffect(() => {
    let active = true;
    import('./gift-scene').then(({ createGiftScene }) => {
      if (!active) return;
      scene.current = createGiftScene(canvas.current);
      applyCurrentPhase(scene.current);
      setRendered(true);
    }).catch(() => {
      if (active) setRendered(false);
    });
    return () => {
      active = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.setPhase(phase, phaseDuration(phase));
  }, [phase]);

  return (
    <div className="gift-art" data-rendered={rendered} aria-hidden="true">
      <div className="gift-panels">
        {['left', 'right'].map((side, index) => (
          <div key={side} className={`gift-panel gift-panel-${side}`}>
            <Image className="gift-image gift-tied" src="/gift-opening/tied.webp" alt="" fill sizes="100vw" preload={index === 0} unoptimized />
            <Image className="gift-image gift-untied" src="/gift-opening/untied.webp" alt="" fill sizes="100vw" loading="eager" unoptimized />
          </div>
        ))}
      </div>
      <canvas className="gift-canvas" ref={canvas} />
    </div>
  );
}

export function GiftOpening({ children }) {
  const [phase, setPhase] = useState('loading');
  const letterHeading = useRef(null);
  const calendar = useRef(null);
  const openedHere = useRef(false);
  const showCalendar = phase === 'opening' || phase === 'open';

  useLayoutEffect(() => {
    setPhase(window.sessionStorage.getItem(OPENED) ? 'open' : 'wrapped');
  }, []);

  useEffect(() => {
    if (phase === 'letter') letterHeading.current?.focus();
    if (phase === 'open' && openedHere.current) {
      calendar.current?.focus({ preventScroll: true });
      window.sessionStorage.setItem(OPENED, 'true');
    }
    const transition = PHASES[phase];
    if (!transition) return;
    const timer = setTimeout(() => setPhase(transition.next), phaseDuration(phase));
    return () => clearTimeout(timer);
  }, [phase]);

  function unwrap() {
    openedHere.current = true;
    setPhase('folding');
  }

  return (
    <>
      <div ref={calendar} className="gift-calendar" tabIndex={-1} inert={!showCalendar} aria-hidden={!showCalendar}>
        {children}
      </div>
      {phase !== 'open' && (
        <section className="gift-entry" data-phase={phase} lang="nb" aria-label="Åpne julegaven">
          <GiftArt phase={phase} />
          {phase === 'wrapped' && (
            <div className="gift-envelope-layer">
              <button className="gift-envelope" onClick={() => setPhase('letter')}>
                <span className="gift-envelope-seal" aria-hidden="true"><Icon name="sparkle" /></span>
                <span className="gift-envelope-label">Åpne brevet</span>
              </button>
              <Image className="gift-envelope-ribbon" src="/gift-opening/tied.webp" alt="" fill sizes="100vw" unoptimized />
            </div>
          )}
          {(phase === 'letter' || phase === 'folding') && (
            <div className="gift-letter-stage">
              <div className="gift-letter-envelope" aria-hidden="true"><div className="gift-envelope-flap" /></div>
              <article className="gift-letter">
                <div className="gift-letter-ornament" aria-hidden="true"><Icon name="sparkle" /></div>
                <h1 ref={letterHeading} tabIndex={-1}>God jul!</h1>
                <p>Bak båndet venter sju små juleutfordringer. Hver oppgave gir dere en bokstav. Samle alle sju for å finne ut hva julegaven er.</p>
                <p className="gift-letter-signoff">Lykke til!</p>
                <button className="gift-letter-button" type="button" disabled={phase !== 'letter'} onClick={unwrap}>Pakk opp gaven <Icon name="arrow" /></button>
              </article>
              <div className="gift-letter-pocket" aria-hidden="true" />
            </div>
          )}
        </section>
      )}
    </>
  );
}
