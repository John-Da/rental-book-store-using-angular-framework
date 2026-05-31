import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-timeout-modal',
  standalone: true,
  templateUrl: './timeout-modal.html',
  styleUrl: './timeout-modal.css',
})
export class TimeoutModalComponent {
  @Output() tryAgain = new EventEmitter<void>();
  @Output() backToCart = new EventEmitter<void>();
}