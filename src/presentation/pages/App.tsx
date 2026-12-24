import { useEffect, type ComponentType } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import type { Page as PageName } from '../navigation/tools';
import { usePage } from '../navigation/usePage';
import { ChancePage } from './ChancePage';
import { CutPage } from './CutPage';
import { HomePage } from './HomePage';
import { MatrixPage } from './MatrixPage';
import { RoundPage } from './RoundPage';
import { SequencePage } from './SequencePage';
import { SurfacePage } from './SurfacePage';

/**
 * All six tools come in one file. Measured 2026-12-23 (slow 4G, phone CPU 4× slower, 5 runs):
 * a file per tool made the start page 0.2 s faster but each tool page 0.13–0.17 s slower, even with
 * the tool's file fetched early, and students mostly arrive on a tool page from a teacher's link.
 */
const PAGES: Record<PageName, ComponentType> = {
  home: HomePage,
  kesik: CutPage,
  matrisa: MatrixPage,
  funksiya: SurfacePage,
  yzygiderlik: SequencePage,
  ahtimallyk: ChancePage,
  aylanma: RoundPage,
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
    aylanma: m.round.pageTitle,
  };
  const title = page === 'home' ? `Math 3D: ${titles.home}` : `${titles[page]} — Math 3D`;
  // What search results show under the title: the same words the start page uses for each page.
  const description = page === 'home' ? m.home.intro : m.home.about[page];

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);

  const Page = PAGES[page];
  return <Page key={version} />;
}
