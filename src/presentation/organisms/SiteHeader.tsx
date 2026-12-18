import { useI18n } from '../../i18n/I18nProvider';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { ToolMenu } from '../molecules/ToolMenu';
import type { Tool } from '../navigation/tools';

export function SiteHeader({ tool }: { tool: Tool }) {
  const { language, setLanguage, m } = useI18n();
  return (
    <header className="site-header">
      <div className="bar">
        <span className="brand">Math 3D</span>
        <ToolMenu label={m.toolGroup} names={m.tools} current={tool} />
        <LanguageSwitcher label={m.languageGroup} value={language} onChange={setLanguage} />
      </div>
    </header>
  );
}
