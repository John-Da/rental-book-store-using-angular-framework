// auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, catchError, of } from 'rxjs';
import { LoginService } from '../services/auth/login-service/login.service';
import { AuthModalService } from '../services/auth/auth-modal/auth-modal.service';

export const authGuard: CanActivateFn = () => {
  const loginService = inject(LoginService);
  const router = inject(Router);
  const authModal = inject(AuthModalService);

  if (!loginService.isLoggedIn()) {
    router.navigate(['/']);
    authModal.open('login');
    return false;
  }

  // ← This is what actually catches stale localStorage
  return loginService.checkSession().pipe(
    map(result => {
      if (result) return true;
      router.navigate(['/']);
      authModal.open('login');
      return false;
    })
  );
};