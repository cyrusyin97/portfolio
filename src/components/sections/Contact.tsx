import { useState } from 'react';

import { CONTACT, EDUCATION, LINKS } from '../../content/profile';
import { useI18n } from '../../i18n';
import { useFold } from '../../lib/fold';
import { useReveal } from '../../lib/hooks';
import { Fold } from '../shell/Fold';
import { SectionHead } from '../shell/SectionHead';
import './contact.css';

export function Contact() {
  const { l, locale } = useI18n();
  const [copied, setCopied] = useState(false);
  const [open, toggle] = useFold('contact');
  const eduRef = useReveal<HTMLDivElement>();
  const ctaRef = useReveal<HTMLDivElement>();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${LINKS.email}`;
    }
  };

  return (
    <section className={`section contact${open ? '' : ' is-collapsed'}`} id="contact" data-c="Contact">
      <div className="wrap">
        <SectionHead index="05" title="Contact" note={l(CONTACT.note)} fold={{ id: 'contact', open, onToggle: toggle }} />

        <Fold id="contact" open={open}>
          <div className="contact__edu" data-reveal ref={eduRef}>
            <h3 className="mono">{l(EDUCATION.title)}</h3>
            <ul>
              {EDUCATION.items.map((item) => (
                <li key={item.school.en} data-c="Degree">
                  <span className="mono contact__period">{item.period}</span>
                  <span className="contact__school">{l(item.school)}</span>
                  <span className="contact__degree">
                    {l(item.degree)}
                    <i>{l(item.place)}</i>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="contact__cta" data-reveal ref={ctaRef}>
            <p className="contact__headline">
              {CONTACT.headline[locale].map((part, index) =>
                index % 2 === 1 ? (
                  <span key={index} className="serif accent">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </p>
            <a className="contact__email" href={`mailto:${LINKS.email}`}>
              {LINKS.email}
              <span aria-hidden="true">↗</span>
            </a>
            <div className="contact__actions">
              <button type="button" className="btn btn--solid" onClick={copyEmail}>
                {copied ? l(CONTACT.copied) : l(CONTACT.copy)} <span className="arrow">{copied ? '✓' : '⧉'}</span>
              </button>
              <a className="btn" href={LINKS.github} target="_blank" rel="noopener">
                GitHub <span className="arrow">↗</span>
              </a>
              {LINKS.cv ? (
                <a className="btn" href={LINKS.cv} target="_blank" rel="noopener">
                  CV · PDF <span className="arrow">↗</span>
                </a>
              ) : null}
            </div>
            <span className="sr-only" aria-live="polite">
              {copied ? l(CONTACT.copied) : ''}
            </span>
          </div>
        </Fold>
      </div>

      <footer className="wrap contact__foot mono" data-c="Footer">
        <span>© {new Date().getFullYear()} Zhanghaoxiang (Cyrus) Yin</span>
        <span>{l(CONTACT.footer)}</span>
        <span className="contact__hint">{l(CONTACT.hint)}</span>
      </footer>
    </section>
  );
}
