import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UiStateService {
  isLoadingOut = signal(false);

  show() {
    setTimeout(() => {
      this.isLoadingOut.set(true);
      setTimeout(() => this.hide(), 4000);
    });
  }

  hide() {
    setTimeout(() => this.isLoadingOut.set(false));
  }
}
