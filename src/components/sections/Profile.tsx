import { HERO, PROFILE } from '../../content/profile';
import { useI18n } from '../../i18n';
import { useFold } from '../../lib/fold';
import { useReveal } from '../../lib/hooks';
import { Fold } from '../shell/Fold';
import { SectionHead } from '../shell/SectionHead';
import './profile.css';

export function Profile() {
  const { l, locale } = useI18n();
  const [open, toggle] = useFold('profile');
  const mainRef = useReveal<HTMLDivElement>();
  const sheetRef = useReveal<HTMLElement>();

  return (
    <section className={`section profile${open ? '' : ' is-collapsed'}`} id="profile" tabIndex={-1} data-c="Profile">
      <div className="wrap">
        <SectionHead index="01" title="Profile" note={l(PROFILE.note)} fold={{ id: 'profile', open, onToggle: toggle }} />

        <Fold id="profile" open={open}>
          <div className="profile__grid">
            <div className="profile__main" data-reveal ref={mainRef}>
              <p className="profile__statement">
                {PROFILE.statement[locale].map((part, index) =>
                  index % 2 === 1 ? (
                    <span key={index} className="serif accent">
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </p>
              <div className="profile__paras">
                {PROFILE.paragraphs.map((paragraph, index) => (
                  <p key={index}>{l(paragraph)}</p>
                ))}
              </div>
            </div>

            <aside className="profile__sheet panel crop" data-reveal ref={sheetRef} style={{ ['--d' as string]: '120ms' }} data-c="FactSheet">
              <div className="profile__sheet-head mono">
                <span>spec_sheet.yml</span>
                <span>rev 2026.11</span>
              </div>
              <dl>
                {PROFILE.sheet.map((row) => (
                  <div className="profile__row" key={row.k.en}>
                    <dt className="mono">{l(row.k)}</dt>
                    <dd>{l(row.v)}</dd>
                  </div>
                ))}
                <div className="profile__row">
                  <dt className="mono">{l(PROFILE.statusKey)}</dt>
                  <dd className="profile__status">
                    <span className="dot dot--live" />
                    {l(HERO.available)}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </Fold>
      </div>
    </section>
  );
}
