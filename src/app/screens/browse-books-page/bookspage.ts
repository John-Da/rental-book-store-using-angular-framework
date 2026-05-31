import { Component, inject, OnInit, signal } from '@angular/core';
import { catchError, forkJoin, of, switchMap, tap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { BookcardComponent } from '../../shared/components/bookcard/bookcard.component';
import { Page404Component } from '../modals/page-404/page404.component';
import { LoadingModal } from '../modals/loading/loading.modal';
import { BookModel, BookQueryParams, BookState, CategoryModel } from '../../shared/models/book.model';
import { BookService } from '../../core/services/book/book.service';

@Component({
  selector: 'app-bookspage',
  imports: [
    BookcardComponent, Page404Component, LoadingModal,
    FormsModule, SlicePipe,
  ],
  templateUrl: './bookspage.html',
  styleUrl: './bookspage.css',
})
export class Bookspage implements OnInit {

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private bookService = inject(BookService);

  // ── Display state ───────────────────────────────────────
  allbooks = signal<BookModel[]>([]);
  books = signal<BookModel[]>([]);
  categories = signal<CategoryModel[]>([]);
  bookState = signal<BookState>('loading');

  hasNoResult = signal(false);
  isIsbnSearch = signal(false);

  // ── Pagination ──────────────────────────────────────────
  totalPages = signal(1);
  currentPage = signal(1);

  // ── UI filter state (synced from URL) ───────────────────
  searchQuery = '';
  selectedCategory = '';
  selectedCategoryId = 0;
  minPrice = '';
  maxPrice = '';
  showPriceError = false;
  selectedSort = 'Newest';

  readonly pageSize = 24;
  readonly sortOptions = [
    { label: 'Newest', value: 'Newest', sortBy: 'publicationYear', sort: 'DESC' as const },
    { label: 'Oldest', value: 'Oldest', sortBy: 'publicationYear', sort: 'ASC' as const },
    { label: 'A → Z', value: 'A-Z', sortBy: 'title', sort: 'ASC' as const },
    { label: 'Z → A', value: 'Z-A', sortBy: 'title', sort: 'DESC' as const },
  ];

  // ── Pagination helpers ───────────────────────────────────
  get pageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const delta = 2;
    const start = Math.max(1, current - delta);
    const end = Math.min(total, current + delta);
    const range: number[] = [];
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  }

  get moreBooks(): boolean { return this.totalPages() > 1; }

  // ── Pagination actions ───────────────────────────────────
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.pushParams({ page: page !== 1 ? page : null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  nextPage() { this.goToPage(this.currentPage() + 1); }
  prevPage() { this.goToPage(this.currentPage() - 1); }
  startPage() { this.goToPage(1); }
  endPage() { this.goToPage(this.totalPages()); }

  // ── Filter actions ───────────────────────────────────────
  filterByCategory(category: CategoryModel): void {
    this.selectedCategory = category.name;
    this.selectedCategoryId = category.id;
    this.pushParams({ q: null, page: null });
  }

  setSort(value: string): void {
    this.selectedSort = value;
    this.pushParams({ page: null });
  }

  onlyNumber(type: 'min' | 'max'): void {
    if (type === 'min') this.minPrice = this.sanitizePrice(this.minPrice);
    if (type === 'max') this.maxPrice = this.sanitizePrice(this.maxPrice);

    const min = this.minPrice !== '' ? Number(this.minPrice) : null;
    const max = this.maxPrice !== '' ? Number(this.maxPrice) : null;

    if (min !== null && max !== null && max < min) { this.showPriceError = true; return; }
    this.showPriceError = false;
    this.pushParams({ page: null });
  }

  sanitizePrice(value: string): string {
    value = value.replace(/[^0-9.]/g, '');
    const parts = value.split('.');
    if (parts.length > 2) value = parts[0] + '.' + parts.slice(1).join('');
    return value;
  }

  private pushParams(overrides: Record<string, any> = {}): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
      queryParams: {
        sort: this.selectedSort !== 'Newest' ? this.selectedSort : null,
        category: this.selectedCategoryId ? this.selectedCategory : null,
        categoryId: this.selectedCategoryId || null,
        minPrice: this.minPrice || null,
        maxPrice: this.maxPrice || null,
        ...overrides,
      },
    });
  }

  // ── Core: URL params → API call → update books ──────────
  private listenToQueryParams(): void {
    this.route.queryParams.pipe(
      tap(() => this.bookState.set('loading')),
      switchMap(params => {
        const q = params['q'] ?? '';
        const sort = params['sort'] ?? 'Newest';
        const catId = params['categoryId'] ? Number(params['categoryId']) : 0;
        const catName = params['category'] ?? '';
        const minP = params['minPrice'] ?? '';
        const maxP = params['maxPrice'] ?? '';
        const page = params['page'] ? Number(params['page']) : 1;

        this.searchQuery = q;
        this.selectedSort = sort;
        this.selectedCategoryId = catId;
        this.selectedCategory = catName || (catId === 0 ? 'All' : '');
        this.minPrice = minP;
        this.maxPrice = maxP;
        this.currentPage.set(page);

        if (q.trim()) {
          const isIsbn = /^[0-9\-]{9,17}$/.test(q.trim());
          this.isIsbnSearch.set(isIsbn);
          return this.bookService.searchBooks(q.trim(), page, this.pageSize);
        }
        this.isIsbnSearch.set(false);

        const sortOption = this.sortOptions.find(o => o.value === sort) ?? this.sortOptions[0];
        const query: BookQueryParams = {
          page,
          limit: this.pageSize,
          sortBy: sortOption.sortBy,
          sort: sortOption.sort,
        };
        if (catId) query['category.id'] = catId;
        if (minP) query.dailyRentalPrice_gte = Number(minP);
        if (maxP) query.dailyRentalPrice_lte = Number(maxP);

        return this.bookService.getBooks(query);
      }),
      catchError(err => {
        console.error(err);
        this.bookState.set('not-found');
        return of(null);
      }),
    ).subscribe(res => {
      if (!res) return;
      this.books.set(res.content);
      this.totalPages.set(res.totalPages);
      this.hasNoResult.set(res.content.length === 0);
      this.bookState.set('found');
    });
  }

  // ── Init ─────────────────────────────────────────────────
  ngOnInit(): void {
    this.bookState.set('loading');

    forkJoin({
      cats: this.bookService.getBookCategories().pipe(catchError(err => {
        // console.error('Category error:', err);
        return of([]);
      })),
      allBooks: this.bookService.getBooksArray().pipe(catchError(err => {
        // console.error('Books error:', err);
        return of([]);
      })),
    }).subscribe(({ cats, allBooks }) => {
      
      // console.log('allBooks:', allBooks);
      // console.log(allBooks[0].category);
      // console.log(allBooks[0]);
      // console.log(JSON.stringify(allBooks[0], null, 2));

      // console.log('Array?', Array.isArray(allBooks));
      // console.log('Length:', allBooks?.length);

      const allOption: CategoryModel = {
        id: 0,
        name: 'All',
        slug: 'all',
        isActive: true,
        description: '',
        icon: 'layers',
        amount: allBooks.length,
      };

      const mapped: CategoryModel[] = cats.map(cat => ({
        ...cat,
        amount: allBooks.filter(
          b => (b as any).categoryId === cat.id
        ).length,
      }));

      // console.table(
      //   mapped.map(c => ({
      //     id: c.id,
      //     name: c.name,
      //     amount: c.amount
      //   }))
      // );
      
      this.categories.set([allOption, ...mapped]);

      const hasCategory = this.route.snapshot.queryParams['categoryId'];
      if (!hasCategory) {
        this.selectedCategory = allOption.name;
        this.selectedCategoryId = 0;
      }

      this.listenToQueryParams();
    });
  }
}