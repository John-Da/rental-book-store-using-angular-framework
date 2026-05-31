import { Injectable, signal } from '@angular/core';
import { Toast } from '../../../shared/models/toast.model';

@Injectable({ providedIn: 'root' })
export class ToastModalService {
  toasts = signal<Toast[]>([]);
  private counter = 0;

  show(message: string, type: Toast['type'] = 'success', duration = 3000) {
    const id = ++this.counter;
    this.toasts.update(t => [...t, { id, message, type }]);
    setTimeout(() => this.dismiss(id), duration);
  }

  dismiss(id: number) {
    this.toasts.update(t => t.filter(toast => toast.id !== id));
  }
}