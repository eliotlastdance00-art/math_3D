import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useTool } from '../navigation/useTool';
import { HomePage } from './HomePage';
import { MatrixPage } from './MatrixPage';

export function App() {
  const { m } = useI18n();
  const tool = useTool();
  const shown = useRef(tool);

  useEffect(() => {
    document.title = tool === 'kesik' ? m.pageTitle : m.matrix.pageTitle;
  }, [tool, m]);

  // Changing tool rebuilds the page and drops the keyboard focus: put it back on the menu.
  useEffect(() => {
    if (shown.current === tool) return;
    shown.current = tool;
    if (document.activeElement === document.body) {
      document.querySelector<HTMLElement>('.tools [aria-current="page"]')?.focus({ preventScroll: true });
    }
  }, [tool]);

  return tool === 'kesik' ? <HomePage /> : <MatrixPage />;
}
