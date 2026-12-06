import type { ReactNode } from 'react';

import { PROJECTS, PROJECT_UI, type Project } from '../../content/projects';
import { useI18n } from '../../i18n';
import { useFold } from '../../lib/fold';
import { useReachable, useReveal } from '../../lib/hooks';
import { LiveFrame } from '../exhibits/LiveFrame';
import { PolarisDemo } from '../exhibits/PolarisDemo';
import { ShotGallery } from '../exhibits/ShotGallery';
import { Fold, FoldToggle } from '../shell/Fold';
import { SectionHead } from '../shell/SectionHead';
import './projects.css';

function Block({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div className="proj__block" data-reveal ref={ref}>
      <div className="proj__block-head">
        <h4 className="mono">
          <span className="accent-p">▍</span>
          {label}
        </h4>
        {hint ? <span className="mono proj__block-hint">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

/** The playable demo while its server answers, and the screenshots either way. */
function GamePreview({ project }: { project: Project }) {
  const { l } = useI18n();
  const demo = useReachable(project.demo);
  return (
    <>
      {project.demo && demo === 'up' ? (
        <Block label={l(PROJECT_UI.playable)} hint={new URL(project.demo).host}>
          <LiveFrame url={project.demo} title={`${project.name} playable demo`} note={l(PROJECT_UI.frame.demoNote)} />
        </Block>
      ) : null}
      <Block label={l(demo === 'up' ? PROJECT_UI.screenshots : PROJECT_UI.preview)} hint={l(PROJECT_UI.gallery.title)}>
        <ShotGallery />
      </Block>
    </>
  );
}

function Preview({ project }: { project: Project }) {
  const { l } = useI18n();
  if (project.id === 'ufc' && project.live) {
    return (
      <Block label={l(PROJECT_UI.preview)} hint={new URL(project.live).host}>
        <LiveFrame url={project.live} title={`${project.name} live site`} />
      </Block>
    );
  }
  if (project.id === 'bg') return <GamePreview project={project} />;
  return (
    <Block label={l(PROJECT_UI.preview)} hint={l(PROJECT_UI.polaris.playTitle)}>
      <div className="proj__polaris">
        <div className="proj__polaris-phone">
          <PolarisDemo />
        </div>
        <div className="proj__rules">
          <h5 className="mono">{l(PROJECT_UI.polaris.rulesTitle)}</h5>
          <ol>
            {PROJECT_UI.polaris.rules.map((rule, index) => (
              <li key={index}>
                <span className="mono accent-p">{String(index + 1).padStart(2, '0')}</span>
                {l(rule)}
              </li>
            ))}
          </ol>
          <p className="proj__polaris-note">{l(PROJECT_UI.polaris.playBlurb)}</p>
        </div>
      </div>
    </Block>
  );
}

function Chapter({ project }: { project: Project }) {
  const { l } = useI18n();
  const foldId = `project-${project.id}`;
  const [open, toggle] = useFold(foldId);
  const headRef = useReveal<HTMLElement>();
  const overviewRef = useReveal<HTMLDivElement>();
  const demoUp = useReachable(project.demo) === 'up';
  const status = demoUp && project.demoStatus ? { label: project.demoStatus, live: true } : project.status;

  return (
    <article
      className={`proj${open ? '' : ' is-collapsed'}`}
      id={foldId}
      style={{ ['--p-accent' as string]: project.accent, ['--mark' as string]: project.accent }}
      data-c={`Project:${project.id}`}
    >
      <header className="proj__head" data-reveal ref={headRef}>
        <div className="proj__topline mono">
          <span className="proj__idx">P/{project.index}</span>
          <span>{l(project.kicker)}</span>
          <span className="proj__status">
            <span className={`dot${status.live ? ' dot--live' : ''}`} />
            {l(status.label)}
          </span>
        </div>
        <h3 className="proj__name">
          <FoldToggle id={foldId} open={open} onToggle={toggle}>
            {project.name}
          </FoldToggle>
        </h3>
        <div className="proj__lede">
          <p className="proj__tagline">{l(project.tagline)}</p>
          <div className="proj__links">
            {project.live ? (
              <a className="btn btn--solid" href={project.live} target="_blank" rel="noopener">
                {l(PROJECT_UI.live)} <span className="arrow">↗</span>
              </a>
            ) : null}
            <a className="btn" href={project.github} target="_blank" rel="noopener">
              {l(PROJECT_UI.source)} <span className="arrow">↗</span>
            </a>
          </div>
        </div>
      </header>

      <Fold id={foldId} open={open}>
        <div className="proj__overview" data-reveal ref={overviewRef}>
          <div className="proj__brief">
            <h4 className="mono">
              <span className="accent-p">▍</span>
              {l(PROJECT_UI.idea)}
            </h4>
            {project.idea.map((paragraph, index) => (
              <p key={index}>{l(paragraph)}</p>
            ))}
            {project.notice ? <p className="proj__notice">{l(project.notice)}</p> : null}
          </div>
          <ul className="proj__stats">
            {project.facts.map((fact) => (
              <li key={fact.label.en}>
                <strong>{fact.value}</strong>
                <span>{l(fact.label)}</span>
              </li>
            ))}
          </ul>
        </div>

        <Preview project={project} />

        <Block label={l(PROJECT_UI.performance)}>
          <ol className="proj__highlights">
            {project.performance.map((item, index) => (
              <li key={item.title.en}>
                <span className="mono accent-p">{String(index + 1).padStart(2, '0')}</span>
                <h5>{l(item.title)}</h5>
                <p>{l(item.body)}</p>
                {item.metric ? (
                  <p className="proj__metric">
                    <strong>{item.metric}</strong>
                    {item.metricLabel ? <span>{l(item.metricLabel)}</span> : null}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="proj__perf-note">{l(project.perfNote)}</p>
        </Block>

        <Block label={l(PROJECT_UI.outline)}>
          <ol className="proj__outline">
            {project.outline.map((step) => (
              <li key={step.label.en} className={step.planned ? 'is-planned' : ''}>
                <span className="mono proj__outline-tech">{step.planned ? l(PROJECT_UI.planned) : step.tech}</span>
                <h5>{l(step.label)}</h5>
                <p>{l(step.desc)}</p>
              </li>
            ))}
          </ol>
          <ul className="proj__stack" aria-label={l(PROJECT_UI.stack)}>
            <li className="mono proj__stack-label">{l(PROJECT_UI.stack)}</li>
            {project.stack.map((item) => (
              <li key={item} className="chip">
                {item}
              </li>
            ))}
          </ul>
        </Block>
      </Fold>
    </article>
  );
}

export function Projects() {
  const { l } = useI18n();
  const [open, toggle] = useFold('projects');
  const indexRef = useReveal<HTMLDivElement>();

  return (
    <section className={`section projects${open ? '' : ' is-collapsed'}`} id="projects" tabIndex={-1} data-c="Projects">
      <div className="wrap">
        <SectionHead index="04" title="Projects" note={l(PROJECT_UI.note)} fold={{ id: 'projects', open, onToggle: toggle }} />

        <Fold id="projects" open={open}>
          <div className="projects__index" data-reveal ref={indexRef}>
            <div className="projects__intro">
              <p>{l(PROJECT_UI.intro)}</p>
              <p className="projects__agent-note">
                <span className="accent">▍</span>
                {l(PROJECT_UI.agentNote)}
              </p>
            </div>
            <ol>
              {PROJECTS.map((project) => (
                <li key={project.id} style={{ ['--p-accent' as string]: project.accent }}>
                  <a href={`#project-${project.id}`}>
                    <span className="mono">P/{project.index}</span>
                    <strong>{project.name}</strong>
                    <span className="projects__index-kicker">{l(project.kicker)}</span>
                    <span className="projects__index-arrow" aria-hidden="true">
                      ↓
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </div>

          {PROJECTS.map((project) => (
            <Chapter key={project.id} project={project} />
          ))}
        </Fold>
      </div>
    </section>
  );
}
