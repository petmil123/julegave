'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../scramble';
import { makeMusicClips, OPENING_HOOK, ROUNDS } from './music-clips';

const SOURCE = '/music-scramble.mp3';

function normalizeTitle(value) {
  return value.toLowerCase().replace(/[^a-z]/g, '');
}

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}

function Turntable({ playing = false }) {
  return (
    <div className="music-turntable" aria-hidden="true">
      <span className="music-record" data-playing={playing} />
      <span className="music-spindle" />
      <span className="music-tonearm" />
    </div>
  );
}

function MusicRound({ clips, onSolve }) {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState('');
  const [incorrect, setIncorrect] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const audio = useRef(null);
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
    if (guess === 'itsbeginningtolookalotlikechristmas') {
      audio.current?.pause();
      setPlaying(false);
      onSolve();
    } else setIncorrect(true);
  }

  function nextClip() {
    audio.current?.pause();
    setPlaying(false);
    setPosition(0);
    setDuration(0);
    setAudioUrl('');
    setRound(round + 1);
    setAnswer('');
    setIncorrect(false);
  }

  function togglePlayback() {
    const player = audio.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => setPlaying(false));
    else {
      player.pause();
      setPlaying(false);
    }
  }

  return (
    <div className="music-layout">
      <Turntable playing={playing} />
      <div className="music-controls">
        <div className="music-caption"><span>{ROUNDS[round].title}</span><span>Klipp {round + 1} av {ROUNDS.length}</span></div>
        <div className="music-player">
          {audioUrl && <audio key={audioUrl} ref={audio} src={audioUrl} preload="metadata"
            aria-label={`${ROUNDS[round].title}, klipp ${round + 1}`}
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onPlaying={() => setPlaying(true)}
            onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)} onPause={() => setPlaying(false)}
            onWaiting={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setPlaying(false)} />}
          <button className="music-play" type="button" aria-label={playing ? 'Sett på pause' : 'Spill av'} disabled={!audioUrl} onClick={togglePlayback}>
            <span className={playing ? 'music-pause-symbol' : 'music-play-symbol'} aria-hidden="true" />
          </button>
          <span className="music-time">{formatTime(position)}</span>
          <input className="music-seek" type="range" aria-label="Spole i klippet" min={0} max={duration || 0} step={.1}
            value={Math.min(position, duration)} disabled={!duration} onChange={(event) => {
              const time = Number(event.target.value);
              if (audio.current) audio.current.currentTime = time;
              setPosition(time);
            }} />
          <span className="music-time">{formatTime(duration)}</span>
        </div>
        <form className="minigame-form music-answer" onSubmit={checkAnswer}>
          <label htmlFor="song-answer">Sangtittel</label>
          <div className="minigame-form-row">
            <input id="song-answer" value={answer} placeholder="Skriv inn sangtittel her" autoComplete="off" spellCheck={false} aria-invalid={incorrect}
              aria-describedby="song-feedback" onChange={(event) => { setAnswer(event.target.value); setIncorrect(false); }} />
            <button className="primary-button" type="submit" disabled={!guess}>Sjekk svaret <Icon name="arrow" /></button>
          </div>
          <p className={`feedback${incorrect ? ' incorrect' : ''}`} id="song-feedback" role="status">
            {incorrect && (lastRound ? 'Prøv igjen. Du kan spille av klippet på nytt.' : 'Prøv igjen, eller gå videre til neste klipp.')}
          </p>
          {!lastRound && <button className="subtle-button music-next" type="button" onClick={nextClip}>Gi opp og hør neste klipp <Icon name="arrow" /></button>}
        </form>
      </div>
    </div>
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
      <div className="music-heading">
        <h2>Gjett julesangen</h2>
        <details className="music-instructions">
          <summary aria-label="Slik spiller du">i</summary>
          <p>Hør klippet og gjett sangtittelen. Står du fast, kan du gå videre til neste klipp.</p>
        </details>
      </div>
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
