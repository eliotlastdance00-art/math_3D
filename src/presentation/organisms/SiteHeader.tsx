import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { ToolMenu } from '../molecules/ToolMenu';
import { takeMenuFocus } from '../navigation/menuFocus';
import type { Tool } from '../navigation/tools';

/** `tool` is null on the start page, which the site's name leads back to. */
export function SiteHeader({ tool }: { tool: Tool | null }) {
  const { language, setLanguage, m } = useI18n();
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (takeMenuFocus()) header.current?.querySelector<HTMLElement>('a[aria-current="page"]')?.focus({ preventScroll: true });
  }, []);
  return (
    <header className="site-header" ref={header}>
      <div className="bar">
        <a className="brand" href="#" aria-current={tool === null ? 'page' : undefined}>
          Math 3D
        </a>
        <ToolMenu label={m.toolGroup} names={m.tools} current={tool} />
        <LanguageSwitcher label={m.languageGroup} value={language} onChange={setLanguage} />
      </div>
    </header>
  );
}
