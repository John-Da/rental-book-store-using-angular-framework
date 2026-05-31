import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { RegisterRequest } from '../../../../shared/models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class SignupService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  register(body: RegisterRequest): Observable<any> {
    console.log('📡 Sending request to:', `${this.apiUrl}/auth/register`);
    return this.http.post(`${this.apiUrl}/auth/register`,
      body, {
      withCredentials: true,
      responseType: 'text'
    }
    );
  }
}
