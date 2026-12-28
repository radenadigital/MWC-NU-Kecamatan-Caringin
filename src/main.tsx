import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { MwcNuProvider } from './context/MwcNuContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <MwcNuProvider>
      <App />
    </MwcNuProvider>
  </ErrorBoundary>
);
