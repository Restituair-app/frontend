import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { Suspense } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { lazy } from 'react';
const CompletarCadastro = lazy(() => import('./pages/CompletarCadastro'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/Login'));
const RecoveryPage = lazy(() => import('./pages/Recovery'));
const ChangePasswordPage = lazy(() => import('./pages/ChangePassword'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
const AppDownloadPage = lazy(() => import('./pages/AppDownloadPage'));
const PremiumPage = lazy(() => import('./pages/PremiumPage'));

const { Pages, Layout, mainPage } = pagesConfig;

const PageFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, navigateToLogin } = useAuth();
  const isLoadingSession = isLoadingPublicSettings || isLoadingAuth;
  const currentPath = window.location.pathname;
  const isRootPath = currentPath === '/';
  const isPublicPage =
    currentPath === '/' ||
    currentPath === '/LandingPage' ||
    currentPath === '/Login' ||
    currentPath === '/recovery' ||
    currentPath.startsWith('/change-password/') ||
    currentPath === '/terms' ||
    currentPath === '/privacy' ||
    currentPath === '/support' ||
    currentPath === '/premium' || currentPath === '/app';

  if (isRootPath && isLoadingSession) {
    return <PageFallback />;
  }

  // Páginas públicas sempre acessíveis sem esperar auth.
  if (isPublicPage) {
    return (
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/LandingPage'} replace />} />
          <Route path="/LandingPage" element={<LandingPage />} />
          <Route path="/Login" element={<LoginPage />} />
          <Route path="/recovery" element={<RecoveryPage />} />
          <Route path="/change-password/:token" element={<ChangePasswordPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/app" element={<AppDownloadPage />} />
          <Route path="/premium" element={<PremiumPage />} />
          <Route path="*" element={<Navigate to="/LandingPage" replace />} />
        </Routes>
      </Suspense>
    );
  }

  // Aguardar verificações de auth
  if (isLoadingSession) {
    return <PageFallback />;
  }

  // Erros de autenticação
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required' || authError.type === 'unknown') {
      navigateToLogin();
      return null;
    }
  }

  // App autenticado
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      <Route path="/LandingPage" element={
        <Suspense fallback={<PageFallback />}><LandingPage /></Suspense>
      } />
      <Route path="/recovery" element={
        <Suspense fallback={<PageFallback />}><RecoveryPage /></Suspense>
      } />
      <Route path="/change-password/:token" element={
        <Suspense fallback={<PageFallback />}><ChangePasswordPage /></Suspense>
      } />
      <Route path="/terms" element={
        <Suspense fallback={<PageFallback />}><TermsPage /></Suspense>
      } />
      <Route path="/privacy" element={
        <Suspense fallback={<PageFallback />}><PrivacyPage /></Suspense>
      } />
      <Route path="/support" element={
        <Suspense fallback={<PageFallback />}><SupportPage /></Suspense>
      } />
      <Route path="/premium" element={
        <Suspense fallback={<PageFallback />}><PremiumPage /></Suspense>
      } />
      <Route path="/CompletarCadastro" element={
        <Suspense fallback={<PageFallback />}><CompletarCadastro /></Suspense>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <Suspense fallback={<PageFallback />}>
                <Page />
              </Suspense>
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <SonnerToaster richColors position="top-center" />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
