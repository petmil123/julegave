'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { Icon } from '../scramble';

export function CurlingReveal({ onClose }) {
  const dialog = useRef(null);
  const heading = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    heading.current.focus();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} className="letter-reward curling-reveal" lang="nb" aria-labelledby="curling-reveal-title"
      aria-describedby="curling-reveal-description" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="letter-reward-ticket">
        <button className="curling-reveal-close" type="button" aria-label="Lukk" onClick={onClose}>
          <Icon name="close" />
        </button>
        <div className="letter-reward-emblem" aria-hidden="true">
          <span className="letter-reward-star" />
          <Image src="/minigames/success-seal.webp" alt="" width={92} height={92} unoptimized />
          <span className="letter-reward-star" />
        </div>
        <h2 id="curling-reveal-title" ref={heading} tabIndex={-1}>Riktig svar!</h2>
        <p id="curling-reveal-description" className="curling-reveal-description">
          Gaven deres er at vi skal dra på curling sammen med familien Milic og familien Enersen
        </p>
        <Image className="curling-reveal-art" src="/minigames/curling-reveal.webp" alt="" width={153} height={102} unoptimized />
      </div>
    </dialog>
  );
}
