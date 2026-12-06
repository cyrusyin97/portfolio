import { useCallback, useEffect, useState } from 'react';

import { Hero } from './components/hero/Hero';
import { Contact } from './components/sections/Contact';
import { Experience } from './components/sections/Experience';
import { Profile } from './components/sections/Profile';
import { Projects } from './components/sections/Projects';
import { Skills } from './components/sections/Skills';
import { Backdrop } from './components/shell/Backdrop';
import { CommandPalette } from './components/shell/CommandPalette';
import { Inspector } from './components/shell/Inspector';
import { StatusBar } from './components/shell/StatusBar';
import { CONTACT, NAV_UI } from './content/profile';
import { useI18n } from './i18n';
import { installFoldNavigation } from './lib/fold';

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

export function App() {
  const { l } = useI18n();
  const [inspect, setInspect] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const toggleInspect = useCallback(() => setInspect((on) => !on), []);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => installFoldNavigation(), []);

  useEffect(() => {
    document.documentElement.dataset.inspect = inspect ? 'on' : 'off';
  }, [inspect]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'i' || event.key === 'I') toggleInspect();
      if (event.key === '/') {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleInspect]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        {l(NAV_UI.skipToContent)}
      </a>
      <Backdrop />
      <StatusBar inspect={inspect} onToggleInspect={toggleInspect} onOpenPalette={openPalette} />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Profile />
        <Experience />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <footer className="wrap contact__foot mono" data-c="Footer">
        <span>© {new Date().getFullYear()} Zhanghaoxiang (Cyrus) Yin</span>
        <span>{l(CONTACT.footer)}</span>
        <span className="contact__hint">{l(CONTACT.hint)}</span>
      </footer>
      <Inspector active={inspect} />
      <CommandPalette open={paletteOpen} onClose={closePalette} inspect={inspect} onToggleInspect={toggleInspect} />
    </>
  );
}
