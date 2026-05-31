import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LoginService } from '../../../core/services/auth/login-service/login.service';
import { tap, TimeoutError, throwError } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';
import { SignupService } from '../../../core/services/auth/signup/signup.service';
import { LoadingModal } from '../../modals/loading/loading.modal';
import { NgTemplateOutlet } from '@angular/common';
import { SignupErrors } from '../../../shared/models/auth.model';

@Component({
  selector: 'app-signuppage',
  standalone: true,
  imports: [FormsModule, RouterModule, LoadingModal, NgTemplateOutlet],
  templateUrl: './signuppage.html',
  styleUrls: ['./signuppage.css'],
})
export class SignuppageComponent {
  isModal = input<boolean>(false);       // ← hides page wrapper
  onSuccess = output<void>(); 

  username = '';
  name = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';

  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  bannerError = '';

  errors: SignupErrors = {
    username: '',
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  };

  constructor(
    private signupService: SignupService,
    private loginService: LoginService,
    private router: Router
  ) { }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  validate(): boolean {
    this.errors = { username: '', name: '', email: '', phone: '', password: '', confirmPassword: '' };
    let valid = true;

    if (!this.username) {
      this.errors.username = 'Username is required.';
      valid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(this.username)) {
      this.errors.username = 'Username can only contain letters, numbers, and underscores.';
      valid = false;
    }

    if (this.name && !/^[a-zA-Z\s]+$/.test(this.name)) {
      this.errors.name = 'Fullname can only contain letters.';
      valid = false;
    }

    if (!this.email) {
      this.errors.email = 'Email is required.';
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      this.errors.email = 'Please enter a valid email address.';
      valid = false;
    }

    if (!this.phone) {
      this.errors.phone = 'Phone number is required.';
      valid = false;
    }

    if (!this.password) {
      this.errors.password = 'Password is required.';
      valid = false;
    } else if (this.password.length < 6) {
      this.errors.password = 'Password must be at least 6 characters.';
      valid = false;
    }

    if (!this.confirmPassword) {
      this.errors.confirmPassword = 'Please confirm your password.';
      valid = false;
    } else if (this.password !== this.confirmPassword) {
      this.errors.confirmPassword = 'Passwords do not match.';
      valid = false;
    }

    return valid;
  }

  onSubmit(): void {
    this.bannerError = '';
    if (!this.validate()) {
      this.bannerError = 'Please check your information and try again.';
      return;
    }

    this.isLoading = true;
    this.signupService.register({
      username: this.username,
      name: this.name,
      email: this.email,
      phone: this.phone,
      password: this.password,
      confirmPassword: this.confirmPassword
    }).pipe(timeout(10000)).subscribe({
      next: () => {
        this.isLoading = false;
        if (this.isModal()) {
          this.onSuccess.emit(); // ← switches tab to login in modal
        } else {
          this.router.navigate(['/auth/login']);
        }
      },
      error: (err) => {
        this.isLoading = false;
        if (err.name === 'TimeoutError') {
          this.bannerError = 'Request timed out. Please check your connection.';
          return;
        }
        const msg = err?.error?.message;
        if (msg?.toLowerCase().includes('username')) {
          this.errors.username = 'Username already exists.';
        } else if (msg?.toLowerCase().includes('email')) {
          this.errors.email = 'Email already in use.';
        }
        this.bannerError = 'Please check your information and try again.';
      }
    });
  }
}