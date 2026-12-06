import { SKILLS_UI, SKILL_GROUPS } from '../../content/skills';
import { useI18n } from '../../i18n';
import { useFold } from '../../lib/fold';
import { useReveal } from '../../lib/hooks';
import { Fold } from '../shell/Fold';
import { SectionHead } from '../shell/SectionHead';
import './skills.css';

export function Skills() {
  const { l } = useI18n();
  const [open, toggle] = useFold('skills');
  const introRef = useReveal<HTMLParagraphElement>();
  const gridRef = useReveal<HTMLDivElement>();

  return (
    <section className={`section skills${open ? '' : ' is-collapsed'}`} id="skills" tabIndex={-1} data-c="Skills">
      <div className="wrap">
        <SectionHead index="03" title="Skills" note={l(SKILLS_UI.note)} fold={{ id: 'skills', open, onToggle: toggle }} />

        <Fold id="skills" open={open}>
          <p className="skills__intro" data-reveal ref={introRef}>
            {l(SKILLS_UI.intro)}
          </p>

          <div className="skills__grid" data-reveal ref={gridRef}>
            {SKILL_GROUPS.map((group, index) => (
              <section className="skills__group" key={group.id} data-c="SkillGroup">
                <h3 className="mono">
                  <span className="accent">{String(index + 1).padStart(2, '0')}</span> {l(group.title)}
                </h3>
                <ul>
                  {group.skills.map((skill) => (
                    <li key={skill} className="skills__item">
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Fold>
      </div>
    </section>
  );
}
