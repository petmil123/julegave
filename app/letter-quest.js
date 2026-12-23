'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { REWARD_LETTERS } from './minigames/letters';
import { restartMinigames, useEarnedCount, useScrambleSolved } from './minigames/progress';
import { HelpDialog, Icon } from './scramble';

const DOOR_OPEN_TIME = 440;
const FINAL_DOOR = REWARD_LETTERS.length + 1;
const DOORS = [...REWARD_LETTERS, null];

export function LetterQuest() {
  const router = useRouter();
  const earned = useEarnedCount();
  const solved = useScrambleSolved();
  const [opening, setOpening] = useState(null);
  const navigation = useRef(null);
  const collected = earned ?? 0;

  useEffect(() => () => clearTimeout(navigation.current), []);

  function goToDoor(href) {
    if (navigation.current === null) return;
    clearTimeout(navigation.current);
    navigation.current = null;
    router.push(href);
  }

  function openDoor(event, game, href) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (opening !== null || navigation.current !== null) return;
    setOpening(game);
    navigation.current = setTimeout(() => goToDoor(href), DOOR_OPEN_TIME + 90);
  }

  return (
    <main className="calendar-display" aria-labelledby="calendar-title">
      <h1 className="calendar-title" id="calendar-title" lang="nb">Julekalenderen</h1>
      <div className="calendar-card">
        <Image className="calendar-bow" src="/calendar/bow.webp" alt="" width={185} height={155} unoptimized />
        <Image className="calendar-wax" src="/calendar/wax-seal.webp" alt="" width={160} height={160} unoptimized />
        <ul className="advent-calendar" aria-label="Minigame doors" style={{ '--door-open-time': `${DOOR_OPEN_TIME}ms` }}>
          {DOORS.map((letter, index) => {
            const game = index + 1;
            const final = game === FINAL_DOOR;
            const href = final ? '/final' : `/minigames/${game}`;
            const opened = final ? solved && collected === REWARD_LETTERS.length : game <= collected;
            const ready = game === collected + 1;
            const state = opened ? (final ? 'complete' : `letter ${letter} collected`) : ready ? 'ready to open' : 'locked';

            return (
              <li key={game}>
                <Link href={href} className={`advent-door ${opened ? 'door-opened' : ready ? 'door-ready' : 'door-locked'}`}
                  aria-label={`${final ? 'Final scramble' : `Minigame ${game}`}, ${state}`} data-opening={opening === game} onClick={(event) => openDoor(event, game, href)}>
                  <span className="door-interior" aria-hidden="true">
                    {opened && <><span className="door-day">{game}</span><span className="door-star" /></>}
                  </span>
                  <span className="door-face" aria-hidden="true" onTransitionEnd={(event) => {
                    if (opening === game && event.target === event.currentTarget && event.propertyName === 'transform') goToDoor(href);
                  }}>
                    <span className="door-value">{game}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="calendar-tools">
        {collected > 0 && <button className="help-button" type="button" onClick={restartMinigames}><Icon name="reset" /> Restart minigames</button>}
        <HelpDialog />
      </div>
    </main>
  );
}
