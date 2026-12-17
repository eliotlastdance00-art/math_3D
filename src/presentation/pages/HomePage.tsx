import { useI18n } from '../../i18n/I18nProvider';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';

export function HomePage() {
  const { language, setLanguage, m } = useI18n();
  return (
    <div className="home">
      <div className="stage">
        <header>
          <span className="brand">Kesik 3D</span>
          <LanguageSwitcher label={m.languageGroup} value={language} onChange={setLanguage} />
        </header>
        <img src="/mark.svg" alt="" />
      </div>
      <main>
        <h1>{m.heading}</h1>
        <p>{m.intro}</p>
        <p className="soft">{m.sceneSoon}</p>
      </main>
    </div>
  );
}
