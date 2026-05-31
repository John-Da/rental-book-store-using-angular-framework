import { Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, shareReplay } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BookModel, BookQueryParams, CategoryModel, PagedResponse } from '../../../shared/models/book.model';
import { environment } from '../../../../environments/environment';


@Injectable({ providedIn: 'root' })
export class BookService {

  // Only cache things that NEVER change during a session
  private bookCategories$: Observable<CategoryModel[]> | null = null;
  private apiUrl = environment.apiUrl;
  private booksArray$!: Observable<BookModel[]>;

  constructor(private http: HttpClient) {}

  resetCache(): void {
    this.bookCategories$ = null;
  }

  // ── Dynamic filtered fetch (sidebar filters, sorting, pagination) ──
  getBooks(query: BookQueryParams = {}): Observable<PagedResponse<BookModel>> {
    let params = new HttpParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return this.http.get<PagedResponse<BookModel>>(
      `${this.apiUrl}/dynamic/search/books`, { params, withCredentials: true }
    );
  }

  // book.service.ts — add this method
  searchBooks(q: string, page = 1, limit = 24): Observable<PagedResponse<BookModel>> {
    const isIsbn = /^[0-9\-]{9,17}$/.test(q.trim());

    if (isIsbn) {
      return this.getBooks({ page, limit, isbn_like: q.trim() });
    }

    // Fire both searches, merge results
    return forkJoin({
      byTitle: this.getBooks({ page, limit, title_like: q.trim() }),
      byAuthor: this.getBooks({ page, limit, author_like: q.trim() }),
    }).pipe(
      map(({ byTitle, byAuthor }) => {
        // Deduplicate by book id
        const seen = new Set<number>();
        const merged = [...byTitle.content, ...byAuthor.content].filter(book => {
          if (seen.has(book.id)) return false;
          seen.add(book.id);
          return true;
        });

        return {
          ...byTitle,
          content: merged,
          totalElements: merged.length,
        } as PagedResponse<BookModel>;
      })
    );
  }

  getBooksByIds(ids: number[]): Observable<Map<number, any>> {
    if (ids.length === 0) return of(new Map());

    const params = `id_in=${ids.join(',')}&limit=${ids.length}`;
    return this.http
      .get<{ content: any[] }>(`${environment.apiUrl}/dynamic/search/books?${params}`)
      .pipe(map((res) => new Map(res.content.map((book) => [book.id, book]))));
  }

  getBooksArray(): Observable<BookModel[]> {
    if (!this.booksArray$) {
      this.booksArray$ = this.http.get<PagedResponse<BookModel>>(
        `${this.apiUrl}/dynamic/search/books`,
        { withCredentials: true, params: new HttpParams().set('limit', '99') } // fetch all for client-side lookup
      ).pipe(
        map(res => res.content),
        shareReplay(1)  // cache so multiple components share one request
      );
    }
    return this.booksArray$;
  }

  getBookCategories(): Observable<CategoryModel[]> {
    if (!this.bookCategories$) {
      this.bookCategories$ = this.http.get<PagedResponse<CategoryModel>>(
        `${this.apiUrl}/dynamic/search/categories`,
        { withCredentials: true },
      ).pipe(
        map(res => res.content),
        shareReplay(1)
      );
    }
    return this.bookCategories$;
  }
}
