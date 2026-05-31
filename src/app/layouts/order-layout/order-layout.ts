import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IconDetail, Rental, RentalItem, RentalItemStatus } from '../../shared/models/rental.model';

@Component({
  selector: 'app-order-layout',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  templateUrl: './order-layout.html',
  styleUrl: './order-layout.css',
})
export class OrderLayout {
  @Input() isLoading = false;
  @Input() order!: Rental;
  @Input() details: IconDetail[] = [];
  @Input() title = '';
  @Input() subtitle = '';
  @Input() icon = '';
  @Input() iconBg = '';
  @Input() iconColor = '';
  @Input() showRentalStatus = false;

  @Output() bookClick = new EventEmitter<number>();

  get totalQuantity(): number {
    return this.order?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
  }

  get totalPrice(): number {
    return this.order?.totalPrice ?? 0;
  }

  getPriceEach(item: RentalItem): number {
    return item.totalPrice;
  }

  onBookClick(bookId: number) {
    this.bookClick.emit(bookId);
  }

  getItemStatusLabel(status: RentalItemStatus): string {
    switch (status) {
      case 'active': return 'Still on Rent';
      case 'late': return 'Overdue';
      case 'returned': return 'Returned';
      default: return 'Unknown';
    }
  }

  getItemStatusStyle(status: RentalItemStatus): { backgroundColor: string; color: string } {
    switch (status) {
      case 'active':
        return { backgroundColor: 'var(--color-active-bg)', color: 'var(--color-active-text)' };
      case 'late':
        return { backgroundColor: 'var(--color-overdue-bg)', color: 'var(--color-overdue-text)' };
      case 'returned':
        return { backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info-text)' };
      default:
        return { backgroundColor: 'var(--color-bg-section)', color: 'var(--color-text-muted)' };
    }
  }
}