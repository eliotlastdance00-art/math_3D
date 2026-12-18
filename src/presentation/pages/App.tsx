import { useEffect } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useTool } from '../navigation/useTool';
import { HomePage } from './HomePage';
import { MatrixPage } from './MatrixPage';

export function App() {
  const { m } = useI18n();
  const tool = useTool();

  useEffect(() => {
    document.title = `${tool === 'kesik' ? m.pageTitle : m.matrix.pageTitle} — Math 3D`;
  }, [tool, m]);

  return tool === 'kesik' ? <HomePage /> : <MatrixPage />;
}
