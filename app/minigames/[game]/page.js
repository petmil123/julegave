import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '../../scramble';
import { REWARD_LETTERS } from '../letters';
import { Minigame } from './minigame';

export const dynamicParams = false;

export function generateStaticParams() {
  return REWARD_LETTERS.map((_, index) => ({ game: String(index + 1) }));
}

export default async function MinigamePage({ params }) {
  const { game } = await params;
  const number = Number(game);
  if (!Number.isInteger(number) || number < 1 || number > REWARD_LETTERS.length) notFound();

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <Link className="wordmark" href="/"><span className="brand-icon"><Icon name="gift" /></span> Julegave</Link>
          <Link className="help-button" href="/">Back to puzzle</Link>
        </div>
      </header>
      <main className="shell minigame-main">
        <section className="board minigame-board" aria-labelledby="minigame-title">
          <h1 id="minigame-title">Minigame {number} of {REWARD_LETTERS.length}</h1>
          <Minigame game={number} />
        </section>
      </main>
    </>
  );
}
