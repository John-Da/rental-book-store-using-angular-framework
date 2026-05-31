import { Injectable, signal } from '@angular/core';
import { AuthModalView } from '../../../../shared/models/auth.model';


@Injectable({ providedIn: 'root' })
export class AuthModalService {
  isOpen = signal(false);
  view = signal<AuthModalView>('login');

  open(view: AuthModalView = 'login') {
    this.view.set(view);
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
  }

  switchTo(view: AuthModalView) {
    this.view.set(view);
  }
}