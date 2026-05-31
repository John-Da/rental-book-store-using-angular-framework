import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginService } from '../services/auth/login-service/login.service';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  const loginService = inject(LoginService);

  if (!loginService.isLoggedIn()) {
    return true;
  }

  router.navigate(['/']);
  return false;
};