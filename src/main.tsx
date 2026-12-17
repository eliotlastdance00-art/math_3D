import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nProvider } from './i18n/I18nProvider';
import { HomePage } from './presentation/pages/HomePage';
import './presentation/styles/tokens.css';
import './presentation/styles/base.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');

createRoot(root).render(
  <StrictMode>
    <I18nProvider>
      <HomePage />
    </I18nProvider>
  </StrictMode>,
);
