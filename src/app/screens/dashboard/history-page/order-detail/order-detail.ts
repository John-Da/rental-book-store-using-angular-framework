import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RentalService } from '../../../../core/services/rental/rental.service';
import { OrderLayout } from '../../../../layouts/order-layout/order-layout';
import { Rental } from '../../../../shared/models/rental.model';
import { CancelOrderDialog } from '../../../modals/cancel-order-dialog/cancel-order-dialog';
import { MatDialog } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoadingModal } from '../../../modals/loading/loading.modal';
import { CartService } from '../../../../core/services/cart/cart.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [RouterLink, OrderLayout, LoadingModal],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
})
export class OrderDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private rentalService = inject(RentalService);
  private dialog = inject(MatDialog);
  private destroyRef = inject(DestroyRef);
  private cartService = inject(CartService);

  readonly details = this.rentalService.branchDetails;

  isLoading = signal(true);
  order = signal<Rental | null>(null);

  readonly layoutConfig = computed(() => {
    // ✅ was paymentStatus — now use status
    const isPaid = this.order()?.status === 'paid';
    return isPaid
      ? {
        title: 'Rental order',
        subtitle: 'View your borrowed books, rental status, and return information.',
        icon: 'book_5',
        iconBg: 'var(--color-primary)',
        iconColor: 'var(--btn-primary-text)',
        showRentalStatus: true,
      }
      : {
        title: 'Awaiting payment',
        subtitle: 'Please complete your payment',
        icon: 'schedule',
        iconBg: 'var(--color-warning-bg)',
        iconColor: 'var(--color-progress-warn)',
        showRentalStatus: false,
      };
  });

  // ✅ was paymentStatus
  readonly isPaid = computed(() => this.order()?.status === 'paid');

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.isLoading.set(false);
      return;
    }

    this.rentalService
      .getOrderById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.order.set(data);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error(err);
          this.isLoading.set(false);
        },
      });
  }

  // ✅ bookId is now number — no string parsing needed
  viewDetail(bookId: number) {
    this.router.navigate(['/v', 'book', bookId]);
  }

  openCancelModal() {
    const ref = this.dialog.open(CancelOrderDialog, {
      width: '560px',
      data: { order: this.order() },
    });

    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (confirmed) this.confirmCancel();
      });
  }

  confirmCancel() {
    const currentOrder = this.order();
    if (!currentOrder) return;

    // ✅ was currentOrder.orderId — now currentOrder.id (number)
    this.rentalService
      .cancelOrder(String(currentOrder.id))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.router.navigate(['/history']);
        },
        error: (err) => console.error('Cancel failed:', err),
      });
  }

  proceedToPayment(): void {
    // ✅ was order.orderId — now order.id
    const orderId = this.order()?.id;
    if (!orderId) return;

    sessionStorage.setItem(`checkout_allowed_${orderId}`, 'true');

    // ✅ was books.map(b => b.bookId.replace('BK-', '')) — bookId is now number
    const itemIds = this.order()
      ?.items.map(i => i.bookId)
      .join(',');

    this.router.navigate(['/checkout'], {
      queryParams: { rentalId: orderId, items: itemIds },
      state: { fromAwaiting: true },
      replaceUrl: true,
    });
  }
}