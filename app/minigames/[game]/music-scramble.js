'use client';

import { useEffect, useState } from 'react';
import { Icon } from '../../scramble';
import { makeMusicClips, OPENING_HOOK, ROUNDS } from './music-clips';

const SOURCE = '/music-scramble.mp3';

function normalizeTitle(value) {
  return value.toLowerCase().replace(/[^a-z]/g, '');
}

function MusicRound({ clips, onSolve }) {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState('');
  const [incorrect, setIncorrect] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const guess = normalizeTitle(answer);
  const lastRound = round === ROUNDS.length - 1;

  useEffect(() => {
    const url = URL.createObjectURL(clips[round]);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [clips, round]);

  function checkAnswer(event) {
    event.preventDefault();
    if (!guess) return;
    if (guess === 'itsbeginningtolookalotlikechristmas') onSolve();
    else setIncorrect(true);
  }

  function nextClip() {
    setAudioUrl('');
    setRound(round + 1);
    setAnswer('');
    setIncorrect(false);
  }

  return (
    <>
      <div className="music-player">
        <div className="group-caption"><span>{ROUNDS[round].title}</span><span className="count">Klipp {round + 1} av {ROUNDS.length}</span></div>
        {audioUrl && <audio key={audioUrl} src={audioUrl} controls preload="metadata" aria-label={`${ROUNDS[round].title}, klipp ${round + 1}`} />}
      </div>
      <form className="minigame-form" onSubmit={checkAnswer}>
        <label htmlFor="song-answer">Sangtittel</label>
        <div className="minigame-form-row">
          <input id="song-answer" value={answer} autoComplete="off" spellCheck={false} aria-invalid={incorrect}
            aria-describedby="song-feedback" onChange={(event) => { setAnswer(event.target.value); setIncorrect(false); }} />
          <button className="primary-button" type="submit" disabled={!guess}>Sjekk svaret <Icon name="arrow" /></button>
        </div>
        <p className={`feedback${incorrect ? ' incorrect' : ''}`} id="song-feedback" role="status">
          {incorrect && (lastRound ? 'Prøv igjen. Du kan spille av klippet på nytt.' : 'Prøv igjen, eller gå videre til neste klipp.')}
        </p>
        {!lastRound && <button className="subtle-button" type="button" onClick={nextClip}>Gi opp og hør neste klipp <Icon name="arrow" /></button>}
      </form>
    </>
  );
}

export function MusicScramble({ onSolve }) {
  const [clips, setClips] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadRecording() {
      try {
        const response = await fetch(SOURCE, { signal: controller.signal });
        if (!response.ok) return;
        const tracks = await makeMusicClips(await response.arrayBuffer());
        if (!controller.signal.aborted) setClips(tracks);
      } catch {
        if (!controller.signal.aborted) setError('Lydklippet kunne ikke leses. Velg en annen lydfil.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadRecording();
    return () => controller.abort();
  }, []);

  async function prepareRecording(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setLoading(true);
    setError('');
    try {
      setClips(await makeMusicClips(await data.get('recording').arrayBuffer(), Number(data.get('start'))));
    } catch (problem) {
      setError(problem instanceof RangeError
        ? 'Velg en starttid med minst 20 sekunder igjen av lydfilen.'
        : 'Lydfilen kunne ikke leses. Prøv en MP3- eller WAV-fil.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="music-scramble" lang="nb">
      <h2>Gjett julesangen</h2>
      <p className="logic-instructions">Hør klippet og gjett sangtittelen. Står du fast, kan du gå videre til neste klipp.</p>
      {clips ? <MusicRound clips={clips} onSolve={onSolve} /> : (
        <form className="minigame-form music-setup" onSubmit={prepareRecording} hidden={loading && !error}>
          <p className="logic-instructions">Velg en lydfil for å lage de tre klippene.</p>
          <label htmlFor="song-recording">Lydfil</label>
          <input id="song-recording" name="recording" type="file" accept="audio/*" required />
          <label htmlFor="song-start">Starttid i sekunder</label>
          <input id="song-start" name="start" type="number" min="0" step="0.1" defaultValue={OPENING_HOOK} required />
          <p className="feedback" role="status">{error}</p>
          <button className="primary-button" type="submit" disabled={loading}>Klargjør klipp</button>
        </form>
      )}
      {loading && <p className="feedback" role="status">Klargjør lyd …</p>}
    </div>
  );
}
