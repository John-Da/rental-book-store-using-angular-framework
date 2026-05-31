import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { combineLatest, delay, map, tap } from 'rxjs';
import { BookcardlistComponent } from '../../../shared/components/bookcard-list/bookcardlist.component';
import { Page404Component } from '../page-404/page404.component';
import { LoadingModal } from '../loading/loading.modal';
import { BookService } from '../../../core/services/book/book.service';
import { BookModel, BookState } from '../../../shared/models/book.model';
import { CartService } from '../../../core/services/cart/cart.service';
import { AuthModalService } from '../../../core/services/auth/auth-modal/auth-modal.service';
import { ToastModalService } from '../../../core/services/toast/toast-modal.service';
import { LoginService } from '../../../core/services/auth/login-service/login.service';
import { RentalOption } from '../../../shared/models/rental.model';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-bookdetail.modal',
  standalone: true,
  imports: [BookcardlistComponent, Page404Component, LoadingModal],
  templateUrl: './bookdetail.modal.html',
  styleUrl: './bookdetail.modal.css',
})
export class BookdetailModal {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private router = inject(Router);
  private bookService = inject(BookService);
  private titleService = inject(Title);
  private cartService = inject(CartService);
  private authModal = inject(AuthModalService);
  private toast = inject(ToastModalService);
  private loginService = inject(LoginService);

  // ── State ──────────────────────────────────────────────
  bookState = signal<BookState>('loading');
  bookData = signal<BookModel | null>(null);

  isAdding = signal(false);
  addedSuccess = signal(false);
  addedError = signal(false);

  // ── Rental options ─────────────────────────────────────
  readonly rentalOptions: RentalOption[] = this.cartService.rentalOptions;
  selectedOption = this.rentalOptions[0];
  quantity = 1;
  descExpanded = false;

  private resetState(): void {
    const stock = this.bookData()?.quantity ?? 0;
    this.selectedOption = this.rentalOptions[0];
    this.quantity = stock > 0 ? 1 : 0;
    this.descExpanded = false;
  }

  // ── Book data ──────────────────────────────────────────
  readonly bookDetails$ = combineLatest([
    this.route.paramMap,
    this.route.queryParamMap,
    this.bookService.getBooksArray(),
  ]).pipe(
    tap(() => { this.bookState.set('loading'); this.bookData.set(null); }),
    delay(0),
    map(([params, queryParams, books]) => {
      const id = params.get('id');
      const isbn = queryParams?.get('isbn') ?? null;
      return books.find((b: BookModel) => isbn ? b.isbn === isbn : b.id === Number(id));
    }),
    tap(book => {
      if (book) {
        this.bookState.set('found');
        this.bookData.set(book);
        this.titleService.setTitle(`${book.title} by ${book.author} | Folio Leaflet`);
        this.resetState();
      } else {
        this.bookState.set('not-found');
        this.titleService.setTitle('Book not found | Folio Leaflet');
      }
    }),
  );

  private readonly _sub = this.bookDetails$.subscribe();

  // ── Stars ──────────────────────────────────────────────
  readonly stars = Array.from({ length: 5 });
  readonly rating = computed(() => this.bookData()?.rating ?? 0);

  get ratingPercent(): string {
    return `${(this.rating() / this.stars.length) * 100}%`;
  }

  // ── Quantity ───────────────────────────────────────────
  increaseQty(): void {
    if (this.quantity < (this.bookData()?.quantity ?? 0)) this.quantity++;
  }

  decreaseQty(): void {
    if (this.quantity > 1) this.quantity--;
  }

  get isMaxQty(): boolean { return this.quantity >= (this.bookData()?.quantity ?? 0); }
  get remainingStock(): number { return (this.bookData()?.quantity ?? 0) - this.quantity; }
  get total(): number { return this.selectedOption.price * this.quantity; }

  selectOption(option: RentalOption): void { this.selectedOption = option; }
  toggleDesc(): void { this.descExpanded = !this.descExpanded; }

  addToCart(event: Event, bookId: number) {
    event.stopPropagation();

    if (!this.loginService.isLoggedIn()) { this.authModal.open('login'); return; }
    if (this.isAdding()) return;

    this.isAdding.set(true);
    this.addedSuccess.set(false);
    this.addedError.set(false);

    this.cartService.addToCart({ bookId, quantity: 1, duration: 3 }).subscribe({
      next: () => {
        this.isAdding.set(false);
        this.toast.show('Added to cart!', 'success');
        this.addedSuccess.set(true);
        setTimeout(() => this.addedSuccess.set(false), 2000);
      },
      error: (err) => {
        this.isAdding.set(false);
        if (err.status === 401 || err.status === 0) { this.authModal.open('login'); return; }
        if (err.status === 400) { this.toast.show('This book is currently unavailable', 'error'); return; }
        this.toast.show('Failed to add to cart', 'error');
        this.addedError.set(true);
        setTimeout(() => this.addedError.set(false), 2000);
      },
    });
  }

  rentBookNow(): void {
    if (!this.loginService.isLoggedIn()) { this.authModal.open('login'); return; }

    this.router.navigate(['/checkout'], {
      state: {
        rentNow: true,
        items: [{ bookId: this.bookData()!.id, quantity: this.quantity, duration: this.selectedOption.days }],
      },
    });
  }
}