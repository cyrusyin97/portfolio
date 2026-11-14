import { describe, expect, it } from 'vitest';

import * as profile from '../src/content/profile';
import * as projects from '../src/content/projects';
import { PROJECTS } from '../src/content/projects';
import * as skills from '../src/content/skills';
import { SKILL_GROUPS } from '../src/content/skills';
import { detectLocale, localeFromTag } from '../src/i18n';

type Copy = { en: string; zh: string; zhHans: string };

const join = (value: unknown) => (Array.isArray(value) ? value.join('') : value);

/** Collect every localized value (`{ en, zh, ... }`, strings or string arrays) found anywhere inside a value. */
function copies(value: unknown, found: Copy[] = []): Copy[] {
  if (Array.isArray(value)) {
    for (const item of value) copies(item, found);
  } else if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if ('en' in record && 'zh' in record) {
      found.push({ en: String(join(record.en)), zh: String(join(record.zh)), zhHans: String(join(record.zhHans ?? '')) });
    } else for (const item of Object.values(record)) copies(item, found);
  }
  return found;
}

const ALL = copies([profile, projects, skills]);

/* A handful of very common characters whose two forms differ, enough to catch a pasted wrong script. */
const TRADITIONAL_ONLY = /[們個這來為與專資體術發開關聯網頁應數據經歷項訊後當點時對選擇從會]/;
const SIMPLIFIED_ONLY = /[们个这来为与专资体术发开关联网页应数据经历项讯后当点时对选择从会]/;

describe('content integrity', () => {
  it.each(PROJECTS.map((project) => [project.id, project] as const))('%s: has an idea, performance notes and an outline', (_id, project) => {
    expect(project.idea.length).toBeGreaterThan(0);
    expect(project.performance.length).toBeGreaterThan(0);
    expect(project.outline.length).toBeGreaterThan(1);
    expect(project.facts).toHaveLength(3);
  });

  it('every string exists in English, Traditional and Simplified Chinese', () => {
    expect(ALL.length).toBeGreaterThan(100);
    for (const copy of ALL) {
      expect(copy.en.trim(), copy.en).not.toBe('');
      expect(copy.zh.trim(), copy.en).not.toBe('');
      expect(copy.zhHans.trim(), copy.en).not.toBe('');
    }
  });

  it('keeps each Chinese variant in its own script', () => {
    for (const copy of ALL) {
      expect(copy.zhHans, copy.zh).not.toMatch(TRADITIONAL_ONLY);
      expect(copy.zh, copy.zhHans).not.toMatch(SIMPLIFIED_ONLY);
    }
  });

  it('a performance figure always says what it measures', () => {
    for (const project of PROJECTS) {
      for (const item of project.performance) {
        if (item.metric) expect(item.metricLabel, `${project.id}: ${item.title.en}`).toBeDefined();
      }
    }
  });

  it('lists each skill once', () => {
    const names = SKILL_GROUPS.flatMap((group) => group.skills);
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('detectLocale', () => {
  it('maps language tags to Traditional or Simplified Chinese', () => {
    for (const tag of ['zh', 'zh-TW', 'zh-HK', 'zh-Hant', 'zh-Hant-TW']) expect(localeFromTag(tag), tag).toBe('zh');
    for (const tag of ['zh-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-CN', 'zh_CN']) expect(localeFromTag(tag), tag).toBe('zhHans');
    for (const tag of ['en', 'en-SG', 'fr']) expect(localeFromTag(tag), tag).toBe('en');
  });

  it('prefers the query string, then the saved choice, then the browser', () => {
    expect(detectLocale('?lang=zh-TW', 'en', ['en-US'])).toBe('zh');
    expect(detectLocale('?lang=zh-Hans', 'zh', ['zh-TW'])).toBe('zhHans');
    expect(detectLocale('', 'zhHans', ['en-US'])).toBe('zhHans');
    expect(detectLocale('', null, ['en-SG', 'zh-CN'])).toBe('zhHans');
    expect(detectLocale('?lang=en', 'zh', ['zh-TW'])).toBe('en');
    expect(detectLocale('', 'zh', ['en-US'])).toBe('zh');
    expect(detectLocale('', null, ['en-SG', 'zh-Hant-TW'])).toBe('zh');
    expect(detectLocale('', null, ['en-SG'])).toBe('en');
    expect(detectLocale('', 'garbage', ['fr'])).toBe('en');
  });
});
