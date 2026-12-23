import { notFound } from 'next/navigation';
import { GameFrame } from '../../game-frame';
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
    <GameFrame title={`Minigame ${number} of ${REWARD_LETTERS.length}`}>
      <Minigame game={number} />
    </GameFrame>
  );
}
