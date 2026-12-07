import { RouteObject } from 'react-router';
import { lazy } from 'react';
import HomePage from './pages/index';
import ProdNotFoundPage from './pages/_404';

const NotFoundPage = ProdNotFoundPage;

const RegisterPage = lazy(() => import('./pages/register'));
const LoginPage = lazy(() => import('./pages/login'));
const DashboardPage = lazy(() => import('./pages/dashboard'));
const WalletPage = lazy(() => import('./pages/wallet'));
const ReferralsPage = lazy(() => import('./pages/referrals'));
const GamesPage = lazy(() => import('./pages/games'));
const ResponsibleGamingPage = lazy(() => import('./pages/responsible-gaming'));
const PromotionsPage = lazy(() => import('./pages/promotions'));
const VipPage = lazy(() => import('./pages/vip'));
const PlayPage = lazy(() => import('./pages/play'));
const ProfilePage = lazy(() => import('./pages/profile'));
const AdminPage = lazy(() => import('./pages/admin'));
const ForgotPasswordPage = lazy(() => import('./pages/forgot-password'));
const ResetPasswordPage = lazy(() => import('./pages/reset-password'));

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/wallet', element: <WalletPage /> },
  { path: '/referrals', element: <ReferralsPage /> },
  { path: '/games', element: <GamesPage /> },
  { path: '/responsible-gaming', element: <ResponsibleGamingPage /> },
  { path: '/promotions', element: <PromotionsPage /> },
  { path: '/vip', element: <VipPage /> },
  { path: '/play', element: <PlayPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: '/admin', element: <AdminPage /> },
  { id: 'airo-not-found', path: '*', element: <NotFoundPage /> },
];

export type Path = '/' | '/register' | '/login' | '/dashboard' | '/wallet' | '/referrals' | '/games' | '/responsible-gaming' | '/promotions' | '/vip' | '/play' | '/profile' | '/admin';
export type Params = Record<string, string | undefined>;
