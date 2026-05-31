import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BookModel } from '../../../shared/models/book.model';

@Injectable({ providedIn: 'root' })
export class CardListService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);

  getRecommendedBooks(cartBookIds: number[]): Observable<BookModel[]> {
    if (!cartBookIds.length) {
      return this.getTrendingBooks(); // fallback if no cart items
    }
    return this.http.get<BookModel[]>(
      `${this.apiUrl}/cart-recommendations`,
      { params: { cartBookIds: cartBookIds.join(',') } }
    );
  }

  getTrendingBooks(): Observable<BookModel[]> {
    return this.http.get<BookModel[]>(`${this.apiUrl}/books/trending`);
  }

  getRecentBooks(): Observable<BookModel[]> {
    return this.http.get<BookModel[]>(`${this.apiUrl}/books/recent`);
  }

  getSimilarBooks(bookId: number): Observable<BookModel[]> {
    return this.http.get<BookModel[]>(`${this.apiUrl}/books/${bookId}/similar`);
  }
}