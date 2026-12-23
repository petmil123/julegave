'use client';

import Image from 'next/image';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './scramble';

const OPENED = 'julegave.envelope-opened';
const TIED_RIBBON = '/gift-opening/tied-ribbon.webp';
const UNTIED_RIBBON = '/gift-opening/untied-ribbon.webp';
const PHASES = {
  pulling: { next: 'turning', duration: 540 },
  turning: { next: 'letter-opening', duration: 560 },
  'letter-opening': { next: 'letter', duration: 820 },
  folding: { next: 'untying', duration: 380 },
  untying: { next: 'untied', duration: 1330 },
  untied: { next: 'opening', duration: 360 },
  opening: { next: 'open', duration: 980 },
};
const LETTER_PHASES = new Set(['pulling', 'turning', 'letter-opening', 'letter', 'folding']);

function phaseDuration(phase) {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (PHASES[phase]?.duration ?? 0);
}

function GiftArt({ phase }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const [artStatus, setArtStatus] = useState('loading');
  const rendered = artStatus === 'rendered';
  const applyCurrentPhase = useEffectEvent((instance) => instance.setPhase(phase, phaseDuration(phase)));

  useEffect(() => {
    let active = true;
    let revealFrame;
    const paperImage = new window.Image();
    paperImage.src = '/calendar/striped-paper.webp';
    Promise.all([import('./gift-scene'), paperImage.decode()]).then(([{ createGiftScene }]) => {
      if (!active) return;
      scene.current = createGiftScene(canvas.current, paperImage);
      applyCurrentPhase(scene.current);
      // Leave the still in place while the first WebGL frame is composited.
      revealFrame = requestAnimationFrame(() => {
        revealFrame = requestAnimationFrame(() => setArtStatus('rendered'));
      });
    }).catch(() => {
      if (active) setArtStatus('fallback');
    });
    return () => {
      active = false;
      cancelAnimationFrame(revealFrame);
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
            <Image className="gift-image gift-tied" src={TIED_RIBBON} alt="" fill sizes="100vw" preload={index === 0} unoptimized />
            <Image className="gift-image gift-untied" src={UNTIED_RIBBON} alt="" fill sizes="100vw" loading="eager" unoptimized />
          </div>
        ))}
      </div>
      <canvas className="gift-canvas" ref={canvas} />
      {!rendered && (phase === 'loading' || phase === 'wrapped') && (
        <picture>
          {artStatus === 'fallback' && (
            <source media="(prefers-reduced-motion: no-preference)" srcSet="/gift-opening/wrapped-nudge.webp" />
          )}
          <Image className="gift-image" src="/gift-opening/wrapped-preview.webp" alt="" fill sizes="100vw" preload unoptimized />
        </picture>
      )}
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
              <button className="gift-envelope" type="button" aria-label="Åpne brevet" onClick={() => setPhase('pulling')} />
            </div>
          )}
          {LETTER_PHASES.has(phase) && (
            <div className="gift-letter-stage">
              <div className="gift-letter-turntable">
                <div className="gift-envelope-face gift-envelope-face-front" aria-hidden="true" />
                <div className="gift-envelope-face gift-envelope-face-back">
                  <div className="gift-envelope-flap" aria-hidden="true" />
                  <article className="gift-letter" inert={phase !== 'letter'} aria-hidden={phase !== 'letter'}>
                    <h1 ref={letterHeading} tabIndex={-1}>God jul!</h1>
                    <p>Julegaven i år er fortsatt hemmelig. Bak båndet venter sju små utfordringer.</p>
                    <p>Løs dem, samle bokstavene og finn ut hva dere får til jul.</p>
                    <p className="gift-letter-signoff">Lykke til!</p>
                    <button className="gift-letter-button" type="button" disabled={phase !== 'letter'} onClick={unwrap}>Pakk opp gaven <Icon name="arrow" /></button>
                  </article>
                  <div className="gift-letter-pocket" aria-hidden="true" />
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </>
  );
}
