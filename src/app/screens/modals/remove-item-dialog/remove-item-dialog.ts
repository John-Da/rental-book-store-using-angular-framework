import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CartItem } from '../../../shared/models/cart.model';
import { RemoveItemDialogData } from '../../../shared/models/dialog.model';

@Component({
  selector: 'app-remove-item-dialog',
  standalone: true,
  templateUrl: './remove-item-dialog.html',
})
export class RemoveItemDialog {
  constructor(
    public dialogRef: MatDialogRef<RemoveItemDialog>,
    @Inject(MAT_DIALOG_DATA) public data: RemoveItemDialogData,
  ) { }

  confirm() {
    this.dialogRef.close(true);
  }
  cancel() {
    this.dialogRef.close(false);
  }
}
