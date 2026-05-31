import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';
import { Field, ProfileService, User } from '../../../core/services/profile/profile.service';

import {
  passwordMatchValidator,
  passwordNotSameAsCurrentValidator,
} from '../../../core/validators/password.validator';
import { LoadingModal } from '../../modals/loading/loading.modal';
import { UiStateService } from '../../../core/services/ui-state/ui-state.service';

@Component({
  selector: 'app-userprofilepage',
  standalone: true,
  imports: [SidebarComponent, ReactiveFormsModule, DatePipe, LoadingModal],
  templateUrl: './userprofilepage.html',
  styleUrl: './userprofilepage.css',
})
export class Userprofilepage implements OnInit {
  private profileService = inject(ProfileService);
  private fb = inject(FormBuilder);
  private uiState = inject(UiStateService);
  private destroyRef = inject(DestroyRef);

  isLoadingOut = this.uiState.isLoadingOut;

  fieldItems = signal<Field[]>([]);
  isLoading = signal(true);
  currentUser = signal<User | null>(null);

  showCurrentPassword = signal(false);
  showNewPassword = signal(false);
  showConfirmPassword = signal(false);

  profileForm!: FormGroup;
  updatePassword!: FormGroup;

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      username: [
        { value: '', disabled: true },
        [Validators.required, Validators.pattern('^[a-zA-Z0-9_]*$')],
      ],
      name: [{ value: '', disabled: true }, [Validators.required]],
      email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      phone: [
        { value: '', disabled: true },
        [Validators.required, Validators.pattern('^[0-9]*$'), Validators.maxLength(10)],
      ],
    });

    this.updatePassword = this.fb.group(
      {
        currentPasswordCtrl: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.pattern('^[a-zA-Z0-9_@]*$')
          ],
        ],
        newPasswordCtrl: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.pattern('^[a-zA-Z0-9_@]*$')
          ],
        ],
        confirmPasswordCtrl: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.pattern('^[a-zA-Z0-9_@]*$')
          ],
        ],
      },
      {
        validators: [passwordMatchValidator(), passwordNotSameAsCurrentValidator()],
      },
    );

    this.profileService
      .loadCurrentUser()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (user) => {
          this.currentUser.set(user);
          const fields = this.profileService.mapUserToFields(user);
          this.fieldItems.set(fields);

          fields.forEach((field) => {
            this.profileForm.get(field.key)?.setValue(field.value);
          });

          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('โหลดข้อมูลโปรไฟล์ล้มเหลว:', err);
          this.isLoading.set(false);
        },
      });
  }

  toggleEdit(item: Field): void {
    const nowEditable = !item.isEditable;
    this.fieldItems.update((items) =>
      items.map((field) =>
        field.key === item.key ? { ...field, isEditable: !field.isEditable } : field,
      ),
    );

    const control = this.profileForm.get(item.key);
    nowEditable ? control?.enable() : control?.disable();
  }

  toggleShowPassword(field: 'current' | 'new' | 'confirm'): void {
    if (field === 'current') this.showCurrentPassword.update((value) => !value);
    if (field === 'new') this.showNewPassword.update((value) => !value);
    if (field === 'confirm') this.showConfirmPassword.update((value) => !value);
  }

  saveProfile(): void {
    console.log('🔥 saveProfile fired');

    if (this.profileForm.invalid) {
      console.log('❌ form invalid');
      console.log(this.profileForm.errors);
      return;
    }

    console.log('✅ form valid');

    if (this.profileForm.invalid) return;

    const formData = this.profileForm.getRawValue();
    this.isLoading.set(true);

    this.profileService
      .updateProfileData(formData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedUser) => {
          this.currentUser.set(updatedUser);

          const fields = this.profileService.mapUserToFields(updatedUser);
          this.fieldItems.set(fields);

          this.fieldItems().forEach((item) => {
            this.profileForm.get(item.key)?.disable();
          });

          alert('Profile saved successfully');
        },
        error: (err) => {
          console.error('บันทึกไม่ได้:', err);
          alert('Failed to save profile.');
        },
      });
  }

  savePassword(): void {
    if (this.updatePassword.invalid) {
      alert('Please enter the correct information.');
      return;
    }

    this.profileService.updatePasswordData(this.updatePassword.value);
    this.updatePassword.reset();
    alert('Password changed successfully');
  }
}
