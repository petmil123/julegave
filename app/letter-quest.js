'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CalendarTrim } from './calendar-trim';
import { REWARD_LETTERS } from './minigames/letters';
import { restartMinigames, useCompletedGames, useScrambleSolved } from './minigames/progress';
import { HelpDialog, Icon } from './scramble';

const DOOR_OPEN_TIME = 440;
const FINAL_DOOR = REWARD_LETTERS.length + 1;
const DOORS = [...REWARD_LETTERS, null];

export function LetterQuest() {
  const router = useRouter();
  const completed = useCompletedGames();
  const solved = useScrambleSolved();
  const [opening, setOpening] = useState(null);
  const navigation = useRef(null);
  const collected = completed?.length ?? 0;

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
        <CalendarTrim />
        <ul className="advent-calendar" aria-label="Minigame doors" style={{ '--door-open-time': `${DOOR_OPEN_TIME}ms` }}>
          {DOORS.map((letter, index) => {
            const game = index + 1;
            const final = game === FINAL_DOOR;
            const href = final ? '/final' : `/minigames/${game}`;
            const locked = final && collected !== REWARD_LETTERS.length;
            const opened = final ? !locked && solved : completed?.includes(game);
            const state = opened ? (final ? 'complete' : `letter ${letter} collected`) : locked ? 'locked' : 'ready to open';
            const Door = locked ? 'span' : Link;
            const doorProps = locked ? { role: 'link', 'aria-disabled': true } : { href, onClick: (event) => openDoor(event, game, href) };

            return (
              <li key={game}>
                <Door {...doorProps} className={`advent-door ${opened ? 'door-opened' : locked ? 'door-locked' : 'door-ready'}`}
                  aria-label={`${final ? 'Final scramble' : `Minigame ${game}`}, ${state}`} data-opening={opening === game}>
                  <span className="door-interior" aria-hidden="true">
                    {opened && <><span className="door-day">{game}</span><span className="door-star" /></>}
                  </span>
                  <span className="door-flap" aria-hidden="true" onTransitionEnd={(event) => {
                    if (opening === game && event.target === event.currentTarget && event.propertyName === 'transform') goToDoor(href);
                  }}>
                    <span className="door-face">
                      <span className="door-value">{game}</span>
                      {locked && <span className="door-lock"><Icon name="lock" /></span>}
                    </span>
                    <span className="door-back" />
                  </span>
                </Door>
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
