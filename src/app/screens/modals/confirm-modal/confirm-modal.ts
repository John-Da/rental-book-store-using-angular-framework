import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RentalItem } from '../../../shared/models/rental.model';
import { CartItem } from '../../../shared/models/cart.model';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.css',
})
export class ConfirmModalComponent {
  @Input() rentalItems: CartItem[] = [];
  @Input() total = 0;
  @Input() activeTab: 'qr' | 'bank' = 'qr';
  @Input() isConfirming = false;

  @Output() confirm = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();
}