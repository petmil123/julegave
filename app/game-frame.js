import Link from 'next/link';
import { CalendarTrim } from './calendar-trim';

export function GameHeading({ title, instructions }) {
  return (
    <div className="game-heading">
      <h2>{title}</h2>
      <details className="game-instructions">
        <summary aria-label="Slik spiller du">i</summary>
        <p>{instructions}</p>
      </details>
    </div>
  );
}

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
