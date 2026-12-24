import React, { lazy, Suspense } from 'react'
import 'antd/dist/reset.css'
import '@styles/tailwind.css'
import '@styles/index.scss'
import ReactDOM from 'react-dom/client';
import { persistor, store } from './store/index.js';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorFallback } from './components/stores/ErrorFallback.jsx';
import { PersistGate } from 'redux-persist/integration/react';
import { ThemeProvider } from './components/stores/ThemeProvider.jsx';
import { BrowserRouter } from 'react-router-dom';
import { injectStore } from './utils/http'
import GenericError from './pages/misc/GenericError.jsx';
import LoadingBox from './components/ui/LoadingBox.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // Data remains fresh for 5 minutes
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false, // Prevent refetch on window focus
      retry: (failureCount, error) => {
        // Don't retry on 403 or 404 errors
        if (error?.response?.status === 403 || error?.response?.status === 404) {
          return false;
        }
        return failureCount < 2;
      },
      suspense: false, // Disable suspense mode
      useErrorBoundary: (error) => {
        // Only show error boundary for server errors (500+)
        return error?.response?.status >= 500;
      },
      onError: async (error) => {
        if (error?.response?.status === 403) {
          // try {
          //     // Try to refresh token
          //     const refreshToken = localStorage.getItem('refreshToken');
          //     if (refreshToken) {
          //         // Call your refresh token API
          //         const response = await fetch('/api/refresh-token', {
          //             method: 'POST',
          //             headers: {
          //                 'Content-Type': 'application/json',
          //             },
          //             body: JSON.stringify({ refreshToken }),
          //         });

          //         if (response.ok) {
          //             const data = await response.json();
          //             // Save new tokens
          //             localStorage.setItem('accessToken', data.accessToken);
          //             localStorage.setItem('refreshToken', data.refreshToken);
          //             // Retry failed queries
          //             queryClient.invalidateQueries();
          //         } else {
          //             // Redirect to login if refresh token fails
          //             window.location.href = '/login';
          //         }
          //     } else {
          //         window.location.href = '/login';
          //     }
          // } catch (refreshError) {
          //     window.location.href = '/login';
          // }

          console.error('error: ', error);
        }
      }
    }
  }
});

// Clear private query results when the signed-in account changes.
let accountId = store.getState().auth.user?.id
store.subscribe(() => {
  const nextId = store.getState().auth.user?.id
  if (nextId !== accountId) {
    accountId = nextId
    queryClient.clear()
  }
})
injectStore(store)

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        // <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        //   <div className="text-center">
        //     <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        //       {i18n.t('app.errorBoundary.title')}
        //     </h1>
        //     <p className="text-gray-600 dark:text-gray-400 mb-4">
        //       {i18n.t('app.errorBoundary.description')}
        //     </p>
        //     <button
        //       onClick={() => window.location.reload()}
        //       className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        //     >
        //       {i18n.t('app.errorBoundary.reload')}
        //     </button>
        //   </div>
        // </div>
        <GenericError />
      )
    }

    return this.props.children
  }
}

const LazyApp = lazy(() => import('./App'))
const rootElement = document.getElementById('root')
const root = ReactDOM.createRoot(rootElement)
root.render(
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <Suspense fallback={<div className='flex items-center justify-center h-screen'><LoadingBox /></div>}>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <BrowserRouter>
                <LazyApp />
              </BrowserRouter>
            </ThemeProvider>
          </QueryClientProvider>
        </Suspense>
      </PersistGate>
    </Provider>
  </ErrorBoundary>
)
