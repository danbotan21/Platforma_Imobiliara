import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { ErrorPage, NotFoundPage } from '@/features/info/StatusPages'
import { RequireAdmin, RequireAuth } from './guards'
import { AccountLayout } from './layouts/AccountLayout'
import { AdminLayout } from './layouts/AdminLayout'
import { RootLayout } from './layouts/RootLayout'

/**
 * All pages of the site. Each page's code is loaded only when it is visited
 * (`lazy`), so the first load stays small.
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <InitialLoad />,
    children: [
      {
        index: true,
        lazy: () => import('@/features/home/HomePage').then((m) => ({ Component: m.HomePage })),
      },

      // Search and listings
      {
        path: 'chirie',
        lazy: () =>
          import('@/features/search/SearchPage').then((m) => ({ Component: m.RentSearchPage })),
      },
      {
        path: 'cumpara',
        lazy: () =>
          import('@/features/search/SearchPage').then((m) => ({ Component: m.SaleSearchPage })),
      },
      {
        path: 'anunt/:slug',
        lazy: () =>
          import('@/features/listing/ListingPage').then((m) => ({ Component: m.ListingPage })),
      },
      {
        path: 'comparatie',
        lazy: () =>
          import('@/features/saved/SavedPages').then((m) => ({ Component: m.ComparePage })),
      },
      {
        path: 'favorite',
        lazy: () =>
          import('@/features/saved/SavedPages').then((m) => ({ Component: m.FavoritesPage })),
      },

      // Homes, buildings and areas
      {
        path: 'verifica',
        lazy: () => import('@/features/check/CheckPage').then((m) => ({ Component: m.CheckPage })),
      },
      // A home needs its id; without one, send people to the address search.
      { path: 'locuinta', element: <Navigate to='/verifica' replace /> },
      {
        path: 'locuinta/:unitId',
        lazy: () => import('@/features/unit/UnitPage').then((m) => ({ Component: m.UnitPage })),
      },
      {
        path: 'bloc/:slug',
        lazy: () =>
          import('@/features/building/BuildingPage').then((m) => ({ Component: m.BuildingPage })),
      },
      {
        path: 'zona/:slug',
        lazy: () => import('@/features/area/AreaPage').then((m) => ({ Component: m.AreaPage })),
      },

      // Contributions (need an account)
      {
        path: 'publica',
        element: (
          <RequireAuth>
            <Outlet />
          </RequireAuth>
        ),
        children: [
          {
            index: true,
            lazy: () =>
              import('@/features/publish/PublishPage').then((m) => ({ Component: m.PublishPage })),
          },
        ],
      },
      {
        path: 'recenzie/noua',
        element: (
          <RequireAuth>
            <Outlet />
          </RequireAuth>
        ),
        children: [
          {
            index: true,
            lazy: () =>
              import('@/features/review/WriteReviewPage').then((m) => ({
                Component: m.WriteReviewPage,
              })),
          },
        ],
      },

      // Authentication
      {
        path: 'autentificare',
        lazy: () => import('@/features/auth/AuthPages').then((m) => ({ Component: m.SignInPage })),
      },
      {
        path: 'inregistrare',
        lazy: () =>
          import('@/features/auth/AuthPages').then((m) => ({ Component: m.RegisterPage })),
      },
      {
        path: 'parola-uitata',
        lazy: () =>
          import('@/features/auth/AuthPages').then((m) => ({ Component: m.ForgotPasswordPage })),
      },

      {
        path: 'resetare-parola',
        lazy: () =>
          import('@/features/auth/AuthPages').then((m) => ({ Component: m.ResetPasswordPage })),
      },
      {
        path: 'confirma-email',
        lazy: () =>
          import('@/features/auth/AuthPages').then((m) => ({ Component: m.ConfirmEmailPage })),
      },

      // Account
      {
        path: 'cont',
        element: (
          <RequireAuth>
            <AccountLayout />
          </RequireAuth>
        ),
        children: [
          {
            index: true,
            lazy: () =>
              import('@/features/account/AccountPages').then((m) => ({
                Component: m.OverviewPage,
              })),
          },
          {
            path: 'cautari',
            lazy: () =>
              import('@/features/account/AccountPages').then((m) => ({
                Component: m.SavedSearchesPage,
              })),
          },
          {
            path: 'cautari/:id',
            lazy: () =>
              import('@/features/account/ActivityPages').then((m) => ({
                Component: m.SavedSearchPage,
              })),
          },
          {
            path: 'vazute',
            lazy: () =>
              import('@/features/account/ActivityPages').then((m) => ({
                Component: m.RecentPage,
              })),
          },
          {
            path: 'vizionari',
            lazy: () =>
              import('@/features/account/AccountPages').then((m) => ({ Component: m.VisitsPage })),
          },
          {
            path: 'oferte',
            lazy: () =>
              import('@/features/account/ActivityPages').then((m) => ({
                Component: m.MyOffersPage,
              })),
          },
          {
            path: 'mesaje',
            lazy: () =>
              import('@/features/account/AccountPages').then((m) => ({
                Component: m.MessagesPage,
              })),
          },
          {
            path: 'recenzii',
            lazy: () =>
              import('@/features/account/AccountPages').then((m) => ({
                Component: m.MyReviewsPage,
              })),
          },
          {
            path: 'raportari',
            lazy: () =>
              import('@/features/account/ActivityPages').then((m) => ({
                Component: m.ReportsPage,
              })),
          },
          {
            path: 'anunturi',
            lazy: () =>
              import('@/features/account/PublisherPages').then((m) => ({
                Component: m.MyListingsPage,
              })),
          },
          {
            path: 'anunturi/:id/statistici',
            lazy: () =>
              import('@/features/account/PublisherPages').then((m) => ({
                Component: m.ListingStatsPage,
              })),
          },
          {
            path: 'anunturi/:id/editare',
            lazy: () =>
              import('@/features/publish/PublishPage').then((m) => ({
                Component: m.EditListingPage,
              })),
          },
          {
            path: 'cereri',
            lazy: () =>
              import('@/features/account/PublisherPages').then((m) => ({
                Component: m.RequestsPage,
              })),
          },
          {
            path: 'recenzii-primite',
            lazy: () =>
              import('@/features/account/PublisherPages').then((m) => ({
                Component: m.ReceivedReviewsPage,
              })),
          },
          {
            path: 'documente',
            lazy: () =>
              import('@/features/account/PublisherPages').then((m) => ({
                Component: m.DocumentsPage,
              })),
          },
          {
            path: 'notificari',
            lazy: () =>
              import('@/features/account/AccountPages').then((m) => ({
                Component: m.NotificationsPage,
              })),
          },
          {
            path: 'setari',
            lazy: () =>
              import('@/features/account/AccountPages').then((m) => ({
                Component: m.SettingsPage,
              })),
          },
        ],
      },

      // Public pages
      {
        path: 'recenzii',
        lazy: () =>
          import('@/features/review/ReviewsPage').then((m) => ({ Component: m.ReviewsPage })),
      },
      {
        path: 'profil/:id',
        lazy: () =>
          import('@/features/profile/ProfilePage').then((m) => ({ Component: m.ProfilePage })),
      },

      // Information
      {
        path: 'despre',
        lazy: () => import('@/features/info/InfoPages').then((m) => ({ Component: m.AboutPage })),
      },
      {
        path: 'ajutor',
        lazy: () => import('@/features/info/InfoPages').then((m) => ({ Component: m.HelpPage })),
      },
      {
        path: 'termeni',
        lazy: () => import('@/features/info/InfoPages').then((m) => ({ Component: m.TermsPage })),
      },
      {
        path: 'confidentialitate',
        lazy: () => import('@/features/info/InfoPages').then((m) => ({ Component: m.PrivacyPage })),
      },
      // StatusPages is already in the main bundle (guards and pages use it), so no lazy import.
      { path: '*', Component: NotFoundPage },
    ],
  },
  {
    path: 'admin',
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <InitialLoad />,
    children: [
      {
        index: true,
        lazy: () =>
          import('@/features/admin/AdminPages').then((m) => ({ Component: m.AdminOverviewPage })),
      },
      {
        path: 'moderare',
        lazy: () =>
          import('@/features/admin/AdminPages').then((m) => ({ Component: m.ModerationPage })),
      },
      {
        path: 'anunturi',
        lazy: () =>
          import('@/features/admin/AdminPages').then((m) => ({ Component: m.ListingsAdminPage })),
      },
      {
        path: 'utilizatori',
        lazy: () => import('@/features/admin/AdminPages').then((m) => ({ Component: m.UsersPage })),
      },
      {
        path: 'blocuri',
        lazy: () =>
          import('@/features/admin/AdminPages').then((m) => ({ Component: m.BuildingsAdminPage })),
      },
      {
        path: 'jurnal',
        lazy: () => import('@/features/admin/AdminPages').then((m) => ({ Component: m.AuditPage })),
      },
    ],
  },
])

/** Shown while the first lazy page loads; an empty screen of the right height avoids a jump. */
function InitialLoad() {
  return <div aria-busy className='min-h-dvh' />
}
