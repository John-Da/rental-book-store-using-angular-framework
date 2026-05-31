import { Component, input, computed, signal, inject } from '@angular/core';
import { BookModel } from '../../models/book.model';
import { Router } from '@angular/router';
import { toSlug } from '../../utils/slug.util';
import { CartService } from '../../../core/services/cart/cart.service';
import { AuthModalService } from '../../../core/services/auth/auth-modal/auth-modal.service';
import { ToastModalService } from '../../../core/services/toast/toast-modal.service';
import { LoginService } from '../../../core/services/auth/login-service/login.service';

@Component({
  selector: 'app-bookcard',
  standalone: true,
  imports: [],
  templateUrl: './bookcard.component.html',
  styleUrl: './bookcard.component.css',
})
export class BookcardComponent {
  book = input.required<BookModel>();

  // ── Feedback states ──────────────────────────────────────
  isAdding = signal(false);
  addedSuccess = signal(false);
  addedError = signal(false);

  private router = inject(Router);
  private cartService = inject(CartService);
  private authModal = inject(AuthModalService);
  private toast = inject(ToastModalService);
  private loginService = inject(LoginService);
  

  readonly stars = Array.from({ length: 5 });
  readonly rating = computed(() => this.book().rating ?? 0);

  get ratingPercent(): string {
    return `${(this.rating() / this.stars.length) * 100}%`;
  }

  gotodetail(book: BookModel) {
    if (book.title && book.author) {
      const slug = toSlug(book.title, book.author);
      this.router.navigate(['/v', slug, book.id], {
        queryParams: { isbn: book.isbn },
        onSameUrlNavigation: 'reload'
      });
    }
  }

  addToCart(event: Event, bookId: number) {
    event.stopPropagation();

    // Check auth before making any request
    if (!this.loginService.isLoggedIn()) {
      this.authModal.open('login');
      return;
    }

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

        if (err.status === 401 || err.status === 0) {
          this.authModal.open('login');
          return;
        }

        if (err.status === 400) {
          this.toast.show('This book is currently unavailable', 'error');
          return;
        }

        this.toast.show('Failed to add to cart', 'error');
        this.addedError.set(true);
        setTimeout(() => this.addedError.set(false), 2000);
      }
    });
  }
}