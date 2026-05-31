import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, switchMap, tap } from 'rxjs';
import { BookService } from '../book/book.service';
import { BookModel } from '../../../shared/models/book.model';
import { environment } from '../../../../environments/environment.development';
import {
  AddToCartPayload,
  CartData,
  CartItem,
  CartItemJson,
  CartJson,
} from '../../../shared/models/cart.model';
import { RentalOption } from '../../../shared/models/rental.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private bookService = inject(BookService);

  private apiUrl = environment.apiUrl;
  private readonly CHECKED_OUT_KEY = 'cart_checked_out_ids';
  private readonly PENDING_TIMEOUT_MS = 15 * 60 * 1000;

  // ── Reactive cart count (shown in navbar badge) ───────────────────────────
  cartCount = signal(0);

  // ── Rental duration options ───────────────────────────────────────────────
  readonly rentalOptions: RentalOption[] = [
    { days: 3, price: 0 },   // price is pricePerDay * days, computed at display time
    { days: 7, price: 0 },
    { days: 14, price: 0 },
    { days: 30, price: 0 },
  ];

  // ── Cart CRUD ─────────────────────────────────────────────────────────────

  getCart(): Observable<CartData> {
    return this.http
      .get<CartJson>(`${this.apiUrl}/cart`, { withCredentials: true })
      .pipe(
        switchMap((cartData) => {
          if (!cartData.items || cartData.items.length === 0) {
            this.cartCount.set(0);
            return of<CartData>({
              customerId: cartData.customerId,
              totalPrice: 0,
              totalItems: 0,
              items: [],
            });
          }

          return this.bookService.getBooksArray().pipe(
            map((allBooks) => {
              const bookMap = new Map(allBooks.map((b) => [b.id, b]));
              const items = cartData.items.map((item) =>
                this.mapToCartItem(item, bookMap.get(item.bookId)),
              );
              this.cartCount.set(items.length);
              return {
                customerId: cartData.customerId,
                totalPrice: cartData.totalPrice,
                totalItems: cartData.totalItems,
                items,
              };
            }),
          );
        }),
      );
  }

  private mapToCartItem(item: CartItemJson, book?: BookModel): CartItem {
    return {
      bookId: item.bookId,
      bookTitle: book?.title ?? item.bookTitle ?? 'ไม่พบข้อมูลหนังสือ',
      quantity: item.quantity,
      duration: item.duration,
      pricePerDay: item.pricePerDay,
      subtotal: item.subtotal,
      isSelected: false,
      // enriched from BookModel
      author: book?.author,
      imageUrl: book?.imageUrl,
      categoryName: book?.category?.name,
      available: book?.quantity,
      isAvailable: book?.isAvailable,
    };
  }

  addToCart(payload: AddToCartPayload): Observable<any> {
    return this.http
      .post(`${this.apiUrl}/cart/add`, null, {
        withCredentials: true,
        params: {
          bookId: payload.bookId.toString(),
          quantity: payload.quantity.toString(),
          duration: payload.duration.toString(),
        },
      })
      .pipe(tap(() => this.cartCount.update((c) => c + 1)));
  }

  addCartItem(bookId: number, quantity: number, duration: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/cart/add`, null, {
      withCredentials: true,
      params: { bookId, quantity, duration },
    });
  }

  updateCartItem(bookId: number, quantity: number, duration: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/cart/update`, null, {
      withCredentials: true,
      params: { bookId, quantity, duration },
    });
  }

  removeCartItem(bookId: number, duration: number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/cart/remove`, {
        withCredentials: true,
        params: { bookId, duration },
      })
      .pipe(tap(() => this.cartCount.update((c) => Math.max(0, c - 1))));
  }

  clearCart(): Observable<any> {
    return this.http
      .delete(`${this.apiUrl}/cart/clear`, { withCredentials: true })
      .pipe(tap(() => this.cartCount.set(0)));
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  getSubtotal(item: CartItem): number {
    return item.pricePerDay * item.duration * item.quantity;
  }

  getTotalPrice(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + this.getSubtotal(item), 0);
  }

  // ── Rental creation & payment ─────────────────────────────────────────────

  createRental(
    items: { bookId: number; quantity: number; duration: number }[],
  ): Observable<string> {
    return this.http
      .post<{ id: number }>(`${this.apiUrl}/rentals`, { items }, { withCredentials: true })
      .pipe(map((res) => `RENT-${res.id.toString().padStart(6, '0')}`));
  }

  confirmPayment(rentalId: string): Observable<void> {
    const numericId = Number(rentalId.replace('RENT-', ''));
    return this.http.put<void>(`${this.apiUrl}/rentals/${numericId}/confirm`, {}, {
      withCredentials: true,
    });
  }

  // ── Checked-out IDs (localStorage TTL cache) ─────────────────────────────

  getCheckedOutIds(): number[] {
    const raw = localStorage.getItem(this.CHECKED_OUT_KEY);
    if (!raw) return [];
    const entries: { id: number; checkedOutAt: number }[] = JSON.parse(raw);
    const now = Date.now();
    const valid = entries.filter((e) => now - e.checkedOutAt < this.PENDING_TIMEOUT_MS);
    if (valid.length !== entries.length) {
      localStorage.setItem(this.CHECKED_OUT_KEY, JSON.stringify(valid));
    }
    return valid.map((e) => e.id);
  }

  addCheckedOutIds(ids: number[]): void {
    const raw = localStorage.getItem(this.CHECKED_OUT_KEY);
    const existing: { id: number; checkedOutAt: number }[] = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    const newEntries = ids
      .filter((id) => !existing.some((e) => e.id === id))
      .map((id) => ({ id, checkedOutAt: now }));
    localStorage.setItem(
      this.CHECKED_OUT_KEY,
      JSON.stringify([...existing, ...newEntries]),
    );
  }

  removeCheckedOutIds(ids: number[]): void {
    const raw = localStorage.getItem(this.CHECKED_OUT_KEY);
    if (!raw) return;
    const existing: { id: number; checkedOutAt: number }[] = JSON.parse(raw);
    const updated = existing.filter((e) => !ids.includes(e.id));
    localStorage.setItem(this.CHECKED_OUT_KEY, JSON.stringify(updated));
  }
}