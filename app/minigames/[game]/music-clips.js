const CLIP_SECONDS = 20;
const SAMPLE_RATE = 44100;
export const OPENING_HOOK = 34;

export const ROUNDS = [
  { title: 'Baklengs', reverse: true, speed: 1 },
  { title: 'Saktere', reverse: false, speed: 0.75 },
  { title: 'Raskere', reverse: false, speed: 1.3 },
];

function encodeClip(samples, start, frames, { reverse, speed }) {
  const trackRate = Math.round(SAMPLE_RATE * speed);
  const frameSize = samples.length * 2;
  const byteLength = frames * frameSize;
  const view = new DataView(new ArrayBuffer(44 + byteLength));

  view.setUint32(0, 0x52494646); // RIFF
  view.setUint32(4, 36 + byteLength, true);
  view.setUint32(8, 0x57415645); // WAVE
  view.setUint32(12, 0x666d7420); // fmt
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, samples.length, true);
  view.setUint32(24, trackRate, true);
  view.setUint32(28, trackRate * frameSize, true);
  view.setUint16(32, frameSize, true);
  view.setUint16(34, 16, true);
  view.setUint32(36, 0x64617461); // data
  view.setUint32(40, byteLength, true);

  let offset = 44;
  for (let frame = 0; frame < frames; frame++) {
    const index = start + (reverse ? frames - frame - 1 : frame);
    for (const channel of samples) {
      const sample = Math.max(-1, Math.min(1, channel[index]));
      view.setInt16(offset, sample * 32767, true);
      offset += 2;
    }
  }

  return new Blob([view.buffer], { type: 'audio/wav' });
}

export async function makeMusicClips(bytes, startSeconds) {
  const decoder = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const recording = await decoder.decodeAudioData(bytes);
  const frames = CLIP_SECONDS * SAMPLE_RATE;
  // Bundled audio can be the full recording or an excerpt that starts at the hook.
  const hookStart = OPENING_HOOK * SAMPLE_RATE;
  const start = startSeconds === undefined
    ? (recording.length >= hookStart + frames ? hookStart : 0)
    : Math.round(startSeconds * SAMPLE_RATE);
  if (start < 0 || start + frames > recording.length) throw new RangeError('Clip extends beyond recording');

  const channels = Math.min(2, recording.numberOfChannels);
  const samples = Array.from({ length: channels }, (_, channel) => recording.getChannelData(channel));
  return ROUNDS.map((round) => encodeClip(samples, start, frames, round));
}
