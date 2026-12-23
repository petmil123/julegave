import Link from 'next/link';
import { CalendarTrim } from './calendar-trim';

export function GameFrame({ children, title }) {
  return (
    <main className="calendar-display game-display">
      <section className="board minigame-board game-card" aria-labelledby="minigame-title">
        <CalendarTrim />
        <h1 className="game-counter" id="minigame-title">{title}</h1>
        <div className="game-body">{children}</div>
      </section>
      <nav className="calendar-tools" aria-label="Calendar">
        <Link className="help-button" href="/">Back to calendar</Link>
      </nav>
    </main>
  );
}
