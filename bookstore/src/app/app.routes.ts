import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home').then(m => m.Home)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register').then(m => m.Register)
  },
  {
    path: 'catalog',
    loadComponent: () => import('./catalog/catalog').then(m => m.Catalog)
  },
  {
    path: 'books/:id',
    loadComponent: () => import('./book-detail/book-detail').then(m => m.BookDetail)
  },
  {
    path: 'cart',
    loadComponent: () => import('./cart/cart').then(m => m.Cart),
    canActivate: [authGuard]
  },
  {
    path: 'checkout',
    loadComponent: () => import('./checkout/checkout').then(m => m.Checkout),
    canActivate: [authGuard]
  },
  {
    path: 'orders',
    loadComponent: () => import('./orders/orders').then(m => m.Orders),
    canActivate: [authGuard]
  },
  {
    path: 'account',
    loadComponent: () => import('./account/account').then(m => m.Account),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin').then(m => m.Admin),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
