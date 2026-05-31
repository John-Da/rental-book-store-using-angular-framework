import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Field, User } from '../../../shared/models/profile.model';

export type { Field, User };

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private apiUrl = environment.apiUrl;
  private currentUser$ = new BehaviorSubject<User | null>(null);

  constructor(private http: HttpClient) { }

  // ── Fetch user from real API ──────────────────────────────────────────────
  loadCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/auth/profile`).pipe(
      map((user) => {
        this.currentUser$.next(user);
        return user;
      }),
    );
  }

  getCurrentUser(): User | null {
    return this.currentUser$.value;
  }

  // ── Map user object → display fields ─────────────────────────────────────
  mapUserToFields(user: User): Field[] {
    return [
      {
        key: 'username',
        label: 'Username',
        value: user.username,
        isEditable: false,
        hint: 'Letters, numbers, and underscores only',
      },
      {
        key: 'name',
        label: 'Fullname',
        value: user.name,
        isEditable: false,
        hint: 'Your full name as it appears on your ID',
      },
      {
        key: 'email',
        label: 'Email',
        value: user.email,
        isEditable: false,
        hint: 'Used for login and notifications',
      },
      {
        key: 'phone',
        label: 'Phone number',
        value: user.phone,
        isEditable: false,
        hint: 'Numbers only, up to 10 digits',
      },
    ];
  }

  updateProfileData(updatedData: Partial<User>): Observable<User> {
    return this.http
      .put<User>(`${environment.apiUrl}/auth/profile`, updatedData)
      .pipe(tap((updatedUser) => this.currentUser$.next(updatedUser)));
  }

  // ── Update password via API ───────────────────────────────────────────────
  updatePasswordData(passwordData: {
    currentPasswordCtrl: string;
    newPasswordCtrl: string;
    confirmPasswordCtrl: string;
  }): void {
    const currentUser = this.currentUser$.value;
    if (!currentUser) return;
    this.http
      .patch(`${environment.apiUrl}/auth/change-password`, {
        currentPassword: passwordData.currentPasswordCtrl,
        newPassword: passwordData.newPasswordCtrl,
        confirmPassword: passwordData.confirmPasswordCtrl,
      })
      .subscribe({
        next: () => console.log('เปลี่ยนรหัสผ่านสำเร็จ'),
        error: (err) => console.error('เปลี่ยนรหัสผ่านไม่ได้:', err),
      });
  }
}