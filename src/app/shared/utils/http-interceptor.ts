import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, filter, switchMap, take, throwError } from 'rxjs';
import { LoginService } from '../../core/services/auth/login-service/login.service';
import { ToastModalService } from '../../core/services/toast/toast-modal.service';
import { AuthModalService } from '../../core/services/auth/auth-modal/auth-modal.service';
import { UiStateService } from '../../core/services/ui-state/ui-state.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    const loginService = inject(LoginService);
    const sessionDialog = inject(UiStateService);
    const toast = inject(ToastModalService);
    const authModal = inject(AuthModalService);

    const isAuthRoute =
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/refresh') ||
        req.url.includes('/auth/logout');

    return next(req.clone({ withCredentials: true })).pipe(
        catchError((error: HttpErrorResponse) => {

            if (error.status !== 401 || isAuthRoute) {
                return throwError(() => error);
            }

            if (loginService.isCurrentlyRefreshing) {
                return loginService.refreshDone.pipe(
                    filter(done => done === true),
                    take(1),
                    switchMap(() => next(req.clone({ withCredentials: true })))
                );
            }

            loginService.startRefresh();

            return loginService.refresh().pipe(
                switchMap(() => {
                    loginService.completeRefresh(true);
                    return next(req.clone({ withCredentials: true }));
                }),
                catchError((refreshError: HttpErrorResponse) => {
                    loginService.completeRefresh(false);
                    loginService.clearSession();

                    toast.show('Your session has expired. Please log in again.', 'info');
                    router.navigate(['/']);
                    authModal.open('login');

                    return throwError(() => refreshError);
                })
            );
        })
    );
};