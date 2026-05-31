import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PendingWarningDialogData } from '../../../shared/models/dialog.model';


@Component({
  selector: 'app-pending-warning-dialog',
  standalone: true,
  imports: [],
  templateUrl: './pending-warning-dialog.html',
})
export class PendingWarningDialog {
  constructor(
    public dialogRef: MatDialogRef<PendingWarningDialog>,
    @Inject(MAT_DIALOG_DATA) public data: PendingWarningDialogData,
  ) {}

  goToHistory() {
    this.dialogRef.close('history');
  }
  cancel() {
    this.dialogRef.close(null);
  }
}
