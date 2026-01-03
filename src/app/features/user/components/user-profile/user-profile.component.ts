import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './user-profile.component.html',
})
export class UserProfileComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private translate = inject(TranslateService);

  editProfileForm: FormGroup;
  loading = signal(false);
  error = signal<string>('');
  user!: User;

  constructor() {
    this.editProfileForm = this.fb.group(
      {
        firstname: ['', [Validators.required, Validators.minLength(2)]],
        lastname: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        accountWeward: ['', [Validators.required, Validators.email]],
        accountInstagram: [''],
        accountDiscord: [''],
      },
      { validators: passwordMatchValidator }
    );

    this.loadCurrentUser();
  }

  private loadCurrentUser() {
    this.loading.set(true);
    this.userService.getMyInfos().subscribe({
      next: user => {
        this.user = user;
        this.editProfileForm.patchValue({
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          accountWeward: user.accountWeward,
          accountInstagram: user.accountInstagram,
          accountDiscord: user.accountDiscord,
        });
        this.loading.set(false);
      },
      error: err => {
        console.error(err);
        this.error.set(this.translate.instant('forms.errors.loadProfile'));
        this.loading.set(false);
      },
    });
  }

  onSubmit() {
    if (this.editProfileForm.valid) {
      this.loading.set(true);
      const formValues = this.editProfileForm.value;

      const updatedUser: User = {
        ...this.user,
        firstname: formValues.firstname,
        lastname: formValues.lastname,
        email: formValues.email,
        secretQuestion: formValues.secretQuestion,
        secretAnswer: formValues.secretAnswer,
        accountWeward: formValues.accountWeward || undefined,
        accountInstagram: formValues.accountInstagram || undefined,
        accountDiscord: formValues.accountDiscord || undefined,
      };

      this.userService.updateUser(updatedUser).subscribe({
        next: () => {
          alert(this.translate.instant('updateUser.successMessage'));
          this.loading.set(false);
        },
        error: err => {
          console.error(err);
          this.error.set(this.translate.instant('forms.errors.updateProfile'));
          this.loading.set(false);
        },
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.editProfileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.editProfileForm.get(fieldName);

    if (field?.errors) {
      if (field.errors['required']) {
        return this.translate.instant('forms.errors.required');
      }
      if (field.errors['email']) {
        return this.translate.instant('forms.errors.email');
      }
      if (field.errors['minlength']) {
        return this.translate.instant('forms.errors.minlength', {
          length: field.errors['minlength'].requiredLength,
        });
      }
    }

    if (fieldName === 'confirmPassword' && this.editProfileForm.errors?.['passwordMismatch']) {
      return this.translate.instant('forms.errors.passwordMismatch');
    }

    return '';
  }
}
