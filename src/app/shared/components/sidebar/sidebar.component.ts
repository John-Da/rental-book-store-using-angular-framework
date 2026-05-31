import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LoginService } from '../../../core/services/auth/login-service/login.service';
import { UiStateService } from '../../../core/services/ui-state/ui-state.service';
import { NavItem } from '../../models/sidebar.model';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  navItems: NavItem[] = [
    { name: 'My Profile', path: '/profile', icon: 'fa-solid fa-user' },
    { name: 'Rental History', path: '/history', icon: 'fa-solid fa-clock-rotate-left' },
  ];

  constructor(
    private loginService: LoginService,
    private router: Router,
    private uiState: UiStateService
  ) { }


  logOut() {
    this.loginService.logout().subscribe({
      next: () => {
        this.router.navigate(['/']); // go home, not login page
      },
      error: () => {
        this.loginService.clearSession();
        this.router.navigate(['/']);
      }
    });
  }
}
