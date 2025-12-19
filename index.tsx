import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary, ToastProvider, OfflineIndicator } from './components/common';
import { ProjectProvider } from './contexts';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <ProjectProvider>
          <OfflineIndicator />
          <App />
        </ProjectProvider>
      </ToastProvider>
    </ErrorBoundary>
  </React.StrictMode>
);