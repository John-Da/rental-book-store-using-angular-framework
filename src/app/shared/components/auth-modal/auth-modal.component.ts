import { Component, inject } from '@angular/core';
import { LoginpageComponent } from '../../../screens/auth/login-page/loginpage';
import { SignuppageComponent } from '../../../screens/auth/signup-page/signuppage';
import { AuthModalService } from '../../../core/services/auth/auth-modal/auth-modal.service';

@Component({
  selector: 'app-auth-modal',
  imports: [LoginpageComponent, SignuppageComponent],
  templateUrl: './auth-modal.component.html',
  styleUrl: './auth-modal.component.css',
})
export class AuthModalComponent {
  authModal = inject(AuthModalService);
}
