'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { REWARD_LETTERS } from './letters';

const LEGACY_KEY = 'julegave.letters-earned';
const SOLVED_KEY = 'julegave.scramble-solved';
const PROGRESS_EVENT = 'julegave:progress';
const GAME_NUMBERS = REWARD_LETTERS.map((_, index) => index + 1);

function completionKey(game) {
  return `julegave.game-completed.${game}`;
}

function readCompletedGames() {
  // The old counter represented the completed prefix of the calendar.
  const count = Number(window.localStorage.getItem(LEGACY_KEY));
  const legacyCount = Number.isInteger(count) && count > 0 && count <= GAME_NUMBERS.length ? count : 0;
  return GAME_NUMBERS.filter((game) => game <= legacyCount || window.localStorage.getItem(completionKey(game)) === 'true');
}

function readSnapshot() {
  return readCompletedGames().join(',');
}

function subscribe(listener) {
  window.addEventListener('storage', listener);
  window.addEventListener(PROGRESS_EVENT, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(PROGRESS_EVENT, listener);
  };
}

export function useCompletedGames() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => null);
  return useMemo(() => snapshot === null ? null : snapshot.split(',').filter(Boolean).map(Number), [snapshot]);
}

function readSolved() {
  return window.localStorage.getItem(SOLVED_KEY) === 'true';
}

export function useScrambleSolved() {
  return useSyncExternalStore(subscribe, readSolved, () => false);
}

export function markScrambleSolved() {
  if (readCompletedGames().length !== GAME_NUMBERS.length || readSolved()) return;
  window.localStorage.setItem(SOLVED_KEY, 'true');
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function awardLetter(game) {
  if (!GAME_NUMBERS.includes(game) || readCompletedGames().includes(game)) return;
  window.localStorage.setItem(completionKey(game), 'true');
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function restartMinigames() {
  window.localStorage.removeItem(LEGACY_KEY);
  GAME_NUMBERS.forEach((game) => window.localStorage.removeItem(completionKey(game)));
  window.localStorage.removeItem(SOLVED_KEY);
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}
