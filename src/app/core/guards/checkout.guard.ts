import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const checkoutGuard: CanActivateFn = () => {
  const router = inject(Router);
  const navigation = router.getCurrentNavigation();
  const state = navigation?.extras?.state;

  const fromApp = state?.['fromApp'] === true;
  const fromAwaiting = state?.['fromAwaiting'] === true;

  if (fromApp || fromAwaiting) {
    return true;
  }

  router.navigate(['/cart']);
  return false;
};
