import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './index.css';
import App from './App';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6 flex items-center justify-center">
          <div className="max-w-xl w-full bg-white dark:bg-slate-900 border border-rose-500/40 rounded-sm p-6 space-y-4 shadow-lg">
            <h1 className="text-lg font-bold text-rose-600 dark:text-rose-400">
              Runtime Error Detected
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              The app caught an error instead of showing a blank screen:
            </p>
            <pre className="p-3 rounded-xs bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {this.state.error.message}
              {'\n'}
              {this.state.error.stack}
            </pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xs bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    indexedDB.deleteDatabase('ece_study_hub_custom_courses_db');
                  } catch {
                    // ignore
                  }
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-xs border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer"
              >
                Clear Custom Courses (IndexedDB) &amp; Reload
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.clear();
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-xs border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Reset Local Settings &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>
);
