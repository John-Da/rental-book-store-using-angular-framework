import { Component, inject, OnInit, signal, computed, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';
import { RentalService } from '../../../core/services/rental/rental.service';
import { Rental } from '../../../shared/models/rental.model';

export interface Filter {
  label: string;
  isActive: boolean;
}

@Component({
  selector: 'app-historypage',
  standalone: true,
  imports: [SidebarComponent, DatePipe, CurrencyPipe],
  templateUrl: './historypage.html',
  styleUrl: './historypage.css',
})
export class Historypage implements OnInit {
  private router = inject(Router);
  private rentalService = inject(RentalService);
  private destroyRef = inject(DestroyRef);

  readonly PAGE_SIZE = 8;

  isLoading = signal(true);
  currentPage = signal(1);
  filteredData = signal<Rental[]>([]);
  totalPages = signal(0);

  filters = signal<Filter[]>([
    { label: 'All', isActive: true },
    { label: 'Pending', isActive: false },
    { label: 'Active', isActive: false },
    { label: 'Overdue', isActive: false },
    { label: 'Returned', isActive: false },
  ]);

  isDropdownOpen = false;
  selectedSort = 'Newest';
  sortOptions = ['Newest', 'Oldest', 'Price : Low → High', 'Price : High → Low'];

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    pages.push(1);
    if (current > 3) pages.push(-1);
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
      pages.push(i);
    }
    if (current < total - 2) pages.push(-1);
    pages.push(total);

    return pages;
  });

  ngOnInit() {
    this.loadOrders();
  }

  private loadOrders() {
    this.isLoading.set(true);

    const activeFilter = this.filters().find((f) => f.isActive)?.label ?? 'All';
    const status = this.mapFilterToStatus(activeFilter);
    const sort = this.mapSort(this.selectedSort);

    this.rentalService
      .getOrdersPaged(this.currentPage(), status, sort)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.filteredData.set(res.rentals);
          this.totalPages.set(res.totalPages);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('❌ โหลดประวัติการเช่าไม่ได้:', err);
          this.isLoading.set(false);
        },
      });
  }

  setActiveFilter(selectedItem: Filter) {
    this.filters.update((items) =>
      items.map((item) => ({ ...item, isActive: item.label === selectedItem.label })),
    );
    this.currentPage.set(1);
    this.loadOrders();
  }

  selectSort(option: string) {
    this.selectedSort = option;
    this.isDropdownOpen = false;
    this.currentPage.set(1);
    this.loadOrders();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadOrders();
    }
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  viewDetail(order: Rental) {
    // ✅ was order.orderId — Rental.id is now a number
    this.router.navigate(['/rental', order.id]);
  }

  getStatusStyle(status: string): { backgroundColor: string; color: string } {
    if (status === 'pending')
      return { backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' };

    if (status === 'cancelled')
      return { backgroundColor: 'var(--color-overdue-bg)', color: 'var(--color-overdue-text)' };

    if (status === 'paid')
      return { backgroundColor: 'var(--color-active-bg)', color: 'var(--color-active-text)' };

    return { backgroundColor: 'var(--color-bg-section)', color: 'var(--color-text-muted)' };
  }

  private mapFilterToStatus(label: string): string | null {
    const map: Record<string, string> = {
      Pending: 'PENDING',
      Active: 'ACTIVE',
      Overdue: 'OVERDUE',
      Returned: 'RETURNED',
    };
    return map[label] ?? null;
  }

  private mapSort(option: string): string {
    switch (option) {
      case 'Oldest': return 'oldest';
      case 'Price : Low → High': return 'price_low';
      case 'Price : High → Low': return 'price_high';
      default: return 'newest';
    }
  }
}