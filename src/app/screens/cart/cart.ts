import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BookcardlistComponent } from '../../shared/components/bookcard-list/bookcardlist.component';
import { CartService } from '../../core/services/cart/cart.service';
import { CartItem } from '../../shared/models/cart.model';
import { BookService } from '../../core/services/book/book.service';
import { RentalService } from '../../core/services/rental/rental.service';
import { MatDialog } from '@angular/material/dialog';
import { RemoveItemDialog } from '../modals/remove-item-dialog/remove-item-dialog';
import { PendingWarningDialog } from '../modals/pending-warning-dialog/pending-warning-dialog';
import { FormsModule } from '@angular/forms';
import { switchMap } from 'rxjs';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink, BookcardlistComponent, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  private cartService = inject(CartService);
  private bookService = inject(BookService);
  private rentalService = inject(RentalService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  isLoading = signal(true);
  items = signal<CartItem[]>([]);

  readonly skeletonItems = [1, 2, 3];

  selectedItems = computed(() => this.items().filter(i => i.isSelected));

  isAllSelected = computed(() => {
    // available is optional — treat undefined as 0
    const available = this.items().filter(i => (i.available ?? 0) > 0);
    return available.length > 0 && available.every(i => i.isSelected);
  });

  totalPrice = computed(() =>
    this.selectedItems().reduce((sum, i) => sum + i.subtotal, 0)
  );

  totalQuantity = computed(() =>
    this.selectedItems().reduce((sum, i) => sum + i.quantity, 0)
  );

  hasStockIssue = computed(() =>
    this.selectedItems().some(i => i.quantity > (i.available ?? 0))
  );

  ngOnInit() {
    this.cartService.getCart().subscribe({
      next: (data) => {
        this.items.set(data.items);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  toggleSelect(bookId: number) {
    this.items.update(items =>
      items.map(i => i.bookId === bookId ? { ...i, isSelected: !i.isSelected } : i)
    );
  }

  toggleSelectAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.items.update(items =>
      items.map(i => ({
        ...i,
        isSelected: (i.available ?? 0) === 0 ? false : checked
      }))
    );
  }

  getSubtotal(item: CartItem): number {
    return item.subtotal;
  }

  changeDuration(bookId: number, event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const newDuration = parseInt(selectElement.value, 10);

    const item = this.items().find(i => i.bookId === bookId);
    if (!item || item.duration === newDuration) return;

    const oldDuration = item.duration;

    this.cartService
      .removeCartItem(bookId, oldDuration)
      .pipe(switchMap(() => this.cartService.addCartItem(bookId, item.quantity, newDuration)))
      .subscribe({
        next: () => {
          this.items.update(items =>
            items.map(i =>
              i.bookId === bookId
                ? {
                  ...i,
                  duration: newDuration,
                  subtotal: i.pricePerDay * newDuration * i.quantity
                }
                : i
            )
          );
        },
        error: (err) => console.error('Failed to change duration:', err),
      });
  }

  quantityIncrease(bookId: number) {
    const item = this.items().find(i => i.bookId === bookId);
    if (!item || item.quantity >= (item.available ?? 0)) return;

    const newQty = item.quantity + 1;
    this.cartService.updateCartItem(bookId, newQty, item.duration).subscribe({
      next: () => {
        this.items.update(items =>
          items.map(i =>
            i.bookId === bookId
              ? { ...i, quantity: newQty, subtotal: i.pricePerDay * i.duration * newQty }
              : i
          )
        );
      },
      error: (err) => console.error('Failed to increase quantity:', err),
    });
  }

  quantityDecrease(bookId: number) {
    const item = this.items().find(i => i.bookId === bookId);
    if (!item) return;

    if (item.quantity <= 1) {
      const ref = this.dialog.open(RemoveItemDialog, {
        width: '440px',
        data: { item },
      });
      ref.afterClosed().subscribe(confirmed => {
        if (!confirmed) return;
        this.cartService.removeCartItem(bookId, item.duration).subscribe({
          next: () => {
            this.items.update(items => items.filter(i => i.bookId !== bookId));
          },
          error: (err) => console.error('Failed to remove item:', err),
        });
      });
    } else {
      const newQty = item.quantity - 1;
      this.cartService.updateCartItem(bookId, newQty, item.duration).subscribe({
        next: () => {
          this.items.update(items =>
            items.map(i =>
              i.bookId === bookId
                ? { ...i, quantity: newQty, subtotal: i.pricePerDay * i.duration * newQty }
                : i
            )
          );
        },
        error: (err) => console.error('Failed to decrease quantity:', err),
      });
    }
  }

  removeItem(bookId: number) {
    const prev = this.items();
    this.items.update(items => items.filter(i => i.bookId !== bookId));
    this.cartService.removeCartItem(bookId, this.items().find(i => i.bookId === bookId)?.duration ?? 0).subscribe({
      error: () => this.items.set(prev)
    });
  }

  removeSelected() {
    const selected = this.selectedItems();
    if (selected.length === 0) return;
    selected.forEach(item => this.removeItem(item.bookId));
  }

  clearAll() {
    const prev = this.items();
    this.items.set([]);
    this.cartService.clearCart().subscribe({
      error: () => this.items.set(prev)
    });
  }

  proceedToCheckout(): void {
    if (this.selectedItems().length === 0) return;

    this.rentalService.getOrders().subscribe({
      next: (orders) => {
        const pendingCount = orders.filter(o => o.status === 'pending').length;

        if (pendingCount >= 3) {
          const ref = this.dialog.open(PendingWarningDialog, {
            width: '460px',
            data: { pendingCount, canProceed: false },
          });
          ref.afterClosed().subscribe(result => {
            if (result === 'history') this.router.navigate(['/history'], { replaceUrl: true });
          });
          return;
        }

        this.doCheckout();
      },
      error: () => this.doCheckout(),
    });
  }

  private doCheckout(): void {
    const bookIds = this.selectedItems().map(i => i.bookId);

    this.bookService.getBooksByIds(bookIds).subscribe({
      next: (bookMap) => {
        // Refresh available stock from latest book data
        this.items.update(items =>
          items.map(item => {
            const latest = bookMap.get(item.bookId);
            if (!latest) return item;
            return {
              ...item,
              available: latest.quantity,
              isAvailable: latest.isAvailable,
            };
          })
        );

        if (this.hasStockIssue()) return;
        this.createAndNavigate();
      },
      error: () => this.createAndNavigate(),
    });
  }

  private createAndNavigate(): void {
    const selectedItems = this.selectedItems();

    const payload = selectedItems.map(item => ({
      bookId: item.bookId,
      quantity: item.quantity,
      duration: item.duration,
    }));

    this.cartService.createRental(payload).subscribe({
      next: (rentalId) => {
        // Remove checked-out items from local state
        const checkedOutBookIds = selectedItems.map(i => i.bookId);
        this.items.update(items =>
          items.filter(i => !checkedOutBookIds.includes(i.bookId))
        );

        this.router.navigate(['/checkout'], {
          queryParams: {
            rentalId,
            items: checkedOutBookIds.join(',')
          },
          state: { fromApp: true },
        });
      },
      error: (err) => console.error('Failed to create order:', err),
    });
  }
}