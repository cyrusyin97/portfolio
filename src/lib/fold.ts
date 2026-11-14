import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

/*
 * Collapse state for sections and project chapters. It lives outside React so that navigation
 * (status bar links, the command palette, the back button) can open a collapsed target before
 * the page scrolls to it. Everything starts open; nothing is persisted.
 */
const closed = new Set<string>();
const known = new Set<string>();
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isOpen(id: string): boolean {
  return !closed.has(id);
}

export function setFold(id: string, open: boolean): void {
  if (isOpen(id) === open) return;
  if (open) closed.delete(id);
  else closed.add(id);
  emit();
}

/** Open or close every fold that is currently mounted. */
export function setAllFolds(open: boolean): void {
  const before = closed.size;
  if (open) closed.clear();
  else for (const id of known) closed.add(id);
  if (closed.size !== before) emit();
}

export function registerFold(id: string): () => void {
  known.add(id);
  return () => known.delete(id);
}

/** `[open, toggle]` for one collapsible region. */
export function useFold(id: string): [boolean, () => void] {
  const open = useSyncExternalStore(
    subscribe,
    () => isOpen(id),
    () => true,
  );
  useEffect(() => registerFold(id), [id]);
  const toggle = useCallback(() => setFold(id, !isOpen(id)), [id]);
  return [open, toggle];
}

/**
 * Open the fold owned by `targetId` and every fold that contains it, committing synchronously so
 * the layout is final before anything scrolls. Returns true when something had to be opened.
 */
export function revealTarget(targetId: string): boolean {
  const node = document.getElementById(targetId);
  if (!node) return false;
  const ids = known.has(targetId) ? [targetId] : [];
  for (let body = node.closest<HTMLElement>('[data-fold]'); body; body = body.parentElement?.closest<HTMLElement>('[data-fold]') ?? null) {
    if (body.dataset.fold) ids.push(body.dataset.fold);
  }
  const toOpen = ids.filter((id) => closed.has(id));
  if (toOpen.length === 0) return false;
  flushSync(() => {
    for (const id of toOpen) closed.delete(id);
    emit();
  });
  return true;
}

/** Make in-page links and history navigation open their target first. */
export function installFoldNavigation(): () => void {
  const onClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const id = event.target.closest('a[href^="#"]')?.getAttribute('href')?.slice(1);
    if (id) revealTarget(id);
  };
  const onHashChange = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    // The browser has already scrolled against the collapsed layout; scroll again once it is open.
    if (id && revealTarget(id)) document.getElementById(id)?.scrollIntoView();
  };
  document.addEventListener('click', onClick, true);
  window.addEventListener('hashchange', onHashChange);
  return () => {
    document.removeEventListener('click', onClick, true);
    window.removeEventListener('hashchange', onHashChange);
  };
}
