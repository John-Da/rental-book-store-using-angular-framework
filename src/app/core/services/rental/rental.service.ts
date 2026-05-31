import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, of, switchMap, tap } from 'rxjs';
import { Observable } from 'rxjs';
import { BookService } from '../book/book.service';
import { environment } from '../../../../environments/environment.development';
import {
  IconDetail,
  PagedResponse,
  Rental,
  RentalItem,
  RentalItemJson,
  RentalItemStatus,
  RentalItemStatusApi,
  RentalJson,
  RentalPageResult,
  RentalStatus,
  RentalStatusApi,
} from '../../../shared/models/rental.model';

// re-export PagedResponse from rental.model for internal use
type RentalPageResponse = PagedResponse<RentalJson>;

@Injectable({ providedIn: 'root' })
export class RentalService {
  private http = inject(HttpClient);
  private bookService = inject(BookService);

  private readonly apiUrl = `${environment.apiUrl}/rentals/my-rentals`;
  private readonly PAGE_SIZE = 8;
  private cancelledOrders = new Set<number>();

  readonly branchDetails: IconDetail[] = [
    { icon: 'store', label: 'Branch', detail: 'Folio Leaflet - Main Branch' },
    { icon: 'location_on', label: 'Address', detail: '45 BC text, Cicero District, KhonKaen 46000' },
    { icon: 'schedule', label: 'Opening hours', detail: 'Mon - Sat · 9AM - 7PM' },
  ];

  // ── Get a flat list of active rentals (for pending-count check in cart) ───
  getOrders(): Observable<Rental[]> {
    return this.http
      .get<RentalPageResponse>(this.apiUrl, {
        withCredentials: true,
        params: { page: '0', size: '100', sort: 'DESC', sortBy: 'createdAt', status: 'active' },
      })
      .pipe(
        map((res) =>
          (res.content ?? [])
            .map((r) => this.mapRental(r, r.items.map((i) => this.mapItem(i))))
            .filter((r) => !this.cancelledOrders.has(r.id)),
        ),
      );
  }

  // ── Paginated order history ───────────────────────────────────────────────
  getOrdersPaged(
    page: number,
    status: string | null,
    sort: string,
  ): Observable<RentalPageResult> {
    const params: Record<string, string> = { page: String(page), sort };
    if (status) params['status'] = status;

    return this.http
      .get<RentalPageResponse>(this.apiUrl, { withCredentials: true, params })
      .pipe(
        map((res) => {
          const rentals = (res.content ?? [])
            .map((r) => this.mapRental(r, r.items.map((i) => this.mapItem(i))))
            .filter((r) => !this.cancelledOrders.has(r.id));

          return {
            rentals,
            totalPages: res.totalPages,
            totalElements: res.totalElements,
            currentPage: page,
          };
        }),
      );
  }

  // ── Single order with enriched book data ─────────────────────────────────
  getOrderById(orderId: string): Observable<Rental> {
    const numericId = Number(orderId.replace('RENT-', ''));
    const url = `${environment.apiUrl}/rentals/${numericId}`;

    return this.http.get<RentalJson>(url, { withCredentials: true }).pipe(
      switchMap((rental) => {
        if (!rental.items?.length) return of(this.mapRental(rental, []));

        const bookIds = rental.items.map((i) => i.bookId);
        return this.bookService.getBooksByIds(bookIds).pipe(
          map((bookMap) => {
            const items = rental.items.map((i) =>
              this.mapItem(i, bookMap.get(i.bookId)),
            );
            return this.mapRental(rental, items);
          }),
        );
      }),
    );
  }

  // ── Cancel ────────────────────────────────────────────────────────────────
  cancelOrder(orderId: string): Observable<void> {
    const numericId = Number(orderId.replace('RENT-', ''));
    return this.http
      .delete(`${environment.apiUrl}/rentals/${numericId}`, {
        withCredentials: true,
        responseType: 'text',
      })
      .pipe(
        tap(() => this.cancelledOrders.add(numericId)),
        map(() => void 0),
      );
  }

  // ── Mappers ───────────────────────────────────────────────────────────────

  private mapRental(r: RentalJson, items: RentalItem[]): Rental {
    return {
      id: r.id,
      customerId: r.customerId,
      rentalDate: new Date(r.rentalDate),
      totalPrice: r.totalPrice,
      status: this.mapRentalStatus(r.status),
      items,
    };
  }

  private mapItem(item: RentalItemJson, bookExternal?: any): RentalItem {
    return {
      id: item.id,
      rentalId: item.rentalId,
      bookId: item.bookId,
      quantity: item.quantity,
      duration: item.duration,
      pricePerDay: item.pricePerDay,
      totalPrice: item.totalPrice,
      dueDate: new Date(item.dueDate),
      returnDate: item.returnDate ? new Date(item.returnDate) : null,
      status: this.mapItemStatus(item.status),
      // enriched
      title: bookExternal?.title,
      author: bookExternal?.author,
      imageUrl: bookExternal?.imageUrl ?? bookExternal?.imgUrl,
    };
  }

  private mapRentalStatus(status: RentalStatusApi): RentalStatus {
    const map: Record<RentalStatusApi, RentalStatus> = {
      PAID: 'paid',
      PENDING: 'pending',
      CANCELLED: 'cancelled',
    };
    return map[status] ?? 'pending';
  }

  private mapItemStatus(status: RentalItemStatusApi): RentalItemStatus {
    const map: Record<RentalItemStatusApi, RentalItemStatus> = {
      ACTIVE: 'active',
      RENTED: 'active',
      LATE: 'late',
      RETURNED: 'returned',
    };
    return map[status] ?? 'active';
  }
}