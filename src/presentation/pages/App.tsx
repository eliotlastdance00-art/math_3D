import { useEffect, type ComponentType } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import type { Page as PageName } from '../navigation/tools';
import { usePage } from '../navigation/usePage';
import { ChancePage } from './ChancePage';
import { CutPage } from './CutPage';
import { HomePage } from './HomePage';
import { MatrixPage } from './MatrixPage';
import { SequencePage } from './SequencePage';
import { SurfacePage } from './SurfacePage';

const PAGES: Record<PageName, ComponentType> = {
  home: HomePage,
  kesik: CutPage,
  matrisa: MatrixPage,
  funksiya: SurfacePage,
  yzygiderlik: SequencePage,
  ahtimallyk: ChancePage,
};

export function App() {
  const { m } = useI18n();
  const { page, version } = usePage();
  const titles: Record<PageName, string> = {
    home: m.home.heading,
    kesik: m.pageTitle,
    matrisa: m.matrix.pageTitle,
    funksiya: m.surface.pageTitle,
    yzygiderlik: m.sequence.pageTitle,
    ahtimallyk: m.chance.pageTitle,
  };
  const title = page === 'home' ? `Math 3D: ${titles.home}` : `${titles[page]} — Math 3D`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  const Page = PAGES[page];
  return <Page key={version} />;
}
