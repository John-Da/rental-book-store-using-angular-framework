import { Component, signal, OnDestroy, inject, OnInit } from '@angular/core';
import {
  RouterOutlet, Router, NavigationStart,
  NavigationEnd, NavigationCancel,
  NavigationError, Event as RouterEvent
} from '@angular/router';
import { Subscription } from 'rxjs';
import { LoadingModal } from './screens/modals/loading/loading.modal';
import { CommonModule } from '@angular/common';
import { LoginService } from './core/services/auth/login-service/login.service';
import { UiStateService } from './core/services/ui-state/ui-state.service';
import { ToastComponent } from './shared/components/toast/toast.component';
import { AuthModalComponent } from './shared/components/auth-modal/auth-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, LoadingModal, CommonModule, AuthModalComponent, ToastComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class AppComponent implements OnInit, OnDestroy {
  protected readonly title = signal('FolioLeaflet');

  sessionDialog = inject(UiStateService);
  private loginService = inject(LoginService);
  private router = inject(Router);
  private routerSub: Subscription;

  isCheckingSession = signal(true); // starts true
  isLoading = false;

  constructor() {
    this.routerSub = this.router.events.subscribe((event: RouterEvent) => {
      if (event instanceof NavigationStart) this.isLoading = true;
      if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) this.isLoading = false;
    });
  }

  continueAsGuest() {
    this.sessionDialog.hide();
  }

  goToLogin() {
    this.sessionDialog.hide();
    this.router.navigate(['/auth/login']);
  }

  ngOnInit() {
    this.loginService.checkSession().subscribe({
      next: () => setTimeout(() => this.isCheckingSession.set(false)),
      error: () => setTimeout(() => this.isCheckingSession.set(false)),
    });
  }

  ngOnDestroy(): void {
    this.routerSub.unsubscribe();
  }
}