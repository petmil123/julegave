'use client';

import { useSyncExternalStore } from 'react';
import { REWARD_LETTERS } from './letters';

const STORAGE_KEY = 'julegave.letters-earned';
const SOLVED_KEY = 'julegave.scramble-solved';
const PROGRESS_EVENT = 'julegave:progress';

function readProgress() {
  const count = Number(window.localStorage.getItem(STORAGE_KEY));
  return Number.isInteger(count) && count >= 0 && count <= REWARD_LETTERS.length ? count : 0;
}

function subscribe(listener) {
  window.addEventListener('storage', listener);
  window.addEventListener(PROGRESS_EVENT, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(PROGRESS_EVENT, listener);
  };
}

export function useEarnedCount() {
  return useSyncExternalStore(subscribe, readProgress, () => null);
}

function readSolved() {
  return window.localStorage.getItem(SOLVED_KEY) === 'true';
}

export function useScrambleSolved() {
  return useSyncExternalStore(subscribe, readSolved, () => false);
}

export function markScrambleSolved() {
  if (readProgress() !== REWARD_LETTERS.length || readSolved()) return;
  window.localStorage.setItem(SOLVED_KEY, 'true');
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function awardLetter(game) {
  if (game !== readProgress() + 1 || game > REWARD_LETTERS.length) return;
  window.localStorage.setItem(STORAGE_KEY, String(game));
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function restartMinigames() {
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(SOLVED_KEY);
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}
