import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RentalItem } from '../../../shared/models/rental.model';
import { CartItem } from '../../../shared/models/cart.model';

@Component({
  selector: 'app-cancel-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cancel-modal.html',
  styleUrl: './cancel-modal.css',
})
export class CancelModalComponent {
  @Input() rentalItems: CartItem[] = [];
  @Input() total = 0;
  @Input() orderId = '#BK-20260511-0042';

  @Output() keep = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}