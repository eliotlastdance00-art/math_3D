import { useI18n } from '../../i18n/I18nProvider';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { ToolMenu } from '../molecules/ToolMenu';
import type { Tool } from '../navigation/tools';

/** `tool` is null on the start page, which the site's name leads back to. */
export function SiteHeader({ tool }: { tool: Tool | null }) {
  const { language, setLanguage, m } = useI18n();
  return (
    <header className="site-header">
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
