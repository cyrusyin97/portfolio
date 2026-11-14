import { HERO, LINKS } from '../../content/profile';
import { useI18n } from '../../i18n';
import { ExplodedPhone } from './ExplodedPhone';
import './hero.css';

function Letters({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <>
      {Array.from(text, (char, index) => (
        <span className="hero__ch" key={index} style={{ ['--i' as string]: index + offset }} aria-hidden="true">
          {char}
        </span>
      ))}
    </>
  );
}

export function Hero() {
  const { l } = useI18n();
  const ticker = [...HERO.ticker, ...HERO.ticker];

  return (
    <section className="hero" id="top" data-c="Hero">
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="hero__eyebrow mono">
            <span className="hero__avail">
              <span className="dot dot--live" />
              {l(HERO.available)}
            </span>
            <span>{l(HERO.place)}</span>
          </p>

          <h1 className="hero__name" aria-label="Cyrus Yin">
            <span className="hero__line">
              <Letters text="CYRUS" />
            </span>
            <span className="hero__line">
              <Letters text="YIN" offset={5} />
              <span className="hero__aside serif" aria-hidden="true">
                {l(HERO.aside)}
              </span>
            </span>
          </h1>

          <p className="hero__role mono">
            <span className="accent">//</span> {l(HERO.role)}
          </p>
          <p className="hero__lede">{l(HERO.lede)}</p>

          <div className="hero__cta">
            <a className="btn btn--solid" href="#projects">
              {l(HERO.ctaProjects)} <span className="arrow">↘</span>
            </a>
            {LINKS.cv ? (
              <a className="btn" href={LINKS.cv} target="_blank" rel="noopener">
                {l(HERO.ctaCv)} <span className="arrow">↗</span>
              </a>
            ) : null}
            <a className="btn" href={LINKS.github} target="_blank" rel="noopener">
              GitHub <span className="arrow">↗</span>
            </a>
          </div>
        </div>

        <div className="hero__stage">
          <ExplodedPhone />
        </div>
      </div>

      <div className="hero__ticker" aria-hidden="true" data-c="Ticker">
        <div className="hero__ticker-track">
          {ticker.map((word, index) => (
            <span key={index} className={index % 3 === 0 ? 'is-solid' : ''}>
              {word}
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
