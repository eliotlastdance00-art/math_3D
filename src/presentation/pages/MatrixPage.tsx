import { useI18n } from '../../i18n/I18nProvider';
import { SiteHeader } from '../organisms/SiteHeader';

export function MatrixPage() {
  const { m } = useI18n();
  return (
    <div className="matrix">
      <SiteHeader tool="matrisa" />
      <main>
        <h1>{m.tools.matrisa}</h1>
        <p>{m.matrix.soon}</p>
      </main>
    </div>
  );
}
