import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { SanctuaryErrorBoundary } from './components/SanctuaryErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <SanctuaryErrorBoundary>
    <App />
  </SanctuaryErrorBoundary>
);
