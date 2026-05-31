import { Component, Inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Rental } from '../../../shared/models/rental.model';
import { CancelDialogData } from '../../../shared/models/dialog.model';


@Component({
  selector: 'app-cancel-order-dialog',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './cancel-order-dialog.html',
})
export class CancelOrderDialog {
  constructor(
    @Inject(MatDialogRef) public dialogRef: MatDialogRef<CancelOrderDialog>,
    @Inject(MAT_DIALOG_DATA) public data: CancelDialogData,
  ) {}

  keep() {
    this.dialogRef.close(false);
  }
  confirm() {
    this.dialogRef.close(true);
  }
}
