'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Icon } from '../../scramble';
import { REWARD_LETTERS } from '../letters';
import { awardLetter, useEarnedCount } from '../progress';
import { LetterLogic } from './letter-logic';
import { LetterReward } from './letter-reward';
import { KimsGame } from './kims-game';
import { MusicScramble } from './music-scramble';
import { PictureRebus } from './picture-rebus';
import { WordGuess } from './word-guess';

const CountryGuess = dynamic(() => import('./country-guess').then((module) => module.CountryGuess));

function MinigameContent({ game, letter }) {
  const completeGame = () => awardLetter(game);
  if (letter === 'I') return <MusicScramble onSolve={completeGame} />;
  if (letter === 'L') return <CountryGuess onSolve={completeGame} />;
  if (letter === 'C') return <LetterLogic solution={letter} onSolve={completeGame} />;
  if (letter === 'G') return (
    <div className="physical-task" lang="nb">
      <h2>Finn regelen</h2>
      <p>Si et ord. Spillmesteren forteller om ordet er godkjent eller ikke. Når alle får godkjent på en runde er spillet fullført. Det er ikke lov å snakke om hva regelen er.</p>
      <button className="primary-button" type="button" onClick={completeGame}>Fullfør oppgaven <Icon name="arrow" /></button>
    </div>
  );
  if (letter === 'N') return <WordGuess onSolve={completeGame} />;
  if (letter === 'U') return <KimsGame onSolve={completeGame} />;
  if (letter === 'R') return <PictureRebus onSolve={completeGame} />;

  return <button className="primary-button" type="button" onClick={completeGame}><Icon name="gift" /> Reveal letter</button>;
}

export function Minigame({ game }) {
  const earned = useEarnedCount();
  const letter = REWARD_LETTERS[game - 1];
  if (earned === null) return <p role="status">Loading your progress…</p>;

  if (game > earned + 1) {
    return (
      <>
        <p>Complete minigame {earned + 1} first.</p>
        <Link className="primary-button" href={`/minigames/${earned + 1}`}>Continue <Icon name="arrow" /></Link>
      </>
    );
  }

  return (
    <>
      <MinigameContent game={game} letter={letter} />
      {game <= earned && <LetterReward letter={letter} />}
    </>
  );
}
