import { LANGUAGES, type Language } from '../../i18n/language';
import { ToggleButton } from '../atoms/ToggleButton';

const NAMES: Record<Language, string> = { tk: 'Türkmençe', ru: 'Русский', en: 'English' };

interface Props {
  label: string;
  value: Language;
  onChange: (language: Language) => void;
}

export function LanguageSwitcher({ label, value, onChange }: Props) {
  return (
    <div className="languages" role="group" aria-label={label}>
      {LANGUAGES.map((language) => (
        <ToggleButton
          key={language}
          lang={language}
          pressed={language === value}
          aria-label={`${language.toUpperCase()}, ${NAMES[language]}`}
          onClick={() => onChange(language)}
        >
          {language.toUpperCase()}
        </ToggleButton>
      ))}
    </div>
  );
}
