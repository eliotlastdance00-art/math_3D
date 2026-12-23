import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { ErrorBoundary } from '../atoms/ErrorBoundary';
import type { Page as PageName, Tool } from '../navigation/tools';
import { usePage } from '../navigation/usePage';
import { SiteHeader } from '../organisms/SiteHeader';
import { HomePage } from './HomePage';

/**
 * Each tool's code comes when it is opened, so the start page does not wait for all five; once a
 * page is shown, the rest are fetched quietly, so going from tool to tool stays instant.
 */
const LOADERS: Record<Tool, () => Promise<{ default: ComponentType }>> = {
  kesik: () => import('./CutPage').then((module) => ({ default: module.CutPage })),
  matrisa: () => import('./MatrixPage').then((module) => ({ default: module.MatrixPage })),
  funksiya: () => import('./SurfacePage').then((module) => ({ default: module.SurfacePage })),
  yzygiderlik: () => import('./SequencePage').then((module) => ({ default: module.SequencePage })),
  ahtimallyk: () => import('./ChancePage').then((module) => ({ default: module.ChancePage })),
};

const PAGES: Record<PageName, ComponentType> = {
  home: HomePage,
  kesik: lazy(LOADERS.kesik),
  matrisa: lazy(LOADERS.matrisa),
  funksiya: lazy(LOADERS.funksiya),
  yzygiderlik: lazy(LOADERS.yzygiderlik),
  ahtimallyk: lazy(LOADERS.ahtimallyk),
};

function fetchTheRest() {
  // A failed fetch here is tried again when the tool is opened.
  for (const load of Object.values(LOADERS)) load().catch(() => {});
}

/** The menu stays, so the student can go on with another tool. */
function PageFailed({ page }: { page: PageName }) {
  const { m } = useI18n();
  return (
    <div className="page-failed">
      <SiteHeader tool={page === 'home' ? null : page} />
      <p role="alert">{m.pageFailed}</p>
    </div>
  );
}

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
  // What search results show under the title: the same words the start page uses for each page.
  const description = page === 'home' ? m.home.intro : m.home.about[page];

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1000));
    idle(fetchTheRest);
  }, []);

  const Page = PAGES[page];
  return (
    <ErrorBoundary key={`${page}-${version}`} fallback={<PageFailed page={page} />}>
      <Suspense>
        <Page />
      </Suspense>
    </ErrorBoundary>
  );
}
