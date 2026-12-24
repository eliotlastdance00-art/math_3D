import { useI18n } from '../../i18n/I18nProvider';
import { SiteHeader } from '../organisms/SiteHeader';

/** Round solids cut by a plane: the side view on the left, the controls and the true shape on the right. */
export function RoundPage() {
  const { m } = useI18n();
  const t = m.round;
  return (
    <div className="home lab-page round-page">
      <div className="stage">
        <SiteHeader tool="aylanma" />
      </div>
      <main>
        <h1>{t.heading}</h1>
        <p>{t.intro}</p>
      </main>
    </div>
  );
}
