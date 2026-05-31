import { Component, inject } from '@angular/core';
import { ToastModalService } from '../../../core/services/toast/toast-modal.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css'
})
export class ToastComponent {
  toastService = inject(ToastModalService);

  toastClass(type: string): string {
    return {
      success: 'bg-[var(--color-bg-page)] border-green-200 text-green-700',
      error: 'bg-[var(--color-bg-page)] border-red-200 text-red-600',
      info: 'bg-[var(--color-bg-page)] border-[var(--color-border)] text-[var(--color-text)]',
    }[type] ?? '';
  }

  iconClass(type: string): string {
    return {
      success: 'fa-solid fa-circle-check text-green-500',
      error: 'fa-solid fa-circle-xmark text-red-500',
      info: 'fa-solid fa-circle-info text-blue-500',
    }[type] ?? '';
  }
}