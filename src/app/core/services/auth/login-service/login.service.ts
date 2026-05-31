import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of, tap, BehaviorSubject, filter, take, switchMap } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginService {
  private apiUrl = environment.apiUrl;

  isLoggedIn = signal<boolean>(localStorage.getItem('isLoggedIn') === 'true');

  // ── Refresh lock (prevents parallel refresh calls) ──────
  private isRefreshing = false;
  private refreshDone$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) { }

  login(body: { username: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, body, { withCredentials: true }).pipe(
      tap(() => {
        localStorage.setItem('isLoggedIn', 'true');
        this.isLoggedIn.set(true);
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/auth/logout`,
      {},
      { withCredentials: true })
      .pipe(tap(() => this.clearSession())
      );
  }

  refresh(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/refresh`, {}, { withCredentials: true });
  }

  checkSession(): Observable<any> {
    // Don't check if we know we're logged out
    if (!this.isLoggedIn()) return of(null);

    return this.http.get(`${this.apiUrl}/auth/profile`, { withCredentials: true }).pipe(
      tap(() => {
        localStorage.setItem('isLoggedIn', 'true');
        this.isLoggedIn.set(true);
      }),
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  clearSession(): void {
    localStorage.removeItem('isLoggedIn');
    this.isLoggedIn.set(false);
    this.isRefreshing = false;
    this.refreshDone$.next(false);

    // Clear localhost duplicate cookies
    document.cookie = 'access_token=; Max-Age=0; path=/; domain=localhost;';
    document.cookie = 'refresh_token=; Max-Age=0; path=/; domain=localhost;';
    document.cookie = 'access_token=; Max-Age=0; path=/;';
    document.cookie = 'refresh_token=; Max-Age=0; path=/;';
  }

  // ── Used by interceptor to queue requests during refresh ─
  get isCurrentlyRefreshing() { return this.isRefreshing; }
  get refreshDone() { return this.refreshDone$.asObservable(); }

  startRefresh(): void {
    this.isRefreshing = true;
    this.refreshDone$.next(false);
  }

  completeRefresh(success: boolean): void {
    this.isRefreshing = false;
    this.refreshDone$.next(success);
  }
}