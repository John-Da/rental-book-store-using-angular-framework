import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LoginService } from '../../../core/services/auth/login-service/login.service';
import { LoadingModal } from '../../modals/loading/loading.modal';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'app-loginpage',
  standalone: true,
  imports: [FormsModule, RouterModule, LoadingModal, NgTemplateOutlet],
  templateUrl: './loginpage.html',
  styleUrls: ['./loginpage.css'],
})
export class LoginpageComponent {
  isModal = input<boolean>(false);       // ← hides page wrapper
  onSuccess = output<void>();

  username = '';
  password = '';

  showPassword = false;
  isLoading = signal(false);
  errorMessage = '';
  usernameError = false;
  passwordError = false;

  constructor(
    private loginService: LoginService,
    private router: Router,
  ) { }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.usernameError = false;
    this.passwordError = false;

    if (!this.username || !this.password) {
      if (!this.username) this.usernameError = true;
      if (!this.password) this.passwordError = true;
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.loginService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.onSuccess.emit();
        if (this.isModal()) {
          const currentUrl = this.router.url;
          this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
            this.router.navigate([currentUrl]);
          });
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.usernameError = true;
        this.passwordError = true;

        if (err.status === 400) {
          this.errorMessage = 'Invalid username or password format.';
        } else if (err.status === 401) {
          this.errorMessage = 'The username or password is incorrect.';
        } else {
          this.errorMessage = 'Something went wrong. Please try again.';
        }
      },
    });
  }
}