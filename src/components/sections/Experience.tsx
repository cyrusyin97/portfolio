import { EXPERIENCE } from '../../content/profile';
import { useI18n } from '../../i18n';
import { useFold } from '../../lib/fold';
import { useReveal } from '../../lib/hooks';
import { AutoplayLab } from '../exhibits/AutoplayLab';
import { Fold } from '../shell/Fold';
import { SectionHead } from '../shell/SectionHead';
import './experience.css';

export function Experience() {
  const { l } = useI18n();
  const [open, toggle] = useFold('experience');
  const headRef = useReveal<HTMLDivElement>();
  const copyRef = useReveal<HTMLDivElement>();
  const labRef = useReveal<HTMLDivElement>();

  const total = EXPERIENCE.roles.reduce((sum, role) => sum + role.months, 0);

  return (
    <section className={`section exp${open ? '' : ' is-collapsed'}`} id="experience" tabIndex={-1} data-c="Experience">
      <div className="wrap">
        <SectionHead index="02" title="Experience" note={l(EXPERIENCE.note)} fold={{ id: 'experience', open, onToggle: toggle }} />

        <Fold id="experience" open={open}>
          <div className="exp__company" data-reveal ref={headRef} data-c="Employer">
            <div className="exp__company-name">
              <h3>{EXPERIENCE.company}</h3>
              <p className="mono">{l(EXPERIENCE.location)} · 2021 → 2026</p>
            </div>
            <ol className="exp__rail" aria-label="Roles">
              {EXPERIENCE.roles.map((role, index) => (
                <li key={role.from} style={{ flexGrow: role.months / total }} className={index === EXPERIENCE.roles.length - 1 ? 'is-senior' : ''}>
                  <span className="exp__rail-bar" />
                  <span className="exp__rail-title">{l(role.title)}</span>
                  <span className="mono exp__rail-dates">
                    {role.from} — {role.to}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="exp__track">
            <div className="exp__copy" data-reveal ref={copyRef}>
              <h4>{l(EXPERIENCE.title)}</h4>
              <ul className="exp__bullets">
                {EXPERIENCE.bullets.map((bullet, index) => (
                  <li key={index}>{l(bullet)}</li>
                ))}
              </ul>
            </div>
            <div data-reveal ref={labRef} style={{ ['--d' as string]: '100ms' }}>
              <AutoplayLab />
            </div>
          </div>
        </Fold>
      </div>
    </section>
  );
}
