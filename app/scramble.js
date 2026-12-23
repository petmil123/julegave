'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { GameHeading } from './game-frame';
import { REWARD_LETTERS } from './minigames/letters';

const ANSWER = 'CURLING';
const EMPTY_SLOTS = REWARD_LETTERS.map(() => null);

const icons = {
  gift: <><path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12"/><path d="M12 9H8.5A2.5 2.5 0 1 1 11 6.5L12 9Zm0 0h3.5A2.5 2.5 0 1 0 13 6.5L12 9Z"/></>,
  lock: <><rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3m-3 4v2"/></>,
  sparkle: <path d="M12 2c.9 6 4 9.1 10 10-6 .9-9.1 4-10 10C11.1 16 8 12.9 2 12c6-.9 9.1-4 10-10Z"/>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4m.1 3h.01"/></>,
  reset: <><path d="M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6"/></>,
  shuffle: <><path d="m17 3 4 4-4 4m0 2 4 4-4 4M3 7h3c4 0 5 10 9 10h6M3 17h3c4 0 5-10 9-10h6"/></>,
  hint: <><path d="M9 18h6m-5 4h4M8.1 14.4a6 6 0 1 1 7.8 0c-.6.5-.9 1-.9 1.6H9c0-.6-.3-1.1-.9-1.6Z"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
};

export function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

export function HelpDialog() {
  const dialog = useRef(null);

  return (
    <>
      <button className="help-button" onClick={() => dialog.current.showModal()}><Icon name="help" /> How to play</button>
      <dialog ref={dialog} className="help-dialog" aria-labelledby="help-title">
        <form method="dialog"><button className="close-button" aria-label="Close instructions"><Icon name="close" /></button></form>
        <h2 id="help-title">How to play</h2>
        <ol>
          <li>Complete the seven minigames to collect your letters.</li>
          <li>Tap, drag, or type the letters to fill the seven spaces.</li>
          <li>Tap a placed letter or press Backspace to take a letter back. You can also drag a letter to a different space.</li>
          <li>The gift opens when you spell the right word. Choose <strong>Check word</strong> or press Enter for feedback on a complete guess.</li>
        </ol>
        <form method="dialog"><button className="primary-button">Let’s play <Icon name="arrow" /></button></form>
      </dialog>
    </>
  );
}

