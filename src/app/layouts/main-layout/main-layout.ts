import { Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideAngularModule, ShoppingCart } from 'lucide-angular';
import { SearchbarComponent } from '../../shared/components/searchbar/searchbar.component';
import { LoginService } from '../../core/services/auth/login-service/login.service';
import { Chatbot } from "../../shared/components/chatbot/chatbot";
import { AuthModalService } from '../../core/services/auth/auth-modal/auth-modal.service';
import { CartService } from '../../core/services/cart/cart.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterLink, RouterLinkActive, RouterOutlet,
    SearchbarComponent, LucideAngularModule,
    Chatbot
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout implements OnInit {
  readonly ShoppingCart = ShoppingCart;
  isMenuOpen = false;

  private authModal = inject(AuthModalService);
  private loginService = inject(LoginService);
  private router = inject(Router);

  protected cartService = inject(CartService);

  ngOnInit() {
    if (this.isLoggedIn) {
      this.cartService.getCart().subscribe();
    }
  }

  get isLoggedIn(): boolean {
    return this.loginService.isLoggedIn(); // () to call the signal
  }

  gotocart(): void {
    if (!this.loginService.isLoggedIn()) {
      this.authModal.open('login');
      return;
    }
    this.router.navigate(['/cart']);
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu-wrapper')) {
      this.isMenuOpen = false;
    }
  }
}