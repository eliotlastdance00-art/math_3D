import { useEffect, type ComponentType } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import type { Tool } from '../navigation/tools';
import { useTool } from '../navigation/useTool';
import { ChancePage } from './ChancePage';
import { HomePage } from './HomePage';
import { MatrixPage } from './MatrixPage';
import { SequencePage } from './SequencePage';
import { SurfacePage } from './SurfacePage';

const PAGES: Record<Tool, ComponentType> = {
  kesik: HomePage,
  matrisa: MatrixPage,
  funksiya: SurfacePage,
  yzygiderlik: SequencePage,
  ahtimallyk: ChancePage,
};

export function App() {
  const { m } = useI18n();
  const tool = useTool();
  const titles: Record<Tool, string> = {
    kesik: m.pageTitle,
    matrisa: m.matrix.pageTitle,
    funksiya: m.surface.pageTitle,
    yzygiderlik: m.sequence.pageTitle,
    ahtimallyk: m.chance.pageTitle,
  };
  const title = `${titles[tool]} — Math 3D`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  const Page = PAGES[tool];
  return <Page />;
}