export function Scramble({ initiallySolved = false, onSolve }) {
  const [bank, setBank] = useState(REWARD_LETTERS);
  const [slots, setSlots] = useState(() => initiallySolved ? ANSWER.split('') : EMPTY_SLOTS);
  const [result, setResult] = useState(initiallySolved ? 'correct' : '');
  const [hint, setHint] = useState(false);
  const [dropTarget, setDropTarget] = useState(null);
  const count = slots.filter(Boolean).length;
  const won = result === 'correct';

  function place(letter, target = slots.indexOf(null)) {
    if (won || target < 0 || !bank.includes(letter)) return;
    const from = slots.indexOf(letter);
    if (target === from) return;

    const updated = [...slots];
    if (from >= 0) updated[from] = slots[target];
    updated[target] = letter;
    setSlots(updated);
    evaluateWord(updated);
  }

  function remove(index) {
    if (won || index < 0) return;
    setSlots(slots.map((letter, position) => position === index ? null : letter));
    setResult('');
  }

  function reset() {
    setSlots(EMPTY_SLOTS);
    setBank(REWARD_LETTERS);
    setResult('');
    setHint(false);
    setDropTarget(null);
  }

  function shuffle() {
    const current = bank.filter((letter) => !slots.includes(letter));
    const available = [...current];
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }
    if (available.every((letter, i) => letter === current[i])) {
      available.push(available.shift());
    }
    let index = 0;
    setBank(bank.map((letter) => slots.includes(letter) ? letter : available[index++]));
  }

  function checkWord() {
    if (count !== slots.length || won) return;
    evaluateWord(slots, 'incorrect');
  }

  function evaluateWord(letters, incorrectResult = '') {
    const correct = letters.join('') === ANSWER;
    setResult(correct ? 'correct' : incorrectResult);
    if (correct) onSolve?.();
  }

  const handleKey = useEffectEvent((event) => {
    if (won || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return;
    const letter = event.key.toUpperCase();
    if (bank.includes(letter) && !slots.includes(letter)) {
      event.preventDefault();
      place(letter);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      remove(slots.findLastIndex(Boolean));
    } else if (event.key === 'Enter' && !event.target.closest?.('button, a')) {
      event.preventDefault();
      checkWord();
    }
  });

  useEffect(() => {
    const listener = (event) => handleKey(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  function startDrag(event, letter) {
    event.dataTransfer.setData('text/plain', letter);
    event.dataTransfer.effectAllowed = 'move';
  }

  function allowDrop(event, target) {
    if (won) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setDropTarget(target);
  }

  return (
    <section className="final-scramble" aria-labelledby="board-title" lang="nb">
      <div className="board-top">
        <GameHeading id="board-title" title="Sett sammen bokstavene"
          instructions="Trykk, dra eller skriv bokstavene for å danne et ord. Trykk på en plassert bokstav eller bruk rettetasten for å ta den tilbake. Gaven avsløres når ordet er riktig." />
        <button className="subtle-button hint-button" disabled={won} aria-expanded={hint && !won} aria-controls="puzzle-hint" onClick={() => setHint(!hint)}><Icon name="hint" /> {hint && !won ? 'Skjul hint' : 'Få et hint'}</button>
      </div>
      <p className="hint-panel" id="puzzle-hint" hidden={!hint || won}>I denne vintersporten koster spillerne isen foran en stein som glir.</p>

      <div className="board-body">
        <div className="group-caption" id="answer-label"><span>Ditt ord</span><span className="count">{count} / {slots.length}</span></div>
        <div className={`tile-row answer-row${won ? ' solved' : ''}${result === 'incorrect' ? ' incorrect' : ''}`} role="group" aria-labelledby="answer-label">
          {slots.map((letter, index) => (
            <div key={index} className={`slot${dropTarget === index ? ' drop-target' : ''}`}
              onDragOver={(event) => allowDrop(event, index)}
              onDrop={(event) => {
                event.preventDefault();
                setDropTarget(null);
                place(event.dataTransfer.getData('text/plain'), index);
              }}>
              {letter ? (
                <button className="tile placed" type="button" aria-label={`Fjern ${letter} fra plass ${index + 1}`} disabled={won} draggable={!won}
                  onClick={() => remove(index)} onDragStart={(event) => startDrag(event, letter)} onDragEnd={() => setDropTarget(null)}>{letter}</button>
              ) : <span aria-hidden="true" className="slot-dash" />}
            </div>
          ))}
        </div>
        <p className={`feedback ${result}`} role="status">{result === 'incorrect' ? 'Prøv en annen rekkefølge. Bokstavene ligger fortsatt på plass.' : ''}</p>
        <div className="group-caption" id="bank-label">Bokstaver</div>
        <div className={`tile-row bank-row${won ? ' solved' : ''}${dropTarget === 'bank' ? ' drop-target' : ''}`} role="group" aria-labelledby="bank-label"
          onDragOver={(event) => allowDrop(event, 'bank')}
          onDrop={(event) => {
            event.preventDefault();
            setDropTarget(null);
            remove(slots.indexOf(event.dataTransfer.getData('text/plain')));
          }}>
          {bank.map((letter) => (
            <button key={letter} type="button" className="tile bank-tile" disabled={slots.includes(letter)} aria-label={`Plasser ${letter}`}
              draggable={!slots.includes(letter)} onDragStart={(event) => startDrag(event, letter)} onDragEnd={() => setDropTarget(null)} onClick={() => place(letter)}>{letter}</button>
          ))}
        </div>
      </div>
      <div className="board-actions">
        <div className="secondary-actions">
          <button className="subtle-button" disabled={won || count > slots.length - 2} onClick={shuffle}><Icon name="shuffle" /> Stokk om</button>
          <button className="subtle-button" disabled={won || (!count && bank === REWARD_LETTERS && !hint)} onClick={reset}><Icon name="reset" /> Nullstill</button>
        </div>
        {won ? <button className="primary-button" onClick={reset}>Spill igjen <Icon name="reset" /></button> :
          <button className="primary-button" disabled={count !== slots.length} onClick={checkWord}>Sjekk ordet <Icon name="arrow" /></button>}
      </div>
    </section>
  );
}
