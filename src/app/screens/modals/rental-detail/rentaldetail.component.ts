import { Component, inject, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, Check, Clock, Building2, MapPin } from 'lucide-angular';
import { Branch, Rental } from '../../../shared/models/rental.model';

@Component({
  selector: 'app-rental-status',
  standalone: true,
  imports: [CommonModule, DatePipe, LucideAngularModule],
  templateUrl: './rentaldetail.component.html',
  styleUrl: './rentaldetail.component.css',
})
export class RentaldetailComponent {
  // ── Lucide icons ──────────────────────────────────────────────────────────
  readonly checkIcon = Check;
  readonly clockIcon = Clock;
  readonly buildingIcon = Building2;
  readonly mapPinIcon = MapPin;

  @Input() status: 'confirmed' | 'pending' = 'pending';

  @Input() rental: Rental = {
    id: 0,
    customerId: 0,
    rentalDate: new Date(),
    totalPrice: 0,
    status: 'pending',
    items: [],
  };

  @Input() branch: Branch = {
    name: 'Budo Kudo — Main Branch',
    address: '45 BC text, Cicero District, KhonKaen 46000',
    hours: 'Mon – Sat · 9AM – 7PM',
  };

  private router = inject(Router);

  get isConfirmed(): boolean { return this.status === 'confirmed'; }
  get isPendingPayment(): boolean { return this.status === 'pending'; }

  onBack(): void { this.router.navigate(['/history']); }
  onBrowseMore(): void { this.router.navigate(['/books']); }
  onCancelOrder(): void { console.log('Cancel order'); }
  onProceedToPayment(): void { console.log('Proceed to payment'); }
}