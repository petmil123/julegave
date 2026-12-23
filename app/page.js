import Image from 'next/image';
import { HelpDialog, Icon } from './scramble';
import { LetterQuest } from './letter-quest';

export default function Home() {
  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <div className="wordmark"><span className="brand-icon"><Icon name="gift" /></span> Julegave</div>
          <HelpDialog />
        </div>
      </header>
      <main className="shell">
        <section className="hero" aria-labelledby="title">
          <div className="hero-copy">
            <p className="eyebrow"><Icon name="sparkle" /> A GIFT TO UNWRAP</p>
            <h1 id="title">Christmas <em>Word Scramble</em></h1>
            <p className="intro">Play seven minigames to collect the letters.<br className="desktop-break" /> Put them in order to unwrap your gift.</p>
          </div>
          <div className="hero-art">
            <Image src="/christmas-gift.webp" alt="" fill sizes="(max-width: 700px) 92vw, 500px" preload unoptimized />
          </div>
        </section>
        <LetterQuest />
      </main>
      <footer className="shell footer"><Icon name="sparkle" /> Merry Christmas <Icon name="sparkle" /></footer>
    </>
  );
}
