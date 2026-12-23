'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Icon } from '../../scramble';

export function LetterReward({ letter }) {
  const dialog = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} className="letter-reward" lang="nb" aria-labelledby="letter-reward-title" aria-describedby="letter-reward-description"
      onCancel={(event) => { event.preventDefault(); router.push('/'); }}>
      <div className="letter-reward-ticket">
        <div className="letter-reward-emblem" aria-hidden="true">
          <span className="letter-reward-star" />
          <Image src="/minigames/success-seal.webp" alt="" width={92} height={92} unoptimized />
          <span className="letter-reward-star" />
        </div>
        <h2 id="letter-reward-title">Riktig svar!</h2>
        <p id="letter-reward-description">Dere har avslørt en ny bokstav</p>
        <p className="letter-reward-tile" role="status" aria-label={`Bokstav ${letter}`}>{letter}</p>
        <Link className="primary-button letter-reward-back" href="/" autoFocus><Icon name="arrow" /> Neste spill</Link>
      </div>
    </dialog>
  );
}
