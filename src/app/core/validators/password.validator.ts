import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function passwordMatchValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('newPasswordCtrl')?.value;
    const confirm = group.get('confirmPasswordCtrl')?.value;

    return password === confirm ? null : { passwordMismatch: true };
  };
}

export function passwordNotSameAsCurrentValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const current = group.get('currentPasswordCtrl')?.value;
    const newPass = group.get('newPasswordCtrl')?.value;

    if (!current || !newPass) return null;

    return current === newPass ? { passwordSameAsCurrent: true } : null;
  };
}
