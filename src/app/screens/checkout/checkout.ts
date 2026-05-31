import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ChangeDetectorRef, signal, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart/cart.service';
import { CartItem } from '../../shared/models/cart.model';
import { RentalService } from '../../core/services/rental/rental.service';
import { OrderLayout } from '../../layouts/order-layout/order-layout';
import { Rental } from '../../shared/models/rental.model';
import { ConfirmModalComponent } from '../modals/confirm-modal/confirm-modal';
import { CancelModalComponent } from '../modals/cancel-modal/cancel-modal';
import { TimeoutModalComponent } from '../modals/timeout-modal/timeout-modal';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule, RouterModule, OrderLayout,
    ConfirmModalComponent, CancelModalComponent,
    TimeoutModalComponent,
  ],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private cartService = inject(CartService);
  private rentalService = inject(RentalService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  readonly details = this.rentalService.branchDetails;

  activeTab: 'qr' | 'bank' = 'qr';
  uploadedFile: File | null = null;
  isLoading = true;
  isConfirming = false;
  errorMessage = '';
  slipError = false;
  rentalId = '';
  isComplete = signal(false);
  completedOrder = signal<Rental | null>(null);

  timeleft = 15 * 60;
  private timer: any;
  private readonly TIMER_KEY = `checkout_timer_${this.route.snapshot.queryParams['rentalId']}`;

  private _rentalItems = signal<CartItem[]>([]);

  // ✅ Plain array getter for template — @for and [rentalItems]="..." both need a plain array
  get rentalItems(): CartItem[] {
    return this._rentalItems();
  }

  get total(): number {
    return this.cartService.getTotalPrice(this._rentalItems());
  }

  get formattedTime(): string {
    const m = Math.floor(this.timeleft / 60).toString().padStart(2, '0');
    const s = (this.timeleft % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  get isExpired(): boolean {
    return this.timeleft <= 0;
  }

  ngOnInit(): void {
    const selectedIds = this.route.snapshot.queryParams['items']?.split(',').map(Number) ?? [];
    this.rentalId = this.route.snapshot.queryParams['rentalId'] ?? '';
    this.loadCart(selectedIds);

    const savedExpiry = sessionStorage.getItem(this.TIMER_KEY);
    if (savedExpiry) {
      const remaining = Math.floor((Number(savedExpiry) - Date.now()) / 1000);
      this.timeleft = remaining > 0 ? remaining : 0;
    } else {
      const expiry = Date.now() + 15 * 60 * 1000;
      sessionStorage.setItem(this.TIMER_KEY, expiry.toString());
      this.timeleft = 15 * 60;
    }

    if (this.timeleft <= 0) {
      this.showTimeoutModal = true;
      return;
    }

    this.startTimer();
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  private startTimer(): void {
    this.timer = setInterval(() => {
      if (this.timeleft > 0) {
        this.timeleft--;
      } else {
        this.showTimeoutModal = true;
        sessionStorage.removeItem(this.TIMER_KEY);
        clearInterval(this.timer);
      }
      this.cdr.detectChanges();
    }, 1000);
  }

  loadCart(selectedIds: number[]): void {
    this.isLoading = true;
    this.cartService.getCart().subscribe({
      next: (data) => {
        const filtered = selectedIds.length > 0
          ? data.items.filter((i) => selectedIds.includes(i.bookId))
          : data.items;
        this._rentalItems.set(filtered);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load cart', err);
        this.errorMessage = 'Failed to load cart. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  setTab(tab: 'qr' | 'bank'): void {
    this.activeTab = tab;
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.uploadedFile = input.files[0];
      this.slipError = false;
    }
  }

  // ── Confirm modal ──────────────────────────────────────────────────────────
  showConfirmModal = false;

  openConfirmModal(): void {
    if (!this.uploadedFile) { this.slipError = true; return; }
    this.slipError = false;
    this.showConfirmModal = true;
  }

  closeConfirmModal(): void { this.showConfirmModal = false; }

  confirmOrder(): void {
    if (!this.rentalId) { this.errorMessage = 'Order not found. Please try again.'; return; }

    this.isConfirming = true;
    this.cartService.confirmPayment(this.rentalId).subscribe({
      next: () => {
        const ids = this._rentalItems().map((i) => i.bookId);
        this.cartService.removeCheckedOutIds(ids);
        this.isConfirming = false;
        this.showConfirmModal = false;
        sessionStorage.removeItem(this.TIMER_KEY);
        clearInterval(this.timer);

        this.rentalService.getOrderById(this.rentalId).subscribe({
          next: (order) => { this.completedOrder.set(order); this.isComplete.set(true); },
          error: () => { this.isComplete.set(true); },
        });
      },
      error: (err) => {
        console.error('Failed to confirm order', err);
        this.isConfirming = false;
        this.showConfirmModal = false;
        this.errorMessage = 'Failed to confirm order. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  // ── Cancel modal ───────────────────────────────────────────────────────────
  showCancelModal = false;

  openCancelModal(): void { this.showCancelModal = true; }
  closeCancelModal(): void { this.showCancelModal = false; }

  confirmCancel(): void {
    if (!this.rentalId) {
      this.showCancelModal = false;
      this.router.navigate(['/cart'], { replaceUrl: true });
      return;
    }

    this.rentalService.cancelOrder(this.rentalId).subscribe({
      next: () => {
        const ids = this._rentalItems().map((i) => i.bookId);
        this.cartService.removeCheckedOutIds(ids);
        this.showCancelModal = false;
        this.router.navigate(['/cart'], { replaceUrl: true });
      },
      error: (err) => {
        console.error('Cancel failed:', err);
        this.showCancelModal = false;
        this.router.navigate(['/cart'], { replaceUrl: true });
      },
    });
  }

  // ── Timeout modal ──────────────────────────────────────────────────────────
  showTimeoutModal = false;

  tryAgain(): void {
    this.timeleft = 15 * 60;
    this.showTimeoutModal = false;
    const expiry = Date.now() + 15 * 60 * 1000;
    sessionStorage.setItem(this.TIMER_KEY, expiry.toString());
    clearInterval(this.timer);
    this.startTimer();
  }
}