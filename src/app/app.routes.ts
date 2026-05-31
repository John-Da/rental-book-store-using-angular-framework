import { Routes } from '@angular/router';
import { authGuard } from './core/guards/Auth.guard';
import { guestGuard } from './core/guards/Guest.guard';
import { checkoutGuard } from './core/guards/checkout.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      // ── Public routes — no guard ──
      {
        path: '',
        title: 'Online Book Rental Books Store | Folio-Leaflet',
        loadComponent: () => import('./screens/home-page/homepage').then((m) => m.Homepage),
      },
      {
        path: 'books',
        title: 'All Books on Store | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/browse-books-page/bookspage').then((m) => m.Bookspage),
      },
      {
        path: 'v/:slug/:id',
        title: 'Book Detail | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/modals/book-detail/bookdetail.modal').then((m) => m.BookdetailModal),
      },
      {
        path: 'order',
        title: 'Order Detail | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/modals/rental-detail/rentaldetail.component').then(
            (m) => m.RentaldetailComponent,
          ),
      },
      {
        path: 'cart',
        // canActivate: [authGuard],
        title: 'Shopping Cart | Folio-Leaflet',
        loadComponent: () => import('./screens/cart/cart').then((m) => m.Cart),
      },

      // ── Auth-required routes ──
      {
        path: 'order',
        canActivate: [authGuard],
        title: 'Order Detail | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/modals/rental-detail/rentaldetail.component').then(
            (m) => m.RentaldetailComponent,
          ),
      },
      {
        path: 'profile',
        // canActivate: [authGuard],
        title: 'Profile | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/dashboard/user-profile-page/userprofilepage').then(
            (m) => m.Userprofilepage,
          ),
      },
      {
        path: 'history',
        // canActivate: [authGuard],
        title: 'Rental History | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/dashboard/history-page/historypage').then((m) => m.Historypage),
      },
      {
        path: 'checkout',
        // canActivate: [authGuard],
        canActivate: [checkoutGuard],
        title: 'Checkout | Folio-Leaflet',
        loadComponent: () => import('./screens/checkout/checkout').then((m) => m.CheckoutComponent),
      },

      {
        path: 'rental/:id',
        // canActivate: [authGuard],
        title: 'Order Detail | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/dashboard/history-page/order-detail/order-detail').then(
            (m) => m.OrderDetail,
          ),
      },
    ],
  },

  // ── Auth Layout — guestGuard is correct here ──
  {
    path: 'auth',
    loadComponent: () => import('./layouts/auth-layout/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: 'login',
        title: 'Login | Folio-Leaflet',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./screens/auth/login-page/loginpage').then((m) => m.LoginpageComponent),
      },
      {
        path: 'signup',
        title: 'Sign Up | Folio-Leaflet',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./screens/auth/signup-page/signuppage').then((m) => m.SignuppageComponent),
      },
    ],
  },

  {
    path: 'resources',
    children: [
      {
        path: 'faq',
        title: 'FAQ | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/faq-page/faq-page').then((m) => m.FaqPage),
      },
      {
        path: 'privacy-policy',
        title: 'Privacy Policy | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/privacy-page/privacy-page').then((m) => m.PrivacyPage),
      },
      {
        path: 'terms-&-conditions',
        title: 'Terms & Conditons | Folio-Leaflet',
        loadComponent: () =>
          import('./screens/terms-page/terms-page').then((m) => m.TermsPage),
      }
    ]
  },

  {
    path: 'loading',
    title: 'Loading | Folio-Leaflet',
    loadComponent: () =>
      import('./screens/modals/loading/loading.modal').then((m) => m.LoadingModal),
  },

  //   ── Catch-all: must be last ──
  {
    path: '**',
    title: 'Page Not Found | Folio-Leaflet',
    loadComponent: () =>
      import('./screens/modals/page-404/page404.component').then((m) => m.Page404Component),
  },
];
